/**
 * 역할: 체험 모드의 문의 입력·검증·저장·조회 화면을 검증한다.
 * 수정 위치: 폼 문구와 저장 동작이 바뀌면 시나리오를 수정한다.
 * 연결 흐름: 문의 위젯 → 입력 검증 → 브라우저 기록
 */
import { test, expect } from "@playwright/test";

test("게스트 진입과 문의 접수 → 관리자 답변 → 내 문의 확인", async ({
  page,
}) => {
  await page.goto("/auth");
  await page.getByRole("link", { name: "게스트로 바로 시작하기 →" }).click();
  await expect(page).toHaveURL(/languages/);
  await page.getByRole("button", { name: "문의 채팅 열기" }).click();
  const dialog = page.getByRole("dialog", { name: "고객 문의" });
  await expect(
    dialog.getByText("로컬 시연입니다. 실제 관리자에게 전달되지 않습니다."),
  ).toBeVisible();
  await dialog.getByLabel("문의 제목").fill("예제 학습 문의");
  await dialog
    .getByLabel("문의 내용", { exact: true })
    .fill("변수 예제를 어떻게 바꾸면 되나요?");
  await expect(
    dialog.getByRole("button", { name: "문의 접수하기" }),
  ).toBeDisabled();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "문의 접수하기" }).click();
  await expect(
    dialog.getByRole("heading", { name: "예제 학습 문의" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "문의창 닫기" }).click();
  await page.goto("/admin");
  await page
    .getByRole("combobox", { name: "데모 역할 선택" })
    .selectOption("ADMIN");
  const manager = page.getByRole("region", { name: "관리자 문의함" });
  await manager.getByRole("button", { name: /예제 학습 문의/ }).click();
  await manager
    .getByRole("combobox", { name: "문의 처리 상태" })
    .selectOption("RESOLVED");
  await expect(
    manager.getByRole("button", { name: "문의 처리 저장" }),
  ).toBeDisabled();
  await manager
    .getByLabel("관리자 답변")
    .fill("예제의 score 값을 20으로 바꾸어 보세요.");
  await manager.getByRole("button", { name: "문의 처리 저장" }).click();
  await expect(
    manager.getByText("답변과 처리 상태를 저장했습니다."),
  ).toBeVisible();
  await page.getByRole("button", { name: "문의 채팅 열기" }).click();
  await dialog.getByRole("button", { name: "내 문의", exact: true }).click();
  await expect(
    dialog.getByText("예제의 score 값을 20으로 바꾸어 보세요."),
  ).toBeVisible();
  await expect(dialog.getByText("답변 완료", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "문의 채팅 열기" }).click();
  await dialog.getByRole("button", { name: "내 문의", exact: true }).click();
  await expect(
    dialog.getByText("예제의 score 값을 20으로 바꾸어 보세요."),
  ).toBeVisible();
});

test("모바일 문의창 가로 넘침과 닫기 초점 복원", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "문의 채팅 열기" });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "고객 문의" })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "고객 문의" })).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
