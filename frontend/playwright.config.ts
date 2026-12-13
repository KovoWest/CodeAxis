import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testIgnore: "**/server.spec.ts",
  fullyParallel: false,
  use: {
    baseURL: "http://localhost:5190",
    channel: process.env.CI ? undefined : "chrome",
    headless: true,
  },
  reporter: "list",
  webServer:{command:'npm run dev -- --port 5190 --strictPort',url:'http://localhost:5190',env:{VITE_API_MODE:'mock'},reuseExistingServer:false},
});
