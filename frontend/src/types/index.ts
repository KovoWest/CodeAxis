export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type ProblemType = "알고리즘" | "웹 개발" | "데이터베이스" | "임베디드";
export interface Problem {
  id: number;
  title: string;
  difficulty: string;
  type: ProblemType;
  tag: string;
  rate: number;
  languages: string[];
  solved: boolean;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: { input: string; output: string }[];
  contract: string;
  starters: Record<string, string>;
  execution: string;
}
export interface UserProfile {
  id: number;
  email: string;
  displayName: string;
  role: Role;
}
export interface Submission {
  id: string;
  problemId: number;
  language: string;
  source: string;
  status: string;
  message: string;
  simulated: boolean;
  runtimeMs: number;
  memoryKb: number;
  createdAt: string;
}
export interface LearningState {
  bookmarks: number[];
  notes: Record<string, string>;
  submissions: Submission[];
}
export interface SimulationResult {
  simulated: true;
  status: string;
  message: string;
  runtimeMs: number;
  memoryKb: number;
}
