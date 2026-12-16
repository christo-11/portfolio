import { expect, test } from "@playwright/test";

const viewports = [
  { width: 360, height: 900 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 768, height: 1024 },
  { width: 852, height: 393 },
  { width: 1024, height: 768 },
  { width: 1280, height: 900 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test("cinematic layout stays responsive and keeps project/contact controls reachable", async ({ page }) => {
  for (const { width, height } of viewports) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(".boot-screen").click({ force: true });
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });

    for (const id of ["hero", "about", "stack", "projects", "path", "contact"]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}x${height} in ${id}`).toBeTruthy();
    }

    const filmStripScrollable = await page.locator(".project-strip").evaluate((strip) =>
      strip.scrollWidth > strip.clientWidth
    );
    expect(filmStripScrollable, `project film strip should scroll at ${width}x${height}`).toBeTruthy();

    const nameInput = page.locator("#contact-name");
    await nameInput.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const input = document.querySelector<HTMLElement>("#contact-name");
      const nav = document.querySelector<HTMLElement>(".site-nav");
      if (!input || !nav) return;
      const inputBounds = input.getBoundingClientRect();
      const navBounds = nav.getBoundingClientRect();
      const navIsAtTop = navBounds.top < window.innerHeight / 2;
      const delta = navIsAtTop
        ? inputBounds.top - navBounds.bottom - 12
        : inputBounds.bottom - navBounds.top + 12;
      if ((navIsAtTop && delta < 0) || (!navIsAtTop && delta > 0)) window.scrollBy(0, delta);
    });

    const inputOverlap = await page.evaluate(() => {
      const input = document.querySelector<HTMLElement>("#contact-name");
      const nav = document.querySelector<HTMLElement>(".site-nav");
      if (!input || !nav) return false;
      const a = input.getBoundingClientRect();
      const b = nav.getBoundingClientRect();
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    });
    expect(inputOverlap, `navigation overlaps the first contact field at ${width}x${height}`).toBeFalsy();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const footerOverlap = await page.evaluate(() => {
      const footer = document.querySelector<HTMLElement>(".site-footer");
      const nav = document.querySelector<HTMLElement>(".site-nav");
      if (!footer || !nav) return false;
      const a = footer.getBoundingClientRect();
      const b = nav.getBoundingClientRect();
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    });
    expect(footerOverlap, `navigation overlaps the footer at ${width}x${height}`).toBeFalsy();
  }
});

test("WebGL-disabled mode retains usable portfolio content", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebGLRenderingContext", { configurable: true, value: undefined });
    Object.defineProperty(window, "WebGL2RenderingContext", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "hardwareConcurrency", { configurable: true, value: 8 });
  });
  await page.goto("/");
  await page.locator(".boot-screen").click({ force: true });

  await expect(page.locator("body")).toHaveClass(/nogl/);
  await expect(page.getByRole("heading", { name: "Christo Varghese" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Sections" })).toBeVisible();
  await expect(page.locator(".project-card")).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
});

test("small viewports use the CSS background without requesting Three.js", async ({ page }) => {
  const threeChunkRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("ThreeBackgroundCanvas")) threeChunkRequests.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { configurable: true, value: 8 });
  });

  await page.goto("/");

  await expect(page.locator("body")).toHaveClass(/nogl/);
  await expect(page.locator("#gl")).toHaveCount(0);
  expect(threeChunkRequests).toHaveLength(0);
  await expect(page.getByRole("heading", { name: "Christo Varghese" })).toBeVisible();
});
