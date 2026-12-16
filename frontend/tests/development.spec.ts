/**
 * 역할: 개발 커리큘럼 단계 이동·이어하기·저장 복원·모바일을 검증한다.
 * 수정 위치: 학습 단계와 선택 동작이 바뀌면 사용자 시나리오를 수정한다.
 * 연결 흐름: 백엔드/프론트엔드 메뉴 → 단계별 학습 → 저장·복원
 */
import { test, expect } from "@playwright/test";

test("development navigation, lesson persistence and separate progress", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#navigation")
    .getByRole("link", { name: "백엔드 커리큘럼" })
    .click();
  await expect(
    page.getByRole("heading", { name: "백엔드 커리큘럼", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("0/15개 단원 완료", { exact: false }),
  ).toBeVisible();
  await expect(page.locator("#active-lesson")).toContainText(
    "변수·타입·조건문",
  );
  await expect(page.locator(".development-code")).toHaveCount(0);
  await page.getByRole("button", { name: "이해했어요 · 예시 보기 →" }).click();
  await expect(page.locator(".development-code")).toBeVisible();
  await page.getByText("메모 남기기 · 선택 사항", { exact: true }).click();
  await page
    .getByLabel("학습 메모", { exact: true })
    .fill("60점 경계를 확인했습니다.");
  await page.getByRole("button", { name: /3\s*직접 해보기/ }).click();
  await expect(
    page.getByRole("button", { name: "학습 완료로 표시" }),
  ).toBeDisabled();
  for (const checkbox of await page
    .locator("#active-lesson input[type=checkbox]")
    .all())
    await checkbox.check();
  await page.getByRole("button", { name: "학습 완료로 표시" }).click();
  await page.reload();
  await page.getByText("메모 남기기 · 선택 사항", { exact: true }).click();
  await expect(page.getByLabel("학습 메모", { exact: true })).toHaveValue(
    "60점 경계를 확인했습니다.",
  );
  await expect(
    page.getByText("1/15개 단원 완료", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "이어서 공부하기 →" }).click();
  await expect(page.locator("#active-lesson")).toContainText(
    "반복문·배열·메서드",
  );
  await expect(page.locator(".guided-current")).toBeFocused();
  await page.getByText("전체 과목 보기 · 5개 과목", { exact: true }).click();
  await page
    .getByRole("button", { name: /3\. Spring Boot와 API 구현/ })
    .click();
  await expect(page.locator("#active-lesson")).toContainText(
    "Controller와 경로 연결",
  );
  await page.getByRole("button", { name: "이전 단원", exact: true }).click();
  await expect(page.locator("#active-lesson")).toContainText(
    "입력 검증과 오류 계약",
  );
  await page
    .locator("#navigation")
    .getByRole("link", { name: "프론트엔드 커리큘럼" })
    .click();
  await expect(
    page.getByRole("heading", { name: "프론트엔드 커리큘럼", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("0/15개 단원 완료", { exact: false }),
  ).toBeVisible();
  await expect(page.getByLabel("학습 메모", { exact: true })).toHaveValue("");
});

test("mobile curriculum navigation and invalid lesson URL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/frontend?course=missing&step=999");
  await expect(page.locator("#active-lesson")).toContainText(
    "브라우저와 첫 HTML",
  );
  await expect(
    page.getByRole("button", { name: "이전 단원", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page
    .locator("#navigation")
    .getByRole("link", { name: "백엔드 커리큘럼" })
    .click();
  await expect(
    page.getByRole("heading", { name: "백엔드 커리큘럼", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.goto("/frontend?course=integration&step=3");
  await expect(
    page.getByRole("button", { name: "다음 단원", exact: true }),
  ).toBeDisabled();
  await expect(page.locator("#active-lesson")).toContainText("통합 실습");
});
