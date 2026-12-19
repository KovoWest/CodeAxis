/** 역할: 검증 계정으로 실제 정답 통계와 C 표준 입력 실행을 확인한다. 비밀번호를 출력하지 않는다. */
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

test("실제 채점 기록 통계와 로그인 C 실행", async ({ page }) => {
  test.setTimeout(60000);
  const account = JSON.parse(
    readFileSync("../.tools/judge-smoke-account.json", "utf8"),
  );
  await page.goto("/auth");
  await page.getByLabel("이메일").fill(account.email);
  await page.getByLabel("비밀번호", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(
    page.locator(".metric").filter({ hasText: "실제 정답률" }),
  ).toContainText("25%");
  await expect(
    page.locator(".metric").filter({ hasText: "해결한 문제" }),
  ).toContainText("1개");
  await page.goto("/history");
  await expect(
    page.locator(".record").getByText("정답입니다", { exact: true }),
  ).toBeVisible();
  await expect(
    page.locator(".record").getByText("오답입니다", { exact: true }),
  ).toBeVisible();
  await page.goto("/practice?mode=free&language=C");
  await expect(
    page.getByRole("heading", { name: "C 자유 코딩", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "코드 실행", exact: true }),
  ).toBeEnabled();
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill(
      '#include <stdio.h>\nint main(){int n;scanf("%d",&n);printf("value=%d\\n",n);return 0;}',
    );
  await page.getByLabel("실행 입력", { exact: true }).fill("42");
  await expect(
    page.getByRole("button", { name: "코드 실행", exact: true }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText(
    "value=42",
    { timeout: 20000 },
  );
});
