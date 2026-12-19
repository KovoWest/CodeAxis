/**
 * 역할: 언어별 자유 편집·초안 분리·홈 실행·웹 이벤트·컴파일 미연결 안내를 검증한다.
 * 연결 흐름: 사용자 입력 → 실제 실행기 → 콘솔/홈페이지 결과 확인.
 */
import { test, expect } from "@playwright/test";
test.setTimeout(90000);
test("all eleven programs have separate editable drafts and execution status", async ({
  page,
}) => {
  await page.goto("/practice?mode=free&language=Python");
  await page.getByLabel("연습 코드", { exact: true }).fill('print("PY draft")');
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText(
    "PY draft",
    { timeout: 60000 },
  );
  await page.getByLabel("자유 코딩 언어").selectOption("JavaScript");
  // URL 변경 뒤 새 언어 편집기가 마운트된 것을 확인하고 입력한다.
  await expect(page.getByRole("heading", { name: "JavaScript 자유 코딩", exact: true })).toBeVisible();
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill('console.log("JS draft")');
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText("JS draft");
  await page.getByLabel("자유 코딩 언어").selectOption("Python");
  await expect(page.getByRole("heading", { name: "Python 자유 코딩", exact: true })).toBeVisible();
  await expect(page.getByLabel("연습 코드", { exact: true })).toHaveValue(
    'print("PY draft")',
  );
  for (const language of [
    "C",
    "C++",
    "Java",
    "Kotlin",
    "JSP",
    "Arduino",
    "SQL",
    "TypeScript",
  ]) {
    await page.getByLabel("자유 코딩 언어").selectOption(language);
    await expect(page.getByRole("heading", { name: `${language} 자유 코딩`, exact: true })).toBeVisible();
    await expect(page.getByLabel("연습 코드", { exact: true })).toBeEditable();
    if (language === "Java") {
      await expect(
        page.getByRole("button", { name: "코드 실행", exact: true }),
      ).toBeDisabled();
      await expect(page.getByText("코드 실행이 완료됐어요")).toHaveCount(0);
    }
  }
});
test("web homepage renders real code, handles clicks and stops infinite events", async ({
  page,
}) => {
  await page.goto("/practice?mode=free&language=HTML%2FCSS");
  await page
    .getByRole("button", { name: "홈페이지 실행", exact: true })
    .click();
  const preview = page.frameLocator('iframe[title="내 홈페이지 미리보기"]');
  await expect(
    preview.getByRole("heading", { name: "나의 첫 홈페이지" }),
  ).toBeVisible();
  await page
    .locator('iframe[title="내 홈페이지 미리보기"]')
    .scrollIntoViewIfNeeded();
  await preview.locator("#increment").click();
  await expect(preview.locator("#count")).toHaveText("클릭 횟수: 1");
  await expect(page.locator(".practice-output")).toContainText("현재 횟수 1");
  await page
    .getByLabel("웹 javascript 코드")
    .fill(
      'document.querySelector("#increment").addEventListener("click",()=>{while(true){}});',
    );
  await page
    .getByRole("button", { name: "홈페이지 실행", exact: true })
    .click();
  await page
    .locator('iframe[title="내 홈페이지 미리보기"]')
    .scrollIntoViewIfNeeded();
  await preview.getByRole("button", { name: "눌러보세요" }).click();
  await expect(page.getByRole("alert")).toContainText("초과", {
    timeout: 10000,
  });
  await expect(page.getByLabel("웹 html 코드")).toBeEditable();
});
test("home page runs selected program and shares its draft with the lab", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByText("홈에서 바로 코드 작성·실행하기", { exact: true })
    .click();
  await page.getByLabel("자유 코딩 언어").selectOption("JavaScript");
  await page
    .getByLabel("연습 코드", { exact: true })
    .fill('console.log("home output")');
  await page.getByRole("button", { name: "코드 실행", exact: true }).click();
  await expect(page.locator(".practice-output").first()).toHaveText(
    "home output",
  );
  await page.goto("/practice?mode=free&language=JavaScript");
  await expect(page.getByLabel("연습 코드", { exact: true })).toHaveValue(
    'console.log("home output")',
  );
});
