/** 역할: 기록 검색과 재도전 대상 판정을 공유한다. 상태 정책을 바꾸려면 이 파일을 수정한다. */
import type { Submission } from "../types";

// 인프라 장애·모의 제출·대기 상태는 학습자의 실제 오답으로 분류하지 않는다.
export function isWrongSubmission(submission: Submission): boolean {
  return (
    !submission.simulated &&
    ["WRONG_ANSWER", "COMPILE_ERROR", "RUNTIME_ERROR", "TIME_LIMIT"].includes(
      submission.status,
    )
  );
}

// 입력 배열 순서에 의존하지 않는다. 한번 해결한 문제는 이후 실패가 있어도 미해결 목록에서 제외한다.
export function unresolvedProblems(submissions: Submission[]): Set<number> {
  const solved = new Set(
    submissions
      .filter((s) => !s.simulated && s.status === "ACCEPTED")
      .map((s) => s.problemId),
  );
  return new Set(
    submissions
      .filter((s) => isWrongSubmission(s) && !solved.has(s.problemId))
      .map((s) => s.problemId),
  );
}
