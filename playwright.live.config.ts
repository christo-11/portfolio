import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.SITE_URL || "https://christo11.vercel.app";

export default defineConfig({
  testDir: "./tests/live",
  fullyParallel: false,
  timeout: 60_000,
  reporter: [["html", { open: "never", outputFolder: "playwright-report" }], ["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
