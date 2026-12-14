import { defineConfig } from "@playwright/test";
// 실제 계정 DB 대신 일회성 H2 메모리 DB로 게스트/계정 전환과 문의 전달을 검증한다.
// 먼저 backend에서 mvn verify로 JAR을 생성하고 Java 17을 PATH에 지정한다.
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/support-server.spec.ts",
  workers: 1,
  use: {
    baseURL: "http://localhost:5192",
    channel: process.env.CI ? undefined : "chrome",
    headless: true,
  },
  reporter: "list",
  webServer: [
    {
      command:
        "java -jar ../backend/target/campuscode-api-0.1.0.jar --spring.profiles.active=local --spring.datasource.url=jdbc:h2:mem:support-browser --server.port=8086",
      url: "http://localhost:8086/api/v1/health",
      reuseExistingServer: false,
      timeout: 60000,
    },
    {
      command: "npm run dev -- --port 5192 --strictPort",
      url: "http://localhost:5192",
      env: {
        VITE_API_MODE: "server",
        API_PROXY_TARGET: "http://localhost:8086",
      },
      reuseExistingServer: false,
    },
  ],
});
