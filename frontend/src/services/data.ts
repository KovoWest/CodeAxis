import catalog from "../../../shared/problems.json";
import { getJson } from "../api/client";
import type { Problem, SimulationResult } from "../types";
export const languages = [
  "C",
  "C++",
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "Kotlin",
  "SQL",
  "HTML/CSS",
  "JSP",
  "Arduino",
];
export const problems = catalog as unknown as Problem[];
export const courses = [
  {
    title: "Python으로 시작하는 프로그래밍",
    desc: "첫 코드부터 차근차근, 프로그래밍의 기초를 다져요.",
    lang: "Py",
    color: "blue",
    level: "입문",
    lessons: 24,
    progress: 38,
  },
  {
    title: "자료구조, 코드로 이해하기",
    desc: "배열부터 그래프까지, 직접 구현하며 익혀요.",
    lang: "{ }",
    color: "purple",
    level: "중급",
    lessons: 18,
    progress: 22,
  },
  {
    title: "Java 객체지향 프로그래밍",
    desc: "좋은 설계를 위한 객체지향의 핵심을 배워요.",
    lang: "J",
    color: "orange",
    level: "초급",
    lessons: 32,
    progress: 0,
  },
];
export const subjects = [
  "C 프로그래밍",
  "객체지향 프로그래밍",
  "자료구조",
  "알고리즘",
  "데이터베이스",
  "웹 프로그래밍",
  "JSP 웹 개발",
  "네트워크 프로그래밍",
  "안드로이드 프로그래밍",
  "파이썬 데이터 분석",
  "센서활용 프로그래밍",
];
export async function listProblems(signal?: AbortSignal) {
  if (import.meta.env.VITE_API_MODE === "server")
    return getJson<Problem[]>("/problems", signal);
  return problems;
}
// 코드 내용과 무관한 고정 응답이다. 실제 평가로 오해하지 않도록 모든 응답에 표시한다.
export async function simulate(
  source: string,
  submit: boolean,
): Promise<SimulationResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));
  return {
    simulated: true,
    status: source.trim() ? "시뮬레이션 완료" : "코드 없음",
    message: source.trim()
      ? `${submit ? "제출" : "실행"} 흐름을 확인했습니다. 코드의 정확성은 검증하지 않았습니다.`
      : "코드를 입력해 주세요.",
    runtimeMs: 0,
    memoryKb: 0,
  };
}
