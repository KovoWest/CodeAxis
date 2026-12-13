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
