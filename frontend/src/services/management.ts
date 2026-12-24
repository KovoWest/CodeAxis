/** 역할: 관리 화면과 서버의 문제·테스트·과제 데이터 계약. 비공개 테스트는 관리 API에서만 사용한다. */
import type { Problem } from "../types";
export interface TestCase {
  input: string;
  output: string;
}
export interface ManagedSummary {
  id: number;
  ownerId: number;
  title: string;
  status: string;
  version: number;
}
export interface ManagedDetail {
  id: number;
  ownerId: number;
  status: string;
  version: number;
  problem: Problem;
  tests: TestCase[];
}
export interface ProblemDraft {
  title: string;
  difficulty: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  languages: string[];
  exampleInput: string;
  exampleOutput: string;
  tests: TestCase[];
  version: number;
}
export interface Assignment {
  id: string;
  ownerId: number;
  title: string;
  description: string;
  problemIds: number[];
  dueAt: string | null;
  status: string;
  version: number;
}
export const blankProblem = (): ProblemDraft => ({
  title: "",
  difficulty: "Lv.1",
  statement: "",
  inputFormat: "",
  outputFormat: "",
  languages: ["Python", "C"],
  exampleInput: "",
  exampleOutput: "",
  tests: [{ input: "", output: "" }],
  version: 0,
});
export function problemDraft(detail: ManagedDetail): ProblemDraft {
  const p = detail.problem;
  return {
    title: p.title,
    difficulty: p.difficulty,
    statement: p.statement,
    inputFormat: p.inputFormat,
    outputFormat: p.outputFormat,
    languages: p.languages,
    exampleInput: p.examples[0]?.input ?? "",
    exampleOutput: p.examples[0]?.output ?? "",
    tests: detail.tests,
    version: detail.version,
  };
}
