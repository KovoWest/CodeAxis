/** 역할: 문제 출제·공개 승인·과제 등록·학생 오답/정답·메모/재로그인을 실제 브라우저에서 검증한다.
 * 검증 계정/자격 정보는 .tools에만 보관한다. 검증 자료는 종료 후 보관/종료 처리한다.
 */
import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
import { readFileSync } from "node:fs";

async function mutate(
  api: APIRequestContext,
  path: string,
  body: unknown,
  method = "POST",
) {
  const csrf = await (await api.get("/api/v1/auth/csrf")).json();
  const response = await api.fetch("/api/v1" + path, {
    method,
    data: body,
    headers: { [csrf.headerName]: csrf.token },
  });
  expect(response.ok()).toBe(true);
  return response;
}
test("문제 승인·공개 과제·실제 오답 재도전·메모 영속성", async ({
  browser,
}) => {
  test.setTimeout(150000);
  const accounts = JSON.parse(
    readFileSync("../.tools/management-test-accounts.json", "utf8"),
  );
  const teacher = await browser.newContext({
    baseURL: "http://localhost:5187",
  });
  const admin = await browser.newContext({ baseURL: "http://localhost:5187" });
  const student = await browser.newContext({
    baseURL: "http://localhost:5187",
  });
  const tp = await teacher.newPage(),
    ap = await admin.newPage(),
    sp = await student.newPage();
  async function login(page: Page, role: string) {
    await page.goto("/auth");
    await page.getByLabel("이메일").fill(accounts[role].email);
    await page
      .getByLabel("비밀번호", { exact: true })
      .fill(accounts[role].password);
    await page.getByRole("button", { name: "로그인", exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
  }
  let problemId = 0,
    assignmentId = "";
  const title = "검증용 덧셈 " + Date.now();
  try {
    await login(tp, "INSTRUCTOR");
    await tp.goto("/instructor");
    await tp.getByLabel("문제 제목", { exact: true }).fill(title);
    await tp
      .getByLabel("문제 설명", { exact: true })
      .fill("두 정수를 읽고 합을 출력하세요.");
    await tp.getByLabel("공개 예제 입력", { exact: true }).fill("1 2");
    await tp.getByLabel("공개 예제 출력", { exact: true }).fill("3");
    await tp.getByLabel("테스트 1 입력", { exact: true }).fill("8 13");
    await tp.getByLabel("테스트 1 정답", { exact: true }).fill("21");
    const created = tp.waitForResponse(
      (r) =>
        r.url().endsWith("/api/v1/management/problems") &&
        r.request().method() === "POST",
    );
    await tp.getByRole("button", { name: "문제 저장", exact: true }).click();
    problemId = (await (await created).json()).id;
    expect(problemId).toBeGreaterThan(100000);
    await expect(
      tp.getByText("문제와 비공개 테스트를 저장했습니다.", { exact: true }),
    ).toBeVisible();
    await expect(
      tp.getByRole("button", { name: "관리자 공개 승인", exact: true }),
    ).toHaveCount(0);
    await login(ap, "ADMIN");
    await ap.goto("/admin");
    await ap
      .locator("article.record")
      .filter({ hasText: title })
      .getByRole("button", { name: "문제 편집", exact: true })
      .click();
    await ap
      .getByRole("button", { name: "관리자 공개 승인", exact: true })
      .click();
    await expect(
      ap.getByText("문제를 공개했습니다.", { exact: true }),
    ).toBeVisible();
    await tp.getByLabel("과제 제목", { exact: true }).fill(title + " 과제");
    await tp
      .getByLabel("연결 문제 번호", { exact: true })
      .fill(String(problemId));
    const assigned = tp.waitForResponse(
      (r) =>
        r.url().endsWith("/api/v1/management/assignments") &&
        r.request().method() === "POST",
    );
    await tp.getByRole("button", { name: "과제 저장", exact: true }).click();
    assignmentId = (await (await assigned).json()).id;
    await login(sp, "STUDENT");
    await sp.goto("/assignments");
    await sp
      .getByRole("link", { name: `문제 #${problemId}`, exact: true })
      .click();
    await expect(sp.locator("body")).not.toContainText("8 13");
    expect(
      (
        await student.request.get(`/api/v1/management/problems/${problemId}`)
      ).status(),
    ).toBe(403);
    await sp
      .getByRole("button", { name: "기본 입력기 사용", exact: true })
      .last()
      .click();
    const editor = sp.getByRole("textbox", { name: "기본 코드 입력기" });
    await editor.fill("print(0)");
    await expect(
      sp.getByRole("button", { name: "정답 제출", exact: true }),
    ).toBeEnabled();
    await sp.getByRole("button", { name: "정답 제출", exact: true }).click();
    await expect(sp.getByText("오답입니다", { exact: true })).toBeVisible({
      timeout: 30000,
    });
    await sp
      .getByRole("textbox", { name: "문제별 메모" })
      .fill("입력값과 출력 형식을 복습하기");
    await sp.getByRole("button", { name: "메모 저장", exact: true }).click();
    await expect(
      sp.getByText("메모를 저장했습니다.", { exact: true }),
    ).toBeVisible();
    await editor.fill(
      "import sys\nprint(sum(map(int,sys.stdin.read().split())))",
    );
    await sp.getByRole("button", { name: "정답 제출", exact: true }).click();
    await expect(sp.getByText("정답입니다", { exact: true })).toBeVisible({
      timeout: 30000,
    });
    await sp.goto("/history");
    await sp.getByRole("button", { name: "실제 오답", exact: true }).click();
    await expect(
      sp.locator(".record").getByText("오답입니다", { exact: true }),
    ).toBeVisible();
    await sp.goto("/notes");
    await expect(
      sp.getByRole("link", { name: title, exact: true }),
    ).toBeVisible();
    await sp.goto("/profile");
    await sp.getByRole("button", { name: "로그아웃", exact: true }).click();
    await expect(sp).toHaveURL(/auth/);
    await login(sp, "STUDENT");
    await expect(
      sp.locator(".metric").filter({ hasText: "실제 정답률" }),
    ).toContainText("50%");
    await sp.goto(`/problems/${problemId}`);
    await expect(sp.getByRole("textbox", { name: "문제별 메모" })).toHaveValue(
      "입력값과 출력 형식을 복습하기",
    );
  } finally {
    if (assignmentId) {
      const tasks = await (
        await teacher.request.get("/api/v1/management/assignments")
      ).json();
      const task = tasks.find((t: { id: string }) => t.id === assignmentId);
      if (task)
        await mutate(
          teacher.request,
          `/management/assignments/${assignmentId}`,
          { ...task, status: "CLOSED" },
          "PUT",
        );
    }
    if (problemId) {
      const response = await admin.request.get(
        `/api/v1/management/problems/${problemId}`,
      );
      if (response.ok()) {
        const problem = await response.json();
        await mutate(
          admin.request,
          `/management/problems/${problemId}/archive`,
          { version: problem.version },
        );
      }
    }
    await Promise.all([teacher.close(), admin.close(), student.close()]);
  }
});
