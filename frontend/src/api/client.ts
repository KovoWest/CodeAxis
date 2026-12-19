/**
 * 역할: 브라우저에서 Spring API를 호출하는 공통 HTTP 통신 계층이다.
 * 수정 위치: API 기본 주소·요청 형식·오류 처리는 여기, 개발 프록시는 vite.config.ts, 로그인 상태는 AppState.tsx에서 수정한다.
 * 연결 흐름: 페이지 → AppState 또는 getJson → /api/v1 → Vite/Nginx 프록시 → Spring
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
// server는 계정/DB 연동, 그 외 값은 로컬 체험 모드다. .env.local 수정 후 Vite를 재시작한다.
export const serverMode = import.meta.env.VITE_API_MODE === "server";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
// 기본 값이 비어 있으면 같은 사이트의 /api/v1을 호출한다. 개발 시 vite.config.ts가 8080으로 전달한다.
const base = `${(import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "")}/api/v1`;
// 네트워크 단절과 프록시의 HTML 응답도 사용자가 이해할 수 있는 오류로 바꾼다.
async function apiFetch(
  url: string,
  options: RequestInit,
  timeoutMs = 15000,
): Promise<Response> {
  try {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = options.signal
      ? AbortSignal.any([options.signal, timeout])
      : timeout;
    return await fetch(url, { ...options, signal });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new ApiError(
      0,
      "서버에 연결할 수 없습니다. 서버 실행 상태와 네트워크를 확인한 뒤 다시 시도해 주세요.",
    );
  }
}
async function readJson<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(
      502,
      "서버가 올바른 응답을 보내지 않았습니다. API 연결 상태를 확인해 주세요.",
    );
  }
}
let csrf: { token: string; headerName: string } | null = null;
let csrfPending: Promise<{ token: string; headerName: string }> | null = null;
let csrfGeneration = 0;
// 로그인·로그아웃·세션 만료로 보안 토큰이 바뀔 수 있으므로 이전 토큰을 재사용하지 않는다.
export function resetCsrf() {
  csrf = null;
  csrfPending = null;
  csrfGeneration++;
}
// 동시 저장 요청은 하나의 토큰 발급을 공유한다. 로그인 전환 이전의 늦은 응답은 캐시하지 않는다.
async function securityToken() {
  if (csrf) return csrf;
  if (!csrfPending) {
    const generation = csrfGeneration;
    const pending = (async () => {
      const response = await apiFetch(`${base}/auth/csrf`, {
        credentials: "include",
      });
      if (!response.ok)
        throw new ApiError(
          response.status,
          response.status >= 500
            ? "서버가 준비 중이거나 연결이 끊겼습니다. 잠시 후 다시 실행해 주세요. 작성한 코드는 유지됩니다."
            : "보안 연결을 준비하지 못했습니다. 로그인 상태를 확인한 뒤 다시 시도해 주세요.",
        );
      const value = await readJson<{ token: string; headerName: string }>(
        response,
      );
      if (!value.token || !value.headerName)
        throw new ApiError(502, "보안 연결 응답이 올바르지 않습니다.");
      if (generation !== csrfGeneration)
        throw new ApiError(
          409,
          "로그인 상태가 변경되었습니다. 다시 시도해 주세요.",
        );
      csrf = value;
      return value;
    })();
    csrfPending = pending;
    void pending
      .finally(() => {
        if (csrfPending === pending) csrfPending = null;
      })
      .catch(() => {});
  }
  return csrfPending;
}
// 모든 API 요청의 공통 진입점. 개별 페이지에서 fetch를 반복 구현하지 않고 이 함수를 이용한다.
export async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
  timeoutMs = 15000,
  csrfRetried = false,
): Promise<T> {
  const headers: Record<string, string> = {};
  // 서버 데이터를 바꾸는 요청은 세션 CSRF 토큰을 먼저 받아 헤더에 포함한다.
  if (method !== "GET") {
    const token = await securityToken();
    headers[token.headerName] = token.token;
  }
  let payload: BodyInit | undefined;
  // 로그인은 Spring formLogin 규약에 맞춘 폼 형식, 일반 저장 요청은 JSON 형식이다.
  if (body instanceof URLSearchParams) {
    payload = body;
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  // credentials가 있어야 로그인 세션 쿠키가 전달된다. 제거하면 로그인 후 저장 요청도 익명으로 처리된다.
  const response = await apiFetch(
    `${base}${path}`,
    {
      method,
      headers,
      body: payload,
      signal,
      credentials: "include",
    },
    timeoutMs,
  );
  // 상태 코드에 따라 계정 상태를 정리하고 사용자 안내를 만든다. 401은 로그인 전에도 정상적으로 나올 수 있다.
  if (!response.ok) {
    // 서버가 '컨트롤러 실행 전 CSRF 거부'라고 명시한 요청만 1회 재전송한다.
    // 네트워크 오류/500/일반 403의 저장·제출 요청은 중복 실행 위험 때문에 자동 재전송하지 않는다.
    if (
      response.status === 403 &&
      response.headers.get("X-CodeAxis-CSRF") === "invalid" &&
      method !== "GET" &&
      !csrfRetried
    ) {
      resetCsrf();
      return request<T>(path, method, body, signal, timeoutMs, true);
    }
    if (response.status === 401)
      window.dispatchEvent(new Event("campuscode:session-expired"));
    if (response.status === 403) resetCsrf();
    let detail = "";
    try {
      detail = (await response.json()).message ?? "";
    } catch {}
    throw new ApiError(
      response.status,
      detail ||
        (
          {
            401: "로그인이 필요하거나 세션이 만료되었습니다.",
            403: "접근 권한이 없거나 보안 토큰이 만료되었습니다. 다시 시도해 주세요.",
            409: "이미 등록된 이메일입니다.",
            429: "요청이 많습니다. 잠시 후 다시 시도해 주세요.",
            500: "서버 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
            502: "API 서버에 연결할 수 없습니다. 서버 실행 상태를 확인해 주세요.",
            503: "서버가 일시적으로 요청을 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.",
            504: "서버 응답 시간이 초과되었습니다. 다시 시도해 주세요.",
          } as Record<number, string>
        )[response.status] ||
        `서버 응답 오류 (${response.status})`,
    );
  }
  if (response.status === 204) return undefined as T;
  // 여기서 HTML을 받으면 JSON 변환이 실패한다. API 주소와 Vite/Nginx 프록시 적용 상태를 먼저 확인한다.
  return readJson<T>(response);
}
export function getJson<T>(path: string, signal?: AbortSignal) {
  return request<T>(path, "GET", undefined, signal);
}
