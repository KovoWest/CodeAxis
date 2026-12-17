/** 실제 채점 준비 상태와 결과 표시. 원격 주소·토큰은 프론트엔드에 보관하지 않는다. */
import { useCallback, useEffect, useState } from "react";
import { getJson, serverMode } from "../api/client";
import type { JudgeCapabilities } from "../types";

const simulation: JudgeCapabilities = {
  mode: "simulation",
  ready: false,
  languages: [],
  problemIds: [],
  message: "모의 제출은 코드 정확성을 평가하지 않습니다.",
};
export function useJudgeCapabilities() {
  const [data, setData] = useState<JudgeCapabilities | null>(
    serverMode ? null : simulation,
  );
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const retry = useCallback(() => setRevision((n) => n + 1), []);
  useEffect(() => {
    if (!serverMode) return;
    const abort = new AbortController();
    setError("");
    getJson<JudgeCapabilities>("/submissions/capabilities", abort.signal)
      .then((value) => {
        if (!abort.signal.aborted) setData(value);
      })
      .catch((e) => {
        if (!abort.signal.aborted) {
          setData(null);
          setError(
            e instanceof Error ? e.message : "채점 상태를 불러오지 못했습니다.",
          );
        }
      });
    return () => abort.abort();
  }, [revision]);
  return { data, error, retry };
}

export function judgeStatus(status: string): string {
  return (
    (
      {
        QUEUED: "채점 대기 중",
        RUNNING: "채점 중",
        ACCEPTED: "정답입니다",
        WRONG_ANSWER: "오답입니다",
        TIME_LIMIT: "시간 초과",
        COMPILE_ERROR: "컴파일 오류",
        RUNTIME_ERROR: "실행 오류",
        FAILED: "채점 서버 오류",
        SIMULATED: "시뮬레이션 완료",
      } as Record<string, string>
    )[status] ?? status
  );
}
