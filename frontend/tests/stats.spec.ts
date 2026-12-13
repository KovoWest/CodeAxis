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
