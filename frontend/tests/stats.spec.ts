/**
 * 역할: 모의 제출·대기 작업이 실제 정답 통계를 부풀리지 않는지 검증한다.
 * 수정 위치: 정답률 분모·상태 분류를 바꿀 때 계산 정책에 맞는 기대값을 유지한다.
 * 연결 흐름: 제출 샘플 → learningStats → 수치 검증
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { test, expect } from "@playwright/test";
import { learningStats } from "../src/services/learningStats";
import type { Submission } from "../src/types";
test("시뮬레이션과 대기 작업은 실제 정답 통계에 포함하지 않는다", () => {
  const seed: Submission = {
    id: "1",
    problemId: 1001,
    language: "Python",
    source: "",
    status: "SIMULATED",
    simulated: true,
    message: "",
    runtimeMs: 0,
    memoryKb: 0,
    createdAt: new Date().toISOString(),
  };
  const stats = learningStats([
    seed,
    { ...seed, id: "2", simulated: false, status: "ACCEPTED" },
    { ...seed, id: "3", simulated: false, status: "WRONG_ANSWER" },
    { ...seed, id: "4", simulated: false, status: "QUEUED" },
  ]);
  expect(stats.rate).toBe(50);
  expect(stats.solved).toBe(1);
  expect(stats.real).toBe(2);
  expect(stats.simulated).toBe(1);
  expect(stats.streak).toBe(1);
});
