/** 역할: 실제 오답 자동 연결 정책을 검사한다. 인프라 오류와 모의 판정을 섞지 않도록 유지한다. */
import { test, expect } from "@playwright/test";
import {
  isWrongSubmission,
  unresolvedProblems,
} from "../src/services/learningRecords";
import type { Submission } from "../src/types";

const record: Submission = {
  id: "wrong",
  problemId: 1001,
  language: "Python",
  source: "",
  status: "WRONG_ANSWER",
  simulated: false,
  message: "",
  runtimeMs: 1,
  memoryKb: 1,
  createdAt: "2026-12-17T00:00:00Z",
};
test("미해결 목록은 실제 오답만 포함하고 정답이 있으면 배열 순서와 무관하게 제외한다", () => {
  expect([...unresolvedProblems([record])]).toEqual([1001]);
  expect(isWrongSubmission({ ...record, simulated: true })).toBe(false);
  expect(isWrongSubmission({ ...record, status: "FAILED" })).toBe(false);
  const accepted = { ...record, id: "accepted", status: "ACCEPTED" };
  expect(unresolvedProblems([record, accepted]).size).toBe(0);
  expect(unresolvedProblems([accepted, record]).size).toBe(0);
});

test("기록에서 결과 필터와 검색을 사용하고 기존 초안을 보존하며 다시 푼다", async ({
  page,
}) => {
  await page.goto("/problems/1001");
  await page
    .getByRole("button", { name: "기본 입력기 사용", exact: true })
    .last()
    .click();
  await page
    .getByRole("textbox", { name: "기본 코드 입력기" })
    .fill('print("preserved draft")');
  await page.getByRole("button", { name: "모의 제출", exact: true }).click();
  await expect(page.getByText("시뮬레이션 완료")).toBeVisible();
  await page.goto("/history");
  await page.getByLabel("채점 결과").selectOption("ACCEPTED");
  await expect(
    page.getByText(
      "조건에 맞는 제출 기록이 없습니다. 검색과 필터를 확인해 주세요.",
    ),
  ).toBeVisible();
  await page.getByLabel("채점 결과").selectOption("SIMULATED");
  await page.getByLabel("문제 검색").fill("1001");
  await page.getByRole("link", { name: "다시 풀기", exact: true }).click();
  await expect(page.getByText("미제출 초안을 복원했습니다.")).toBeVisible();
  await page
    .getByRole("button", { name: "기본 입력기 사용", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("textbox", { name: "기본 코드 입력기" }),
  ).toHaveValue('print("preserved draft")');
  // 과거 제출로 재도전할 때 새 초안을 묻지 않고 덮어쓰지 않는지 확인한다.
  await page
    .getByRole("textbox", { name: "기본 코드 입력기" })
    .fill('print("new draft")');
  await page.goto("/history");
  await page.getByRole("button", { name: "기록 보기", exact: true }).click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page
    .getByRole("button", { name: "이 코드로 다시 풀기", exact: true })
    .click();
  await expect(page).toHaveURL(/history/);
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("button", { name: "이 코드로 다시 풀기", exact: true })
    .click();
  await expect(page).toHaveURL(/problems\/1001/);
  const backups = await page.evaluate(() =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith("campuscode:draft-backup:"))
      .map((key) => localStorage.getItem(key)),
  );
  expect(backups.some((value) => value?.includes("new draft"))).toBe(true);
});
