/**
 * 역할: 문제 탐색·Monaco·메모·역할 메뉴·모바일·다크 모드의 기본 흐름을 검증한다.
 * 수정 위치: 사용자 동작이나 접근 가능한 이름이 바뀌면 해당 시나리오를 맞춘다.
 * 연결 흐름: mock Vite 서버 → Chrome/CI Chromium → 화면 동작 확인
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { test, expect } from "@playwright/test";
test("문제 탐색, 북마크, Monaco 모의 제출과 메모 저장", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "반가워요, 김코딩님" }),
  ).toBeVisible();
  await page.goto("/problems");
  await page.getByRole("textbox", { name: "문제 검색" }).fill("두 수의 합");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "두 수의 합 북마크" }).click();
  await expect(
    page.getByRole("button", { name: "두 수의 합 북마크" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "두 수의 합 배열" }).click();
  await expect(page.locator(".monaco-editor")).toBeVisible({ timeout: 30000 });
  await page
    .getByRole("combobox", { name: "프로그래밍 언어" })
    .selectOption("TypeScript");
  await expect(page.locator(".monaco-editor")).toContainText("require");
  await page
    .getByRole("combobox", { name: "프로그래밍 언어" })
    .selectOption("Python");
  await page
    .getByRole("textbox", { name: "문제별 메모" })
    .fill("해시맵으로 복습하기");
  await page.getByRole("button", { name: "메모 저장", exact: true }).click();
  await page.getByRole("button", { name: "모의 제출" }).click();
  await expect(page.getByText("시뮬레이션 완료")).toBeVisible();
  await expect(
    page.getByText(/코드 정확성은 검증하지 않았습니다/),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("textbox", { name: "문제별 메모" })).toHaveValue(
    "해시맵으로 복습하기",
  );
  expect(errors).toEqual([]);
});
test("전체 화면 라우팅과 데모 역할", async ({ page }) => {
  for (const route of [
    "dashboard",
    "languages",
    "subjects",
    "exams",
    "history",
    "notes",
    "ranking",
    "community",
    "profile",
  ]) {
    await page.goto("/" + route);
    await expect(page.locator("main h1")).toBeVisible();
  }
  await page.goto("/admin");
  await expect(page.getByText("관리자 체험 역할을 선택하세요")).toBeVisible();
  await page
    .getByRole("combobox", { name: "데모 역할 선택" })
    .selectOption("ADMIN");
  await expect(page.getByRole("button", { name: /회원 관리/ })).toBeVisible();
  await page.goto("/instructor");
  await page
    .getByRole("combobox", { name: "데모 역할 선택" })
    .selectOption("INSTRUCTOR");
  await expect(
    page.getByRole("button", { name: /학습 그룹 관리/ }),
  ).toBeVisible();
});
test("다크 모드 유지, 모바일 메뉴와 가로 넘침", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "다크 모드", exact: true }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass("dark");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page.getByRole("link", { name: "코딩테스트", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "오늘의 도전, 내일의 실력" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
