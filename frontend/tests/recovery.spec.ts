import { test, expect } from "@playwright/test";
test("초안 복구, 초기화 취소, 기록과 대시보드 연결", async ({ page }) => {
  await page.goto("/problems/1001");
  await page
    .getByRole("button", { name: "기본 입력기 사용", exact: true })
    .last()
    .click();
  const editor = page.getByRole("textbox", { name: "기본 코드 입력기" });
  await editor.fill('print("my draft")');
  await page.reload();
  await expect(page.getByText("미제출 초안을 복원했습니다.")).toBeVisible();
  await page.getByRole("button", { name: "코드 초기화", exact: true }).click();
  await page.getByRole("button", { name: "취소", exact: true }).click();
  await page.getByRole("button", { name: "모의 제출", exact: true }).click();
  await expect(page.getByText("시뮬레이션 완료")).toBeVisible();
  await page.goto("/history");
  await expect(page.getByText("모의 제출", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "기록 보기" }).click();
  await expect(page.locator("pre")).toContainText("my draft");
  await page.goto("/dashboard");
  await expect(
    page
      .locator(".metric")
      .filter({ hasText: "모의 제출" })
      .getByText("1회", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("0개", { exact: true })).toBeVisible();
});
test("저장 실패 안내 및 모바일 키보드 메뉴", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    };
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "다크 모드", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("저장에 실패");
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".sidebar")).not.toHaveClass(/open/);
});
