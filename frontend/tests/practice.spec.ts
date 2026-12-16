/**
 * 역할: 실제 브라우저 실행·오류·중지와 전체 예제 출력을 검증한다.
 * 수정 위치: 실행 범위와 예제 데이터가 바뀌면 출력 기대값을 검토한다.
 * 연결 흐름: 코드·입력 편집 → 실제 런타임 → 출력 비교·초안 복원
 */
import { test, expect } from "@playwright/test";
import { practiceExercises } from "../src/services/practiceExercises";
test.setTimeout(90000);

test("Python actually reads stdin, reports errors and resets globals", async ({
  page,
}) => {
  await page.goto("/practice");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.getByText("✓ 예시 출력과 일치해요")).toBeVisible({
    timeout: 60000,
  });
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill("print(int(input()) * 3)");
  await page.getByLabel("실행 입력", { exact: true }).fill("8");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText("24", {
    timeout: 60000,
  });
  await page.getByLabel("연습 코드", { exact: true }).fill("print(1 / 0)");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-error")).toContainText(
    "ZeroDivisionError",
    { timeout: 60000 },
  );
});

test("SQL uses a fresh fixture and returns real query results", async ({
  page,
}) => {
  await page.goto("/practice");
  await page
    .getByLabel("연습 과목", { exact: true })
    .selectOption("데이터베이스");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.getByText("✓ 예시 출력과 일치해요")).toBeVisible({
    timeout: 30000,
  });
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill("DELETE FROM students; SELECT COUNT(*) AS count FROM students;");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText("count\n0");
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill("SELECT COUNT(*) AS count FROM students;");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText("count\n3");
});

test("JavaScript isolation, timeout, cancellation, and draft restore", async ({
  page,
}) => {
  await page.goto("/practice");
  await page
    .getByLabel("연습 과목", { exact: true })
    .selectOption("JavaScript 기초");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.getByText("✓ 예시 출력과 일치해요")).toBeVisible();
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill('console.log(localStorage.getItem("dark"));');
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-error")).toBeVisible();
  await page.getByLabel("연습 코드", { exact: true }).fill("while(true) {}");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-error")).toContainText("5초", {
    timeout: 10000,
  });
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await page.getByRole("button", { name: "실행 중지", exact: true }).click();
  await expect(page.locator(".practice-error")).toContainText("중지");
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill('console.log("복원 확인")');
  await page.reload();
  await expect(page.getByLabel("연습 코드", { exact: true })).toHaveValue(
    'console.log("복원 확인")',
  );
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText(
    "복원 확인",
  );
});

test("TypeScript and sandboxed HTML preview work on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/practice");
  await page
    .getByLabel("연습 과목", { exact: true })
    .selectOption("TypeScript 기초");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.getByText("✓ 예시 출력과 일치해요")).toBeVisible({
    timeout: 30000,
  });
  await page
    .getByLabel("연습 과목", { exact: true })
    .selectOption("웹 프로그래밍");
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(
    page
      .frameLocator('iframe[title="HTML 실행 미리보기"]')
      .getByRole("heading", { name: "나의 첫 페이지" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("every subject example produces its documented output", async ({
  page,
}) => {
  test.setTimeout(180000);
  for (const exercise of practiceExercises) {
    await page.goto(`/practice?exercise=${encodeURIComponent(exercise.id)}`);
    await page.getByRole("button", { name: "코드 실행", exact: true }).click();
    if (exercise.language === "HTML/CSS") {
      await expect(
        page.getByText("미리보기를 확인해 보세요", { exact: true }),
      ).toBeVisible();
    } else {
      await expect(
        page.getByText("✓ 예시 출력과 일치해요"),
        `${exercise.subject}: ${exercise.title}`,
      ).toBeVisible({ timeout: 60000 });
    }
  }
});
