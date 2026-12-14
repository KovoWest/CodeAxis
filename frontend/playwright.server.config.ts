/**
 * 역할: 실제 API에 연결하는 브라우저 통합 테스트 설정이다.
 * 수정 위치: 테스트 포트·server 모드는 여기. 백엔드와 DB는 먼저 실행해야 한다.
 * 연결 흐름: 별도 5187 Vite → 실제 8080 API → 가입/로그인/저장/복원 검증
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/server.spec.ts",
  workers: 1,
  use: {
    baseURL: "http://localhost:5187",
    channel: process.env.CI ? undefined : "chrome",
    headless: true,
  },
  webServer: {
    command: "npm run dev -- --port 5187 --strictPort",
    url: "http://localhost:5187",
    env: { VITE_API_MODE: "server" },
    reuseExistingServer: false,
  },
  reporter: "list",
});
