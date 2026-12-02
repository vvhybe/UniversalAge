import { expect, test, type Page } from "@playwright/test";

// A sample birthday, nobody's: the first day of 2000. The clock is stopped at a known moment, in UTC, so the
// ages and the countdowns are known exactly; a test that wants them to tick moves the clock on itself.
const BORN = "2000-01-01";
const NOW = Date.UTC(2026, 11, 2, 10, 0, 0); // 2 December 2026, 10:00
const DAY = 86_400_000;

test.use({ timezoneId: "UTC" });

async function open(page: Page, { clock = true } = {}) {
  // installed a little before NOW, then stopped at it once the page is up
  if (clock) await page.clock.install({ time: NOW - 10_000 });
  await page.goto("/");
  if (clock) await page.clock.pauseAt(NOW);
}

async function enter(page: Page, day = BORN) {
  await page.getByLabel("Your birthday").fill(day);
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "earth" })).toBeVisible();
}

test("once the birthday is in, the focus goes to the planet's name, not back to the top", async ({ page }) => {
  await open(page);
  await page.getByLabel("Your birthday").fill(BORN);
  await page.getByLabel("Your birthday").press("Enter");
  await expect(page.getByRole("heading", { level: 2, name: "earth" })).toBeFocused();
  // and only then: a reload, the birthday kept, leaves the focus where the browser puts it
  await page.reload();
  await expect(page.getByRole("heading", { level: 2, name: "earth" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "earth" })).not.toBeFocused();
});

/** an age as the page writes it, to nine decimals */
const nine = (age: number) =>
  new Intl.NumberFormat("en-GB", { minimumFractionDigits: 9, maximumFractionDigits: 9, useGrouping: false }).format(
    age,
  );

test("a birthday, then the age on Earth, ticking by the second", async ({ page }) => {
  await open(page);
  await expect(page.getByText("Welcome to")).toBeVisible();
  await enter(page);
  const age = page.getByRole("group", { name: "my age on the planet earth" });
  // 26 years, and the part of the year since 1 January 2026 (a 365-day year to 1 January 2027)
  const year = (t: number) => 26 + (t - Date.UTC(2026, 0, 1)) / (Date.UTC(2027, 0, 1) - Date.UTC(2026, 0, 1));
  await expect(age).toContainText(nine(year(NOW)));
  // a second on, it has grown by a second
  await page.clock.runFor(1000);
  await expect(age).toContainText(nine(year(NOW + 1000)));
  expect(nine(year(NOW + 1000))).not.toBe(nine(year(NOW)));
});

test("the next birthday: on Earth by the calendar, its day and a countdown", async ({ page }) => {
  await open(page);
  await enter(page);
  const next = page.getByRole("group", { name: "next birthday" });
  await expect(next).toContainText("you turn 27 on 1 January 2027");
  // 10:00 on 2 December: 29 days and 14 hours to go
  await expect(next).toContainText("in 29 days 14:00:00");
  await page.clock.runFor(2000);
  await expect(next).toContainText("in 29 days 13:59:58");
});

test("another planet: its age over its own year, and a first birthday that may be centuries off", async ({ page }) => {
  await open(page);
  await enter(page);
  await page.getByRole("button", { name: "next planet" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "mars" })).toBeVisible();
  const lived = (NOW - Date.UTC(2000, 0, 1)) / DAY;
  // Mars goes round the Sun in 686.98 Earth days
  await expect(page.getByRole("group", { name: "my age on the planet mars" })).toContainText(nine(lived / 686.98));
  const nextOnMars = Date.UTC(2000, 0, 1) + (Math.floor(lived / 686.98) + 1) * 686.98 * DAY;
  await expect(page.getByRole("group", { name: "next birthday" })).toContainText(
    `you turn ${Math.floor(lived / 686.98) + 1} on ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(nextOnMars)}`,
  );

  // the row's keys: End goes to Pluto, which takes 90,560 days to go round once
  await page.getByRole("region", { name: "planets" }).focus();
  await page.keyboard.press("End");
  await expect(page.getByRole("heading", { level: 2, name: "pluto" })).toBeVisible();
  await expect(page.getByRole("group", { name: "next birthday" })).toContainText(/you turn 1 on \d+ \w+ 2247/);
  await page.keyboard.press("Home");
  await expect(page.getByRole("heading", { level: 2, name: "mercury" })).toBeVisible();
  await page.keyboard.press("ArrowLeft"); // round the end, back to Pluto
  await expect(page.getByRole("heading", { level: 2, name: "pluto" })).toBeVisible();
});

test("French and Arabic, Arabic right to left; the choice and the birthday are kept", async ({ page }) => {
  await open(page);
  await enter(page);
  await page.getByText("français").click();
  await expect(page.getByRole("heading", { level: 2, name: "terre" })).toBeVisible();
  await expect(page.getByRole("group", { name: "prochain anniversaire" })).toContainText(
    "vous aurez 27 ans le 1 janvier 2027",
  );
  // the figures, the French way: Saturn is 1.434 billion km from the Sun, "1,434 milliard de km"
  await page.getByRole("button", { name: "saturne" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "saturne" })).toBeVisible();
  await expect(page.getByText("1,434 milliard de km")).toBeVisible();
  await page.getByRole("button", { name: "terre" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "terre" })).toBeVisible();

  await page.getByText("العربية").click();
  const arabic = page.locator('[lang="ar"][dir="rtl"]').filter({ has: page.getByRole("heading", { level: 2 }) });
  await expect(arabic).toBeVisible();
  await expect(arabic.getByRole("heading", { level: 2 })).toHaveText("الأرض");
  await expect(arabic.getByRole("group", { name: "عيد ميلادك القادم" })).toContainText("سيصبح عمرك 27");
  // its own face for Arabic
  expect(await arabic.evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Reem Kufi");

  await page.reload();
  await expect(page.getByRole("heading", { level: 2, name: "الأرض" })).toBeVisible();
  await expect(page.locator('input[type="date"]')).toHaveValue(BORN);
});

test.describe("in a French browser", () => {
  test.use({ locale: "fr-FR" });

  test("a first visit speaks French", async ({ page }) => {
    await open(page);
    await expect(page.getByText("Bienvenue dans")).toBeVisible();
  });
});

test("what was kept, if it's broken, is left behind", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("universalage:birthday", "not a day");
    localStorage.setItem("universalage:lang", "de");
  });
  await open(page);
  await expect(page.getByText("Welcome to")).toBeVisible();
});

test("a birthday still to come isn't taken", async ({ page }) => {
  await open(page);
  await page.getByLabel("Your birthday").fill("2030-01-01");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText("Welcome to")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "earth" })).toHaveCount(0);
});

test("the planets wear their maps, and their makers are credited", async ({ page }) => {
  const failed: string[] = [];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("response", (r) => r.url().includes("/maps/") && !r.ok() && failed.push(r.url()));
  await open(page, { clock: false });
  await enter(page);
  // Earth, in the middle of the row: lit pixels at its centre
  const earth = page.locator('[data-body="earth"] canvas');
  await expect
    .poll(() =>
      earth.evaluate((c: HTMLCanvasElement) => {
        const ctx = c.getContext("2d")!;
        return c.width > 0 && ctx.getImageData(c.width / 2, c.height / 2, 1, 1).data[3] > 0;
      }),
    )
    .toBe(true);
  expect(failed).toEqual([]);
  expect(errors).toEqual([]);

  await expect(page.getByRole("link", { name: "Solar System Scope" })).toHaveAttribute(
    "href",
    "https://www.solarsystemscope.com/textures/",
  );
  await expect(page.getByText("planet maps: Solar System Scope (CC BY 4.0)")).toBeVisible();
  await expect(page.getByRole("link", { name: "CC BY 4.0" })).toHaveAttribute(
    "href",
    "https://creativecommons.org/licenses/by/4.0/",
  );
  await expect(page.getByRole("link", { name: "NASA / JHUAPL / SwRI" })).toBeVisible();
});

/** what the Earth's canvas shows, now */
const earthFrame = (page: Page) =>
  page.locator('[data-body="earth"] canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL());

async function drawn(page: Page) {
  await expect
    .poll(() =>
      page
        .locator('[data-body="earth"] canvas')
        .evaluate(
          (c: HTMLCanvasElement) =>
            c.width > 0 && c.getContext("2d")!.getImageData(c.width / 2, c.height / 2, 1, 1).data[3] > 0,
        ),
    )
    .toBe(true);
}

test("the planet in the middle turns", async ({ page }) => {
  await open(page, { clock: false });
  await enter(page);
  await drawn(page);
  const first = await earthFrame(page);
  await expect.poll(() => earthFrame(page), { timeout: 5000 }).not.toBe(first);
});

test.describe("with motion reduced", () => {
  test.use({ reducedMotion: "reduce" });

  test("it holds still", async ({ page }) => {
    await open(page, { clock: false });
    await enter(page);
    await drawn(page);
    const first = await earthFrame(page);
    await page.waitForTimeout(1500);
    expect(await earthFrame(page)).toBe(first);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("nothing is wider than the screen", async ({ page }) => {
    await open(page);
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth);
    expect(await wide()).toBeLessThanOrEqual(320);
    await enter(page);
    expect(await wide()).toBeLessThanOrEqual(320);
    await page.getByText("العربية").click();
    expect(await wide()).toBeLessThanOrEqual(320);
  });
});

test.describe("on a light device", () => {
  test.use({ colorScheme: "light" });

  test("the ages read dark on paper", async ({ page }) => {
    await open(page);
    await enter(page);
    const colour = await page
      .getByRole("group", { name: "my age on the planet earth" })
      .locator("span")
      .first()
      .evaluate((el) => getComputedStyle(el).color);
    expect(colour).toBe("rgb(7, 7, 8)");
  });
});
