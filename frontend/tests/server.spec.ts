/**
 * 역할: 실제 API로 가입부터 새 세션의 학습 기록 복원까지 검증한다.
 * 수정 위치: API 인증·저장 계약을 바꿀 때 여기의 통합 흐름을 함께 확인한다. 검증 계정이 DB에 남는다.
 * 연결 흐름: server 모드 5187 → 실제 8080 API/DB
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { test, expect } from "@playwright/test";
test("실제 가입 → 로그인 → 저장 → 로그아웃 → 재로그인 복원", async ({
  page,
  browser,
}) => {
  const email = `student-${Date.now()}@example.com`;
  const password = "study-password-123";
  await page.goto("/auth");
  await page.getByRole("button", { name: "계정 만들기" }).click();
  await page.getByLabel("표시 이름").fill("통합검증학생");
  await page.getByLabel("이메일").fill(email);
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByRole("button", { name: "가입하기", exact: true }).click();
  await expect(
    page.getByText("회원가입이 완료되었습니다. 로그인해 주세요."),
  ).toBeVisible();
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/problems");
  await page.getByRole("button", { name: "두 수의 합 북마크" }).click();
  await expect(
    page.getByRole("button", { name: "두 수의 합 북마크" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/problems/1001");
  await page
    .getByRole("textbox", { name: "문제별 메모" })
    .fill("계정에 저장할 메모");
  await page.getByRole("button", { name: "메모 저장", exact: true }).click();
  await expect(
    page.getByText("메모를 저장했습니다.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "모의 제출", exact: true }).click();
  await expect(page.getByText("시뮬레이션 완료")).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "로그아웃", exact: true }).click();
  await expect(page).toHaveURL(/auth/);
  const context = await browser.newContext();
  const next = await context.newPage();
  await next.goto("http://localhost:5187/auth");
  await next.getByLabel("이메일").fill(email);
  await next.getByLabel("비밀번호", { exact: true }).fill(password);
  await next.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(next).toHaveURL(/dashboard/);
  await next.goto("http://localhost:5187/problems");
  await expect(
    next.getByRole("button", { name: "두 수의 합 북마크" }),
  ).toHaveAttribute("aria-pressed", "true");
  await next.goto("http://localhost:5187/problems/1001");
  await expect(next.getByRole("textbox", { name: "문제별 메모" })).toHaveValue(
    "계정에 저장할 메모",
  );
  await next.goto("http://localhost:5187/history");
  await expect(next.getByText("모의 제출", { exact: true })).toBeVisible();
  await next.getByRole('button',{name:'기록 보기'}).click();
  await expect(next.locator('pre')).toContainText('sys.stdin');
  await next.goto("http://localhost:5187/admin");
  await expect(
    next.getByRole("heading", { name: "접근 권한이 없습니다." }),
  ).toBeVisible();
  await expect(
    next.getByRole("combobox", { name: "데모 역할 선택" }),
  ).toHaveCount(0);
  await context.close();
});
