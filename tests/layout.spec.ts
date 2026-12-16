import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const widths = [360, 390, 393, 768, 1280, 1920];

test("responsive layout has no horizontal overflow or section overlap", async ({ page }) => {
  await mkdir("screenshots", { recursive: true });

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const sections = ["home", "skills", "projects", "experience", "education", "contact"];
    for (const id of sections) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}px while viewing ${id}`).toBeTruthy();

      const panelAndFormOverlap = await page.evaluate(() => {
        const panel = document.querySelector<HTMLElement>(".detail-panel");
        const form = document.querySelector<HTMLElement>(".contact-form");
        if (!panel || !form) return false;
        const a = panel.getBoundingClientRect();
        const b = form.getBoundingClientRect();
        const intersects = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        return intersects;
      });
      expect(panelAndFormOverlap, `project panel overlaps contact form at ${width}px in ${id}`).toBeFalsy();
    }

    await page.screenshot({ path: `screenshots/portfolio-${width}.png`, fullPage: true });
  }
});
