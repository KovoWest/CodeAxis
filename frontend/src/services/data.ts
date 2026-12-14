/**
 * 역할: 공개 문제 카탈로그, 추천 과정·교과목 예시와 모의 실행 서비스를 제공한다.
 * 수정 위치: 문제는 tools/generate_catalog.py와 shared/problems.json, 추천 카드·교과목은 이 파일의 courses/subjects에서 수정한다.
 * 연결 흐름: 문제 목록·홈·학습 화면이 참조한다. simulate는 실제 코드 실행이나 정답 판정이 아니다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import catalog from "../../../shared/problems.json";
import { getJson } from "../api/client";
import type { Problem, SimulationResult } from "../types";
// 플랫폼이 소개하는 언어 목록이다. 실제 문제별 지원 언어와 Judge0 언어 ID는 별도로 맞춰야 한다.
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
// 추천 과정 카드의 소개다. 실제 학습 콘텐츠와 진도는 curriculum 및 useCurriculumProgress에서 관리한다.
export const courses = [
  {
    title: "Python으로 시작하는 프로그래밍",
    desc: "첫 코드부터 차근차근, 프로그래밍의 기초를 다져요.",
    lang: "Py",
    color: "blue",
    level: "입문",
    lessons: 4,
    progress: 38,
  },
  {
    title: "자료구조, 코드로 이해하기",
    desc: "배열부터 그래프까지, 직접 구현하며 익혀요.",
    lang: "{ }",
    color: "purple",
    level: "중급",
    lessons: 4,
    progress: 22,
  },
  {
    title: "Java 객체지향 프로그래밍",
    desc: "좋은 설계를 위한 객체지향의 핵심을 배워요.",
    lang: "J",
    color: "orange",
    level: "초급",
    lessons: 4,
    progress: 0,
  },
];
// 교과목 목록. 단원 내용·지원 언어는 subjectCurriculum.ts, 화면은 Subjects.tsx에서 관리한다.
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
  // server에서도 상세 카탈로그와 같은 DTO를 반환하므로 화면은 데이터 출처를 몰라도 된다.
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
