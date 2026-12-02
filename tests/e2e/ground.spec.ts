import { expect, test } from "@playwright/test";

const ground = (page: import("@playwright/test").Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe("night", () => {
  test.use({ colorScheme: "dark" });

  test("night is the ground by default", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/universal age/);
    expect(await ground(page)).toBe("rgb(7, 7, 8)");
  });
});

test("a light device gets paper", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await ground(page)).toBe("rgb(239, 236, 228)");
});
