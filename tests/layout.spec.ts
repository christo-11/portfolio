import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const viewports = [
  { width: 360, height: 900 },
  { width: 390, height: 900 },
  { width: 393, height: 852 },
  { width: 768, height: 900 },
  { width: 852, height: 393 },
  { width: 1280, height: 900 },
  { width: 1920, height: 900 },
];

test("responsive layout has no horizontal overflow or section overlap", async ({ page }) => {
  await mkdir("screenshots", { recursive: true });

  for (const { width, height } of viewports) {
    await page.setViewportSize({ width, height });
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

    const projectLayout = await page.evaluate(() => {
      const grid = document.querySelector<HTMLElement>(".project-grid")?.getBoundingClientRect();
      const detail = document.querySelector<HTMLElement>(".detail-column")?.getBoundingClientRect();
      return grid && detail ? { gridRight: grid.right, gridBottom: grid.bottom, detailLeft: detail.left, detailTop: detail.top } : null;
    });
    if (width >= 720 && width < 1100 && height < width) {
      expect(projectLayout?.detailLeft, `project detail should sit beside cards in landscape at ${width}px`).toBeGreaterThanOrEqual(projectLayout?.gridRight ?? Infinity);
    } else if (width < 1100) {
      expect(projectLayout?.detailTop, `project detail should stack below cards in portrait at ${width}px`).toBeGreaterThanOrEqual(projectLayout?.gridBottom ?? Infinity);
    }

    await page.screenshot({ path: `screenshots/portfolio-${width}x${height}.png`, fullPage: true });
  }
});
