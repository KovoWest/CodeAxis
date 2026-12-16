import { test, expect } from "@playwright/test";

test("subject and language filters survive navigation and reset", async ({ page }) => {
  await page.goto("/problems?subject=" + encodeURIComponent("데이터베이스") + "&language=SQL");
  await expect(page.getByLabel("교과목", { exact: true })).toHaveValue("데이터베이스");
  await expect(page.locator("tbody tr")).toHaveCount(8);
  await page.getByLabel("난이도", { exact: true }).selectOption("고급");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await page.getByLabel("지원 언어", { exact: true }).selectOption("");
  await expect(page.getByLabel("교과목", { exact: true })).toHaveValue("데이터베이스");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await page.getByRole("button", { name: "필터 초기화" }).click();
  await expect(page.getByLabel("교과목", { exact: true })).toHaveValue("");
  await expect(page.locator("tbody tr")).toHaveCount(8);
});
