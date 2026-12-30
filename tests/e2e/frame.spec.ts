import { expect, test } from "@playwright/test";

const REPO = "https://github.com/vvhybe/UniversalAge";
const SITE = "https://universalage.vvhybe.app";

test("the frame names the app and where it comes from", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("universal age");
  await expect(page.getByRole("link", { name: "source ↗" })).toHaveAttribute("href", REPO);
  await expect(page.getByRole("link", { name: "a vvhybe app" })).toHaveAttribute("href", "https://vvhybe.com");
  await expect(page.getByRole("contentinfo")).toContainText("first built oct 2022");
  await expect(page.getByRole("link", { name: "the original" })).toHaveAttribute("href", `${REPO}/tree/original`);
});

test("the header offers to sponsor, in one line, on a small phone too", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "sponsor" })).toHaveAttribute("href", "https://vvhybe.com/sponsor");
  const { height } = (await header.boundingBox())!;
  await page.setViewportSize({ width: 320, height: 800 });
  expect((await header.boundingBox())!.height, "nothing wraps").toBe(height);
  const parts = await header.locator("img, h1, a").all();
  const boxes = (await Promise.all(parts.map((el) => el.boundingBox()))).map((b) => b!);
  const middle = boxes[0].y + boxes[0].height / 2;
  for (const [i, b] of boxes.entries()) {
    expect(b.x + b.width).toBeLessThanOrEqual(320);
    expect(Math.abs(b.y + b.height / 2 - middle)).toBeLessThanOrEqual(1);
    if (i) expect(b.x, "nothing touches what is before it").toBeGreaterThan(boxes[i - 1].x + boxes[i - 1].width);
  }
});

test("the page introduces itself to search and to share", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Your age on every planet of the solar system, counted to the second, and when your next birthday there comes. In English, French and Arabic.",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", `${SITE}/og.png`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}/`);
  // the browser's bar matches the ground: night, or paper on a light device
  await expect(page.locator('meta[name="theme-color"][media="(prefers-color-scheme: dark)"]')).toHaveAttribute(
    "content",
    "#070708",
  );
  await expect(page.locator('meta[name="theme-color"][media="(prefers-color-scheme: light)"]')).toHaveAttribute(
    "content",
    "#efece4",
  );
});

test("its icons and manifest are served", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.status()).toBe(200);
  expect((await manifest.json()).name).toBe("universal age");
  for (const path of ["/icon-512.png", "/og.png", "/favicon.png"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"], path).toContain("image/png");
  }
});

test("the page tells nothing it shouldn't", async ({ page }) => {
  await page.goto("/");
  const html = await page.content();
  expect(html).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
  expect(html).not.toContain("mailto:");
  expect(html).not.toContain("tel:");
});
