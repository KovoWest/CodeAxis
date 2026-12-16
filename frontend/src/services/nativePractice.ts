/**
 * 역할: 컴파일 언어의 자유 실행을 로그인·CSRF가 보호하는 서버 API로 전달한다.
 * 수정 위치: 요청 DTO·시간 제한은 여기, 실제 컴파일은 backend PracticeController에 위임한다.
 * 연결 흐름: C/Java 코드 → 앱 API → 별도 Judge0 → stdout/컴파일 오류.
 */
import { request, serverMode } from "../api/client";
import type { RunHandle } from "./practiceRunner";
export function runNativePractice(
  language: string,
  source: string,
  stdin: string,
): RunHandle {
  if (!serverMode)
    return {
      result: Promise.resolve({
        output: "",
        error: "컴파일 실행은 서버 모드와 로그인이 필요합니다.",
      }),
      stop: () => {},
    };
  const abort = new AbortController();
  const result = request<{ output: string; error: string; status: string }>(
    "/practice/run",
    "POST",
    { language, source, stdin },
    abort.signal,
    60000,
  )
    .then((value) => ({ output: value.output, error: value.error }))
    .catch((error) => ({
      output: "",
      error: abort.signal.aborted
        ? "화면의 대기를 중지했습니다. 격리 서버 작업은 서버의 실행 제한에 따라 종료됩니다."
        : error instanceof Error
          ? error.message
          : "컴파일 실행 실패",
    }));
  return { result, stop: () => abort.abort() };
}
