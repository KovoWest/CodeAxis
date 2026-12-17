/**
 * 역할: 문제·사용자·역할·제출·학습 상태의 TypeScript 데이터 계약을 정의한다.
 * 수정 위치: API 필드를 바꿀 때 프론트엔드 타입과 백엔드 DTO/응답을 함께 맞춘다.
 * 연결 흐름: API 응답 및 카탈로그 → 타입 검사 → 화면·서비스
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type ProblemType = "알고리즘" | "웹 개발" | "데이터베이스" | "임베디드";
export interface Problem {
  // 카탈로그·북마크·메모·제출이 공유하는 문제 번호다. 바꾸면 기존 기록과의 연결도 검토한다.
  id: number;
  title: string;
  difficulty: string;
  subject?: string;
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
  // 언어 이름을 키로 하는 문제별 시작 코드. 화면의 언어 선택 목록과 일치해야 한다.
  starters: Record<string, string>;
  // STDIO는 표준 입출력 알고리즘, MANUAL은 SQL/웹/임베디드 수동 실습이다.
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
  // server 목록 요약에서는 빈 값이고, 소유권을 확인한 상세 조회에서만 코드 원문을 받는다.
  source: string;
  // 실제 채점은 QUEUED → RUNNING → 최종 상태, 모의 제출은 SIMULATED다.
  status: string;
  message: string;
  // true인 기록은 활동에는 표시하지만 실제 정답률·해결 수에는 포함하지 않는다.
  simulated: boolean;
  runtimeMs: number;
  memoryKb: number;
  // 서버 ISO 시각. 날짜 필터와 활동 달력에서는 사용자 로컬 날짜로 변환한다.
  createdAt: string;
  // 실제 채점 worker가 갱신하는 케이스 진행률. 이전 로컬 체험 기록은 이 필드가 없을 수 있다.
  passedCases?: number;
  totalCases?: number;
}
export interface JudgeCapabilities {
  mode: "simulation" | "judge0";
  ready: boolean;
  languages: string[];
  problemIds: number[];
  message: string;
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
