/** 역할: 토큰 복구는 필터 거부 시 한 번만 허용하고 일반 장애 시 저장을 중복하지 않는지 검증한다. */
import { test, expect } from "@playwright/test";

test("CSRF 거부만 토큰을 갱신하고 한 번 재시도한다", async ({ page }) => {
  let tokens = 0,
    writes = 0;
  await page.route("**/api/v1/auth/csrf", (route) =>
    route.fulfill({
      json: { token: `token-${++tokens}`, headerName: "X-CSRF-TOKEN" },
    }),
  );
  await page.route("**/api/v1/recovery-probe", (route) => {
    writes++;
    return writes === 1
      ? route.fulfill({
          status: 403,
          headers: { "X-CodeAxis-CSRF": "invalid" },
          json: {},
        })
      : route.fulfill({ json: { saved: true } });
  });
  await page.goto("/");
  const result = await page.evaluate(async () => {
    // Vite가 제공하는 실제 공통 클라이언트를 검사한다. API 구현을 테스트에 복사하지 않는다.
    const modulePath = "/src/api/client.ts";
    const api = await import(/* @vite-ignore */ modulePath);
    api.resetCsrf();
    return api.request("/recovery-probe", "POST", { source: "example" });
  });
  expect(result.saved).toBe(true);
  expect(tokens).toBe(2);
  expect(writes).toBe(2);
});

test("일반 서버 오류의 제출 요청은 자동 재전송하지 않는다", async ({
  page,
}) => {
  let writes = 0;
  await page.route("**/api/v1/auth/csrf", (route) =>
    route.fulfill({ json: { token: "token", headerName: "X-CSRF-TOKEN" } }),
  );
  await page.route("**/api/v1/recovery-probe", (route) => {
    writes++;
    return route.fulfill({ status: 503, json: {} });
  });
  await page.goto("/");
  const status = await page.evaluate(async () => {
    const modulePath = "/src/api/client.ts";
    const api = await import(/* @vite-ignore */ modulePath);
    api.resetCsrf();
    try {
      await api.request("/recovery-probe", "POST", {});
      return 0;
    } catch (error) {
      return (error as { status: number }).status;
    }
  });
  expect(status).toBe(503);
  expect(writes).toBe(1);
});
