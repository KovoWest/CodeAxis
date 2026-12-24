/**
 * 역할: mock 화면·저장 복구·통계 테스트 설정이다.
 * 수정 위치: 자동 기동 포트와 브라우저 선택은 여기, 테스트 시나리오는 tests 폴더에서 수정한다.
 * 연결 흐름: 별도 5190 Vite → server 없이 체험 기능 검사
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testIgnore: ["**/server.spec.ts", "**/support-server.spec.ts", "**/judge-live.spec.ts", "**/management-live.spec.ts"],
  fullyParallel: false,
  use: {
    baseURL: "http://localhost:5190",
    channel: process.env.CI ? undefined : "chrome",
    headless: true,
  },
  reporter: "list",
  webServer: {
    command: "npm run dev -- --port 5190 --strictPort",
    url: "http://localhost:5190",
    env: { VITE_API_MODE: "mock" },
    reuseExistingServer: false,
  },
});
