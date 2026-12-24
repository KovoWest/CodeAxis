/** 역할: 실제 DB/실행 서버와 신규 검증 계정으로 교수자→관리자→학생 흐름을 검사한다. */
import { defineConfig } from "@playwright/test";
import server from "./playwright.server.config";
export default defineConfig({
  ...server,
  testMatch: "**/management-live.spec.ts",
});
