/**
 * 역할: 언어·교과목 학습의 진도 분리와 복원·모바일 접근을 검증한다.
 * 수정 위치: 학습 동선이나 접근 가능한 이름이 바뀌면 시나리오를 수정한다.
 * 연결 흐름: 브라우저 학습 화면 → 사용자 입력 → 진도·메모 복원 확인
 */
import { test, expect } from "@playwright/test";
import { subjectCourses } from "../src/services/subjectCurriculum";
import { languageExamples } from "../src/services/languageExamples";
const languages = [
  "C",
  "C++",
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "Kotlin",
  "SQL",
  "HTML/CSS",
  "JSP",
  "Arduino",
];
const subjects = Object.keys(subjectCourses);

test("전체 언어의 단원·예제와 전체 교과목의 실습 경로 제공", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const language of languages) {
    await page.goto(
      `/languages?language=${encodeURIComponent(language)}&step=4`,
    );
    await expect(page.locator(".learning-code")).not.toBeEmpty();
    await page.getByRole("button", { name: /예제 2 · 응용/ }).click();
    await expect(page.locator(".learning-code")).toHaveText(
      languageExamples[language][3].code,
    );
    await expect(
      page.getByRole("navigation", { name: "학습 단계" }).getByRole("button"),
    ).toHaveCount(4);
    await expect(
      page.getByRole("button", { name: "다음 단원" }),
    ).toBeDisabled();
  }
  for (const subject of subjects) {
    await page.goto(
      `/subjects?subject=${encodeURIComponent(subject)}&language=invalid&step=3`,
    );
    await expect(
      page.getByRole("combobox", { name: "교과목 실습 언어" }),
    ).toHaveValue(subjectCourses[subject].languages[0]);
    await expect(
      page
        .getByRole("navigation", { name: "교과목 학습 단계" })
        .getByRole("button"),
    ).toHaveCount(3);
    await expect(page.getByRole("checkbox")).toHaveCount(3);
  }
  expect(errors).toEqual([]);
});

test("모든 언어의 단원별 추가 예제와 결과 확인", async ({ page }) => {
  for (const language of languages) {
    for (let index = 0; index < 4; index++) {
      const example = languageExamples[language][index];
      await page.goto(
        `/languages?language=${encodeURIComponent(language)}&step=${index + 1}`,
      );
      await page.getByRole("button", { name: /예제 2 · 응용/ }).click();
      await expect(page.locator(".learning-code")).toHaveText(example.code);
      await page.getByRole("button", { name: "예상 결과 보기" }).click();
      await expect(page.locator(".learning-output")).toHaveText(example.result);
    }
  }
});

test("초보자 시작 안내, 예제 전환과 복사 실패 처리", async ({ page }) => {
  await page.goto("/languages?language=Python");
  await page
    .getByText("Python 실행 준비 · 어디에 코드를 쓰나요?", { exact: true })
    .click();
  await expect(
    page.getByText("hello.py 파일을 만들고 예제를 붙여 넣으세요."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Python 첫 예제 시작하기 →" }).click();
  await expect(page.locator("#active-lesson")).toBeFocused();
  await page
    .getByRole("textbox", { name: "학습 메모" })
    .fill("이름을 바꿔보기");
  await page.getByRole("radio", { name: "12", exact: true }).check();
  await page.getByRole("button", { name: /예제 2 · 응용/ }).click();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "학습 메모" })).toHaveValue(
    "이름을 바꿔보기",
  );
  await page.getByRole("radio", { name: "Hello, Mina", exact: true }).check();
  await page.getByRole("button", { name: "답 확인", exact: true }).click();
  await page.getByRole("button", { name: "학습 완료로 표시" }).click();
  await page.getByRole("button", { name: "이어서 학습하기 →" }).click();
  await expect(page).toHaveURL(/step=2/);
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("denied");
        },
      },
    }),
  );
  await page.getByRole("button", { name: "코드 복사" }).click();
  await expect(
    page.getByText("복사하지 못했어요. 코드 영역을 선택해 직접 복사해주세요."),
  ).toBeVisible();
});

test("오답 완료 차단, 진도·메모 복원, 단원과 언어별 분리", async ({ page }) => {
  await page.goto("/languages?language=Python");
  const complete = page.getByRole("button", { name: "학습 완료로 표시" });
  await expect(complete).toBeDisabled();
  await page.getByRole("radio", { name: "문법 오류가 발생함" }).check();
  await page.getByRole("button", { name: "답 확인", exact: true }).click();
  await expect(complete).toBeDisabled();
  await page.getByRole("radio", { name: "12", exact: true }).check();
  await page.getByRole("button", { name: "답 확인", exact: true }).click();
  await page
    .getByRole("textbox", { name: "학습 메모" })
    .fill("출력과 타입을 복습하기");
  await complete.click();
  await page.reload();
  await expect(
    page.getByRole("progressbar", { name: "언어 학습 진도" }),
  ).toHaveAttribute("value", "1");
  await expect(page.getByRole("textbox", { name: "학습 메모" })).toHaveValue(
    "출력과 타입을 복습하기",
  );
  await page.getByRole("button", { name: "다음 단원" }).click();
  await expect(page.getByRole("textbox", { name: "학습 메모" })).toHaveValue(
    "",
  );
  await page.goto("/languages?language=Java");
  await expect(
    page.getByRole("progressbar", { name: "언어 학습 진도" }),
  ).toHaveAttribute("value", "0");
  await page.goto("/languages?language=Python");
  await page.getByRole("button", { name: "완료 취소" }).click();
  await expect(
    page.getByRole("progressbar", { name: "언어 학습 진도" }),
  ).toHaveAttribute("value", "0");
});

test("교과목 자가점검과 언어별 진도, 문제 목록·에디터 언어 전달", async ({
  page,
}) => {
  await page.goto(
    "/subjects?subject=" + encodeURIComponent("자료구조") + "&language=Python",
  );
  await expect(
    page.getByRole("button", { name: "학습 완료로 표시" }),
  ).toBeDisabled();
  for (const check of await page.getByRole("checkbox").all())
    await check.check();
  await page.getByRole("button", { name: "학습 완료로 표시" }).click();
  await page.reload();
  await expect(
    page.getByRole("progressbar", { name: "교과목 학습 진도" }),
  ).toHaveAttribute("value", "1");
  await page
    .getByRole("combobox", { name: "교과목 실습 언어" })
    .selectOption("Java");
  await expect(
    page.getByRole("progressbar", { name: "교과목 학습 진도" }),
  ).toHaveAttribute("value", "0");
  await page.goto("/languages?language=TypeScript");
  await page.getByRole("link", { name: "이 언어의 전체 문제 →" }).click();
  await expect(page.getByRole("combobox", { name: "지원 언어" })).toHaveValue(
    "TypeScript",
  );
  await page.getByRole("button", { name: /^1\. 입문/ }).click();
  await expect(page.getByRole("combobox", { name: "난이도" })).toHaveValue(
    "입문",
  );
  await page.locator(".problem-title").first().click();
  await expect(
    page.getByRole("combobox", { name: "프로그래밍 언어" }),
  ).toHaveValue("TypeScript");
});

test("잘못된 주소와 손상된 진도 복구, 모바일 가로 넘침 방지", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "campuscode:curriculum:v1:guest",
      JSON.stringify({ bad: null }),
    ),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/languages?language=unknown&step=-3",
    "/subjects?subject=unknown&step=999",
  ]) {
    await page.goto(route);
    await expect(page.locator(".lesson-content h2")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
