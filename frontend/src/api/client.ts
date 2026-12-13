export const serverMode = import.meta.env.VITE_API_MODE === "server";
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const base = `${import.meta.env.VITE_API_BASE_URL ?? ""}/api/v1`;
let csrf: { token: string; headerName: string } | null = null;
export function resetCsrf() {
  csrf = null;
}
export async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (method !== "GET") {
    if (!csrf) {
      const r = await fetch(`${base}/auth/csrf`, {
        credentials: "include",
        signal,
      });
      if (!r.ok)
        throw new ApiError(r.status, "보안 토큰을 가져오지 못했습니다.");
      csrf = await r.json();
    }
    if (csrf) headers[csrf.headerName] = csrf.token;
  }
  let payload: BodyInit | undefined;
  if (body instanceof URLSearchParams) {
    payload = body;
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    body: payload,
    signal,
    credentials: "include",
  });
  if (!response.ok) {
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
          } as Record<number, string>
        )[response.status] ||
        `서버 응답 오류 (${response.status})`,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export function getJson<T>(path: string, signal?: AbortSignal) {
  return request<T>(path, "GET", undefined, signal);
}
