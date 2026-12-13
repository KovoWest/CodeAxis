import type { Submission } from "../types";
export function learningStats(submissions: Submission[]) {
  const real = submissions.filter(
    (s) => !s.simulated && !["QUEUED", "RUNNING", "FAILED"].includes(s.status),
  );
  const accepted = real.filter((s) => s.status === "ACCEPTED");
  const solved = new Set(accepted.map((s) => s.problemId));
  const day = (date: Date) => date.toLocaleDateString("sv-SE");
  const active = new Set(submissions.map((s) => day(new Date(s.createdAt))));
  let streak = 0;
  const cursor = new Date();
  if (!active.has(day(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (active.has(day(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
      day: date.toLocaleDateString("ko-KR", { weekday: "short" }),
      제출: submissions.filter((s) => day(new Date(s.createdAt)) === day(date))
        .length,
    };
  });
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
