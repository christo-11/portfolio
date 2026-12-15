import { test, expect } from "@playwright/test";

test("manual real Web3Forms submission", async ({ page }) => {
  test.skip(process.env.RUN_REAL_EMAIL !== "1", "Set RUN_REAL_EMAIL=1 to send a real email");

  const baseURL = (process.env.SITE_URL || "https://christo11.vercel.app").replace(/\/$/, "");
  await page.goto(`${baseURL}/?run_real_email=1#contact`);
  await page.getByLabel("Name").fill("Automated Test");
  await page.getByLabel("Email").fill("automated-test@example.com");
  await page.getByLabel("Message").fill("Automated portfolio form verification.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText(/Thanks!|could not be sent/i)).toBeVisible({ timeout: 30_000 });
});
