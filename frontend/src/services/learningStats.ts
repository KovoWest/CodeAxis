/**
 * 역할: 제출 기록에서 해결 수·정답률·연속 일수·주간 활동·달력을 계산한다.
 * 수정 위치: 통계 기준·기간은 여기, 차트 배치와 문구는 DashboardContent.tsx에서 수정한다.
 * 연결 흐름: AppState의 최근 제출 → learningStats → 대시보드 그래프·지표
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import type { Submission } from "../types";
export function learningStats(submissions: Submission[]) {
  // 실제 정답률의 분모: 모의 제출·대기·실행 중·인프라 실패를 제외한 평가 완료 기록이다.
  const real = submissions.filter(
    (s) => !s.simulated && !["QUEUED", "RUNNING", "FAILED"].includes(s.status),
  );
  const accepted = real.filter((s) => s.status === "ACCEPTED");
  // 같은 문제를 여러 번 맞혀도 해결 문제 수는 한 번만 센다.
  const solved = new Set(accepted.map((s) => s.problemId));
  // 사용자 로컬 날짜로 비교한다. UTC ISO 문자열의 날짜만 자르면 한국 시간 경계에서 하루가 어긋날 수 있다.
  const day = (date: Date) => date.toLocaleDateString("sv-SE");
  const active = new Set(submissions.map((s) => day(new Date(s.createdAt))));
  let streak = 0;
  const cursor = new Date();
  // 오늘 아직 학습하지 않았다면 어제부터 연속 일수를 계산해 이전 기록을 유지한다.
  if (!active.has(day(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (active.has(day(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  // 그래프용 최근 7일. 화면 구조를 바꾸지 않고 집계 기간을 바꾸려면 이 계산부터 검토한다.
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
      day: date.toLocaleDateString("ko-KR", { weekday: "short" }),
      제출: submissions.filter((s) => day(new Date(s.createdAt)) === day(date))
        .length,
    };
  });
  // 활동 달력용 최근 182일. 모의 제출도 학습 활동에는 포함하지만 실제 정답률에는 넣지 않는다.
  const calendar = Array.from({ length: 182 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (181 - i));
    const key = day(date);
    return {
      day: key,
      count: submissions.filter((s) => day(new Date(s.createdAt)) === key)
        .length,
    };
  });
  const languages = Object.entries(
    submissions.reduce<Record<string, number>>(
      (map, s) => ({ ...map, [s.language]: (map[s.language] ?? 0) + 1 }),
      {},
    ),
  ).sort((a, b) => b[1] - a[1]);
  return {
    solved: solved.size,
    rate: real.length
      ? Math.round((accepted.length / real.length) * 1000) / 10
      : 0,
    streak,
    weekly,
    calendar,
    languages,
    real: real.length,
    simulated: submissions.filter((s) => s.simulated).length,
  };
}
