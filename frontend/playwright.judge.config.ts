/** 역할: 실제 Judge0·MySQL이 준비된 개발 환경에서만 실행하는 브라우저 검증 설정. */
import { defineConfig } from "@playwright/test";
import server from "./playwright.server.config";
export default defineConfig({ ...server, testMatch: "**/judge-live.spec.ts" });
