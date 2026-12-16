import { expect, test, type Page } from "@playwright/test";

const baseURL = (process.env.SITE_URL || "https://christo11.vercel.app").replace(/\/$/, "");
const widths = [360, 390, 412, 768, 1024, 1280, 1440, 1920];

async function skipIntro(page: Page) {
  const intro = page.locator(".boot-screen");
  if (await intro.isVisible().catch(() => false)) await intro.click({ force: true });
}

async function absoluteAsset(page: Page, path: string) {
  return page.goto(`${baseURL}${path}`);
}

test("page loads cleanly", async ({ page }) => {
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("requestfailed", (request) => {
    const url = request.url();
    if (!/google|gstatic|analytics|doubleclick|googletagmanager/i.test(url)) {
      failedRequests.push(`${url}: ${request.failure()?.errorText || "failed"}`);
    }
  });

  const response = await page.goto(baseURL, { waitUntil: "networkidle" });
  await skipIntro(page);
  expect(response?.status()).toBe(200);
  expect(consoleErrors).toEqual([]);
  expect(failedRequests).toEqual([]);
});

test("SEO metadata is complete and consistent", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "networkidle" });
  const title = await page.title();
  const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
  expect(title).toBe("Christo Varghese — AI/ML Engineer & Full Stack Developer");
  expect(ogTitle).toBe(title);

  for (const selector of [
    'meta[property="og:description"]',
    'meta[property="og:url"]',
    'meta[property="og:image"]',
    'meta[name="twitter:card"]',
    'link[rel="canonical"]',
  ]) {
    expect(await page.locator(selector).count(), `${selector} exists`).toBe(1);
  }

  const ogUrl = await page.locator('meta[property="og:url"]').getAttribute("content");
  const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ogUrl).toMatch(/^https:\/\/.+/);
  expect(ogImage).toMatch(/^https:\/\/.+/);
  expect(await page.locator('meta[property="og:image:width"]').getAttribute("content")).toBe("1200");
  expect(await page.locator('meta[property="og:image:height"]').getAttribute("content")).toBe("630");
  expect(await page.locator('meta[name="twitter:title"]').count()).toBe(1);
  expect(await page.locator('meta[name="twitter:description"]').count()).toBe(1);
  expect(await page.locator('meta[name="twitter:image"]').count()).toBe(1);
});

test("public SEO and downloadable assets return valid responses", async ({ request }) => {
  const og = await request.get(`${baseURL}/og-image.png`);
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toContain("image/png");
  const ogBody = await og.body();
  expect(ogBody.readUInt32BE(16)).toBe(1200);
  expect(ogBody.readUInt32BE(20)).toBe(630);

  for (const [path, contentType] of [
    ["/apple-touch-icon.png", "image/png"],
    ["/favicon.svg", "image/svg+xml"],
    ["/robots.txt", "text/plain"],
    ["/sitemap.xml", "xml"],
    ["/Christo_Varghese_Resume.pdf", "application/pdf"],
  ] as const) {
    const response = await request.get(`${baseURL}${path}`);
    expect(response.status(), `${path} HTTP status`).toBe(200);
    expect(response.headers()["content-type"] || "", `${path} content type`).toContain(contentType);
  }

  const robots = await (await request.get(`${baseURL}/robots.txt`)).text();
  expect(robots).toContain("Sitemap:");
  const sitemap = await (await request.get(`${baseURL}/sitemap.xml`)).text();
  expect(sitemap).toContain("<urlset");
  expect(sitemap).toContain(/^https?:\/\//.test(baseURL) ? (baseURL.includes("127.0.0.1") ? "https://christo11.vercel.app" : baseURL) : baseURL);
  expect(sitemap).not.toContain("undefined");
});

test("project cards and images are valid", async ({ page, request }) => {
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await skipIntro(page);
  const cards = page.locator(".project-card");
  await expect(cards).toHaveCount(5);
  const githubLinks = await cards.locator('a[href^="https://github.com/christo-11/"]').evaluateAll((links) =>
    links.map((link) => (link as HTMLAnchorElement).href)
  );
  expect(new Set(githubLinks).size).toBe(5);

  for (const href of githubLinks) {
    expect(href).toMatch(/^https:\/\/github\.com\/christo-11\/.+/);
    expect(href).not.toContain("<REPO_NAME>");
  }

  for (const href of [...new Set(githubLinks)]) {
    const response = await request.get(href, { timeout: 30_000 });
    if (response.status() === 403 || response.status() === 429) {
      console.warn(`GitHub rate limited ${href}: ${response.status()}`);
      continue;
    }
    expect(response.status(), `${href} HTTP status`).not.toBe(404);
    expect([200, 301, 302, 307, 308]).toContain(response.status());
  }

  const imageStates = await page.locator(".project-card img").evaluateAll(async (images) => {
    await Promise.all(images.map(async (image) => {
      const element = image as HTMLImageElement;
      element.loading = "eager";
      await element.decode();
    }));
    return images.map((image) => ({
      src: (image as HTMLImageElement).currentSrc || (image as HTMLImageElement).src,
      naturalWidth: (image as HTMLImageElement).naturalWidth,
      alt: (image as HTMLImageElement).alt,
    }));
  });
  expect(imageStates).toHaveLength(5);
  for (const image of imageStates) {
    expect(image.naturalWidth, `${image.src} natural width`).toBeGreaterThan(0);
    expect(image.alt.trim(), `${image.src} alt text`).not.toBe("");
  }
});

test("navigation and external links are safe", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await skipIntro(page);
  const badHashLinks = await page.locator('a[href="#"]').count();
  expect(badHashLinks).toBe(0);

  const externalLinks = await page.locator('a[href^="http"]').evaluateAll((links) =>
    links.map((link) => ({
      href: (link as HTMLAnchorElement).href,
      target: (link as HTMLAnchorElement).target,
      rel: (link as HTMLAnchorElement).rel,
    }))
  );
  for (const link of externalLinks) {
    if (link.href.startsWith(baseURL) || link.href.startsWith("mailto:")) continue;
    expect(link.target, `${link.href} target`).toBe("_blank");
    expect(link.rel.split(/\s+/), `${link.href} rel`).toContain("noopener");
  }

  const navLinks = page.locator(".site-nav a");
  await expect(navLinks).toHaveCount(6);
  for (let index = 0; index < await navLinks.count(); index++) {
    const link = navLinks.nth(index);
    const label = await link.textContent();
    const href = await link.getAttribute("href");
    const id = href?.slice(1);
    await link.click();
    await page.waitForTimeout(350);
    expect(await page.locator(`#${id}`).count(), `${label} section exists`).toBe(1);
  }
});

test("responsive layout has no overflow or panel/form overlap", async ({ page }) => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(baseURL, { waitUntil: "networkidle" });
    await skipIntro(page);
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(overflow, `horizontal overflow at ${width}px`).toBeTruthy();
    expect(await page.locator(".project-strip").evaluate((strip) => strip.scrollWidth > strip.clientWidth)).toBeTruthy();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const footerOverlap = await page.evaluate(() => {
      const footer = document.querySelector<HTMLElement>(".site-footer");
      const nav = document.querySelector<HTMLElement>(".site-nav");
      if (!footer || !nav) return false;
      const a = footer.getBoundingClientRect();
      const b = nav.getBoundingClientRect();
      return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    });
    expect(footerOverlap, `navigation overlaps the footer at ${width}px`).toBeFalsy();
  }
});

test("contact form renders, validates, and supports mocked submission", async ({ page }) => {
  await page.goto(`${baseURL}/#contact`);
  await skipIntro(page);
  await page.waitForSelector(".contact-form");

  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please enter your email.")).toBeVisible();
  await expect(page.getByText("Please enter a message.")).toBeVisible();

  await page.route("https://api.web3forms.com/submit", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true }),
    });
  });
  await page.getByLabel("Name").fill("Mock Contact");
  await page.getByLabel("Email").fill("mock@example.com");
  await page.getByLabel("Message").fill("This is a mocked portfolio form test.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Thanks! Your message was sent. I’ll reply soon.")).toBeVisible();
});

test("resume button downloads a PDF larger than 10 KB", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await skipIntro(page);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download Resume" }).first().click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).not.toBeNull();
  const fs = await import("node:fs/promises");
  const stat = await fs.stat(path!);
  expect(stat.size).toBeGreaterThan(10 * 1024);
});
