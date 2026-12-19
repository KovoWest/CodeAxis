/**
 * 역할: 로그인 사용자와 북마크·메모·제출을 여러 화면에서 공유한다.
 * 수정 위치: 저장·복원·로그아웃 동작은 여기, 실제 SQL은 백엔드 learning/auth 패키지, 통계 계산은 learningStats.ts에서 수정한다.
 * 연결 흐름: AppStateProvider → useAppState → 각 화면. server는 API, mock은 방문자 로컬 기록을 사용한다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ApiError, request, resetCsrf, serverMode } from "../api/client";
import type { LearningState, Submission, UserProfile } from "../types";
import { clearDrafts, readLocal, writeLocal } from "../utils/storage";
// 계정이 없거나 로그아웃할 때 사용하는 빈 상태. 다른 사용자의 기록을 새 계정에 섞지 않는다.
const empty = (): LearningState => ({
  bookmarks: [],
  notes: {},
  submissions: [],
});
// 방문자 체험 데이터는 서버 계정과 분리한다. 손상된 로컬 값이면 빈 상태로 복구한다.
function localState(): LearningState {
  const value = readLocal<LearningState>("guest-learning", empty());
  return Array.isArray(value.bookmarks) &&
    Array.isArray(value.submissions) &&
    value.notes &&
    typeof value.notes === "object"
    ? value
    : empty();
}
function useStore() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [state, setState] = useState<LearningState>(localState);
  const [loading, setLoading] = useState(serverMode);
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [connectionRevision, setConnectionRevision] = useState(0);
  // 백엔드가 늦게 켜져도 앱을 새로고침하지 않고 세션·학습 상태를 다시 조회한다.
  useEffect(() => {
    const recovered = () => setConnectionRevision((value) => value + 1);
    window.addEventListener("campuscode:server-recovered", recovered);
    return () =>
      window.removeEventListener("campuscode:server-recovered", recovered);
  }, []);
  // 계정 변경 전 시작한 비동기 응답이 늦게 도착해도 새 계정 화면에 덮어쓰지 못하게 하는 세대 번호다.
  const generation = useRef(0);
  // 같은 계정의 최신 학습 요약을 다시 읽는다. 기록·오답노트·대시보드가 이 상태를 공유한다.
  const refresh = useCallback(async () => {
    const current = generation.current;
    try {
      const data = await request<LearningState>("/me/learning");
      if (current === generation.current) {
        setState(data);
        setError("");
      }
    } catch (e) {
      if (current === generation.current)
        setError(
          e instanceof Error ? e.message : "학습 데이터를 불러오지 못했습니다.",
        );
    }
  }, []);
  useEffect(() => {
    const fail = () => setStorageError(true);
    window.addEventListener("campuscode:storage-error", fail);
    // 세션이 만료되면 메모리에 남은 계정/학습 정보와 CSRF 캐시를 비운다.
    const expired = () => {
      generation.current++;
      resetCsrf();
      setUser(null);
      setState(localState());
    };
    window.addEventListener("campuscode:session-expired", expired);
    return () => {
      window.removeEventListener("campuscode:storage-error", fail);
      window.removeEventListener("campuscode:session-expired", expired);
    };
  }, []);
  useEffect(() => {
    // 앱 최초 진입 때 쿠키 세션을 확인한다. 401은 비로그인, 그 밖의 실패는 연결 오류로 안내한다.
    if (!serverMode) return;
    let active = true;
    request<UserProfile>("/auth/me")
      .then(async (profile) => {
        if (active) {
          setUser(profile);
          await refresh();
        }
      })
      .catch((e) => {
        if (active && e instanceof ApiError && e.status === 401) setError("");
        if (active && !(e instanceof ApiError && e.status === 401))
          setError(
            "서버에 연결하지 못했습니다. 백엔드 실행 상태를 확인해 주세요.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refresh, connectionRevision]);
  useEffect(() => {
    // 서버 모드에서도 비회원 기록은 브라우저에 저장한다. 계정 기록과 자동 병합하지 않는다.
    if (!user && !loading) writeLocal("guest-learning", state);
  }, [state, user, loading]);
  // 실제 채점이 대기/실행 중인 동안만 2초마다 조회한다. 종료되거나 로그아웃하면 타이머를 해제한다.
  const pending = state.submissions.some((s) =>
    ["QUEUED", "RUNNING"].includes(s.status),
  );
  useEffect(() => {
    if (!serverMode || !user || !pending) return;
    const timer = window.setInterval(() => void refresh(), 2000);
    return () => clearInterval(timer);
  }, [pending, user, refresh]);
  // 로그인 성공 뒤 새 사용자와 기록을 가져온다. 세션 쿠키는 HTTP 계층이 관리하며 비밀번호를 저장하지 않는다.
  async function login(email: string, password: string) {
    await request(
      "/auth/login",
      "POST",
      new URLSearchParams({ username: email, password }),
    );
    resetCsrf();
    const profile = await request<UserProfile>("/auth/me");
    generation.current++;
    setUser(profile);
    setState(empty());
    await refresh();
  }
  // 가입은 저장 요청만 보낸다. 성공 후 자동 로그인은 하지 않고 로그인 폼으로 안내한다.
  async function register(
    email: string,
    password: string,
    displayName: string,
  ) {
    await request("/auth/register", "POST", { email, password, displayName });
  }
  // 서버 세션 종료 후 해당 사용자 미제출 초안만 지운다. DB의 메모·북마크·제출 기록은 유지한다.
  async function logout() {
    await request("/auth/logout", "POST");
    if (user) clearDrafts(`user-${user.id}`);
    generation.current++;
    resetCsrf();
    setUser(null);
    setState(localState());
    setError("");
  }
  // 서버 저장이 성공해야 공유 상태를 갱신한다. 실패한 요청을 저장 완료처럼 표시하지 않는다.
  async function bookmark(id: number, saved: boolean) {
    const g = generation.current;
    if (serverMode && user)
      await request(`/me/bookmarks/${id}`, "PUT", { saved });
    if (g === generation.current)
      setState((s) => ({
        ...s,
        bookmarks: saved
          ? [...new Set([...s.bookmarks, id])]
          : s.bookmarks.filter((v) => v !== id),
      }));
  }
  // 메모 저장 버튼에서 호출한다. 서버와 로컬 체험의 저장 위치가 다르므로 UI에서 구분해 안내한다.
  async function note(id: number, content: string) {
    const g = generation.current;
    if (serverMode && user)
      await request(`/me/notes/${id}`, "PUT", { content });
    if (g === generation.current)
      setState((s) => ({ ...s, notes: { ...s.notes, [id]: content } }));
  }
  // server 모드는 제출 ID를 받은 뒤 기록을 새로 읽고, mock 모드는 모의 기록만 생성한다.
  async function submit(
    problemId: number,
    language: string,
    source: string,
  ): Promise<Submission> {
    if (!source.trim()) throw new Error("코드를 입력해 주세요.");
    if (serverMode && user) {
      const value = await request<{ id: string }>("/submissions", "POST", {
        problemId,
        language,
        source,
      });
      await refresh();
      return request<Submission>(`/me/submissions/${value.id}`);
    }
    const value: Submission = {
      id: crypto.randomUUID(),
      problemId,
      language,
      source,
      status: "SIMULATED",
      message: "모의 제출입니다. 코드 정확성은 검증하지 않았습니다.",
      simulated: true,
      runtimeMs: 0,
      memoryKb: 0,
      createdAt: new Date().toISOString(),
    };
    setState((s) => ({
      ...s,
      submissions: [value, ...s.submissions].slice(0, 500),
    }));
    return value;
  }
  // 실제 ACCEPTED만 해결 문제로 취급한다. SIMULATED 기록을 여기에 포함하면 통계가 잘못 올라간다.
  const solved = useMemo(
    () =>
      new Set(
        state.submissions
          .filter((s) => !s.simulated && s.status === "ACCEPTED")
          .map((s) => s.problemId),
      ),
    [state],
  );
  return {
    user,
    state,
    loading,
    error,
    storageError,
    dismissStorageError: () => setStorageError(false),
    login,
    register,
    logout,
    bookmark,
    note,
    submit,
    refresh,
    solved,
    scope: user ? `user-${user.id}` : serverMode ? "anonymous" : "guest",
    serverMode,
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
// 이 Provider가 main.tsx에서 앱 전체를 감싸야 모든 페이지가 동일한 계정·기록을 본다.
export function AppStateProvider({ children }: { children: ReactNode }) {
  const value = useStore();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAppState() {
  const value = useContext(Context);
  if (!value) throw new Error("AppStateProvider가 필요합니다.");
  return value;
}
