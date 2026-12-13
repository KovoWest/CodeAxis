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
const empty = (): LearningState => ({
  bookmarks: [],
  notes: {},
  submissions: [],
});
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
  const [state, setState] = useState<LearningState>(
    serverMode ? empty : localState,
  );
  const [loading, setLoading] = useState(serverMode);
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState(false);
  const generation = useRef(0);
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
    const expired = () => {
      generation.current++;
      resetCsrf();
      setUser(null);
      setState(empty());
    };
    window.addEventListener("campuscode:session-expired", expired);
    return () => {
      window.removeEventListener("campuscode:storage-error", fail);
      window.removeEventListener("campuscode:session-expired", expired);
    };
  }, []);
  useEffect(() => {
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
  }, [refresh]);
  useEffect(() => {
    if (!serverMode) writeLocal("guest-learning", state);
  }, [state]);
  const pending = state.submissions.some((s) =>
    ["QUEUED", "RUNNING"].includes(s.status),
  );
  useEffect(() => {
    if (!serverMode || !user || !pending) return;
    const timer = window.setInterval(() => void refresh(), 2000);
    return () => clearInterval(timer);
  }, [pending, user, refresh]);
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
  async function register(
    email: string,
    password: string,
    displayName: string,
  ) {
    await request("/auth/register", "POST", { email, password, displayName });
  }
  async function logout() {
    await request("/auth/logout", "POST");
    if (user) clearDrafts(`user-${user.id}`);
    generation.current++;
    resetCsrf();
    setUser(null);
    setState(empty());
    setError("");
  }
  function requireUser() {
    if (serverMode && !user) throw new Error("로그인 후 저장할 수 있습니다.");
  }
  async function bookmark(id: number, saved: boolean) {
    requireUser();
    const g = generation.current;
    if (serverMode) await request(`/me/bookmarks/${id}`, "PUT", { saved });
    if (g === generation.current)
      setState((s) => ({
        ...s,
        bookmarks: saved
          ? [...new Set([...s.bookmarks, id])]
          : s.bookmarks.filter((v) => v !== id),
      }));
  }
  async function note(id: number, content: string) {
    requireUser();
    const g = generation.current;
    if (serverMode) await request(`/me/notes/${id}`, "PUT", { content });
    if (g === generation.current)
      setState((s) => ({ ...s, notes: { ...s.notes, [id]: content } }));
  }
  async function submit(
    problemId: number,
    language: string,
    source: string,
  ): Promise<Submission> {
    requireUser();
    if (!source.trim()) throw new Error("코드를 입력해 주세요.");
    if (serverMode) {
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
export function AppStateProvider({ children }: { children: ReactNode }) {
  const value = useStore();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAppState() {
  const value = useContext(Context);
  if (!value) throw new Error("AppStateProvider가 필요합니다.");
  return value;
}
