/**
 * 역할: 실제 서버의 게스트 문의 소유권과 관리자 답변 흐름을 검증한다.
 * 수정 위치: 문의 API 계약·권한·브라우저 시나리오를 맞춘다.
 * 연결 흐름: 브라우저 → 실제 문의 API → 접수·조회·답변
 */
import { test, expect } from "@playwright/test";

test("실제 서버: 게스트 저장·문의 전달·계정 분리·로그아웃 후 게스트 복원", async ({
  page,
  browser,
}) => {
  const protectedCalls: string[] = [];
  page.on("request", (request) => {
    if (/\/api\/v1\/(me\/|submissions)/.test(request.url()))
      protectedCalls.push(request.url());
  });
  await page.goto("/auth");
  await page.getByRole("link", { name: "게스트로 바로 시작하기 →" }).click();
  await page.goto("/problems");
  await page.getByRole("button", { name: "두 수의 합 북마크" }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "두 수의 합 북마크" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/problems/1001");
  await page
    .getByRole("textbox", { name: "문제별 메모" })
    .fill("게스트 전용 메모");
  await page.getByRole("button", { name: "메모 저장", exact: true }).click();
  await page.getByRole("button", { name: "모의 제출", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "문제별 메모" })).toHaveValue(
    "게스트 전용 메모",
  );
  await page.goto("/history");
  await page.getByRole("button", { name: "기록 보기" }).first().click();
  await expect(page.locator(".record-detail pre")).not.toContainText(
    "불러오는 중",
  );
  expect(protectedCalls).toEqual([]);
  await page.getByRole("button", { name: "문의 채팅 열기" }).click();
  const dialog = page.getByRole("dialog", { name: "고객 문의" });
  await dialog
    .getByLabel("문의 제목", { exact: true })
    .fill("실제 서버 접수 검증");
  await dialog
    .getByLabel("문의 내용", { exact: true })
    .fill("게스트 문의가 DB에 저장되는지 확인합니다.");
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "문의 접수하기" }).click();
  await expect(
    dialog.getByRole("heading", { name: "실제 서버 접수 검증" }),
  ).toBeVisible();
  const cookie = (await page.context().cookies()).find(
    (cookie) => cookie.name === "CODEAXIS_SUPPORT",
  );
  expect(cookie?.httpOnly).toBe(true);
  const mine = await page.request.get("/api/v1/support/inquiries");
  expect((await mine.json())[0].title).toBe("실제 서버 접수 검증");
  const stranger = await browser.newContext({
    baseURL: "http://localhost:5192",
  });
  expect(
    await (await stranger.request.get("/api/v1/support/inquiries")).json(),
  ).toEqual([]);
  expect((await stranger.request.get("/api/v1/admin/inquiries")).status()).toBe(
    401,
  );
  await stranger.close();
  await dialog.getByRole("button", { name: "문의창 닫기" }).click();
  const csrf = await (await page.request.get("/api/v1/auth/csrf")).json();
  const email = `guest-test-${Date.now()}@example.com`;
  expect(
    (
      await page.request.post("/api/v1/auth/register", {
        headers: { [csrf.headerName]: csrf.token },
        data: {
          email,
          password: "learning-password-123",
          displayName: "게스트검증회원",
        },
      })
    ).status(),
  ).toBe(201);
  await page.goto("/auth");
  await page.getByLabel("이메일", { exact: true }).fill(email);
  await page
    .getByLabel("비밀번호", { exact: true })
    .fill("learning-password-123");
  await page.getByRole("button", { name: "로그인", exact: true }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/problems/1001");
  await expect(page.getByRole("textbox", { name: "문제별 메모" })).toHaveValue(
    "",
  );
  await page
    .getByRole("textbox", { name: "문제별 메모" })
    .fill("회원 전용 메모");
  await page.getByRole("button", { name: "메모 저장", exact: true }).click();
  await expect(
    page.getByText("메모를 저장했습니다.", { exact: true }),
  ).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "로그아웃", exact: true }).click();
  await expect(page).toHaveURL(/auth/);
  await page.goto("/problems/1001");
  await expect(page.getByRole("textbox", { name: "문제별 메모" })).toHaveValue(
    "게스트 전용 메모",
  );
  await page.getByRole("button", { name: "문의 채팅 열기" }).click();
  await dialog.getByRole("button", { name: "내 문의", exact: true }).click();
  await expect(
    dialog.getByRole("heading", { name: "실제 서버 접수 검증" }),
  ).toBeVisible();
});
