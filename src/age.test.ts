import { afterEach, describe, expect, it } from "vitest";
import {
  EARLIEST,
  ageOn,
  ageParts,
  birthdayIn,
  clock,
  countdown,
  formatDay,
  formatDays,
  isBirthday,
  isoDay,
  localMidnight,
  nextBirthday,
  timeLeft,
} from "./age";
import { planets, type PlanetId } from "./planets";

const DAY = 86_400_000;
const planet = (id: PlanetId) => planets.find((p) => p.id === id)!;
/** a local moment: new Date's months count from 0, these from 1 */
const at = (y: number, m: number, d: number, h = 0, min = 0, s = 0) => new Date(y, m - 1, d, h, min, s).getTime();

const zone = process.env.TZ;
afterEach(() => {
  if (zone === undefined) delete process.env.TZ;
  else process.env.TZ = zone;
});

describe("the birthday", () => {
  it("is a whole date, from 1900 to today", () => {
    expect(isBirthday("2000-01-01", "2026-12-02")).toBe(true);
    expect(isBirthday(EARLIEST, "2026-12-02")).toBe(true);
    expect(isBirthday("2026-12-02", "2026-12-02")).toBe(true);
    expect(isBirthday("2026-12-03", "2026-12-02")).toBe(false); // not born yet
    expect(isBirthday("1899-12-31", "2026-12-02")).toBe(false);
    expect(isBirthday("2000-1-1", "2026-12-02")).toBe(false);
    expect(isBirthday("", "2026-12-02")).toBe(false);
    expect(isBirthday("2001-02-29", "2026-12-02")).toBe(false); // no such day
    expect(isBirthday("2000-02-29", "2026-12-02")).toBe(true);
  });

  it("starts at the visitor's own midnight, wherever they are", () => {
    for (const tz of ["Africa/Casablanca", "Pacific/Kiritimati", "America/Los_Angeles"]) {
      process.env.TZ = tz;
      const t = localMidnight("2000-06-15");
      const d = new Date(t);
      expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()], tz).toEqual([
        2000, 5, 15, 0, 0,
      ]);
      expect(isoDay(t), tz).toBe("2000-06-15");
    }
  });

  it("falls on the last day of February when it was the 29th and the year has none", () => {
    expect(birthdayIn("2000-02-29", 2001)).toBe(at(2001, 2, 28));
    expect(birthdayIn("2000-02-29", 2004)).toBe(at(2004, 2, 29));
    expect(birthdayIn("1990-07-04", 2026)).toBe(at(2026, 7, 4));
  });
});

describe("the age on Earth", () => {
  it("is counted by the calendar, so it turns over on the birthday itself", () => {
    expect(ageOn(planet("earth"), "2000-03-10", at(2026, 3, 10))).toBe(26);
    expect(ageOn(planet("earth"), "2000-03-10", at(2026, 3, 10) - 1000)).toBeLessThan(26);
    expect(ageOn(planet("earth"), "2000-03-10", at(2026, 3, 10) - 1000)).toBeGreaterThan(25.99999);
  });

  it("grows through the year in step with the days", () => {
    // 2025-03-10 to 2026-03-10 is 365 days: halfway is 182.5 days in
    const age = ageOn(planet("earth"), "2000-03-10", at(2025, 3, 10) + 182.5 * DAY);
    expect(age).toBeCloseTo(25.5, 2);
  });

  it("is zero on the day of birth, and a leap-day baby turns one on the 28th", () => {
    expect(ageOn(planet("earth"), "2026-12-02", at(2026, 12, 2))).toBe(0);
    expect(ageOn(planet("earth"), "2000-02-29", at(2001, 2, 28))).toBe(1);
  });
});

describe("the age on another planet", () => {
  it("is the days lived over its year", () => {
    const born = "2000-01-01";
    const now = localMidnight(born) + 1000 * DAY;
    expect(ageOn(planet("mars"), born, now)).toBeCloseTo(1000 / 686.98, 9);
    expect(ageOn(planet("mercury"), born, now)).toBeCloseTo(1000 / 87.969, 9);
    expect(ageOn(planet("pluto"), born, now)).toBeCloseTo(1000 / 90560, 12);
  });

  it("gets Venus's year right: 224.7 days, not the 244.7 of 2022", () => {
    expect(planet("venus").rev).toBeCloseTo(224.7, 1);
  });
});

describe("the next birthday", () => {
  it("on Earth is the next calendar birthday, and the age it brings", () => {
    expect(nextBirthday(planet("earth"), "2000-03-10", at(2026, 12, 2, 15))).toEqual({
      at: at(2027, 3, 10),
      turning: 27,
    });
    // on the birthday itself, the next one is a year away
    expect(nextBirthday(planet("earth"), "2000-03-10", at(2026, 3, 10, 9))).toEqual({
      at: at(2027, 3, 10),
      turning: 27,
    });
    expect(nextBirthday(planet("earth"), "2000-02-29", at(2026, 12, 2))).toEqual({ at: at(2027, 2, 28), turning: 27 });
  });

  it("elsewhere is when the next whole year of that planet is lived", () => {
    const born = "2000-01-01";
    const start = localMidnight(born);
    const next = nextBirthday(planet("mars"), born, start + 1000 * DAY);
    expect(next.turning).toBe(2);
    expect(next.at).toBe(start + 2 * 686.98 * DAY);
  });

  it("can be a first birthday centuries away", () => {
    const born = "2000-01-01";
    const next = nextBirthday(planet("pluto"), born, at(2026, 12, 2));
    expect(next.turning).toBe(1);
    expect(new Date(next.at).getFullYear()).toBe(2247);
  });

  it("for someone born today is one of the planet's years away", () => {
    const today = at(2026, 12, 2, 10);
    expect(nextBirthday(planet("mercury"), "2026-12-02", today)).toEqual({
      at: at(2026, 12, 2) + 87.969 * DAY,
      turning: 1,
    });
  });
});

describe("the countdown", () => {
  it("splits the time left into days, hours, minutes and seconds", () => {
    expect(countdown(3 * DAY + 4 * 3_600_000 + 5 * 60_000 + 6_999)).toEqual({
      days: 3,
      hours: 4,
      minutes: 5,
      seconds: 6,
    });
    expect(countdown(-5)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it("writes the hours as a clock and the days in each language", () => {
    // French keeps its figure and its word together with a no-break space: read any space as one
    const days = (n: number, lang: "en" | "fr" | "ar") => formatDays(n, lang).replace(/\s/g, " ");
    expect(clock({ days: 102, hours: 4, minutes: 5, seconds: 6 })).toBe("04:05:06");
    expect(days(102, "en")).toBe("102 days");
    expect(days(1, "en")).toBe("1 day");
    expect(days(102, "fr")).toBe("102 jours");
    expect(days(3, "ar")).toBe("3 أيام");
    // Western digits in every language, as the planets' own figures are written
    expect(days(45123, "ar")).toMatch(/^45,?123 /);
  });

  it("says the time left with its days, and on the last day only the clock", () => {
    const say = (days: number, lang: "en" | "fr" | "ar") =>
      timeLeft({ days, hours: 4, minutes: 5, seconds: 6 }, lang).join(" ").replace(/\s/g, " ");
    expect(say(102, "en")).toBe("in 102 days 04:05:06");
    expect(say(0, "en")).toBe("in 04:05:06");
    expect(say(0, "fr")).toBe("dans 04:05:06");
    expect(say(0, "ar")).toBe("بعد 04:05:06");
    expect(say(1, "fr")).toBe("dans 1 jour 04:05:06");
  });

  it("dates the day in each language, Western digits throughout", () => {
    const day = at(2027, 3, 14);
    expect(formatDay(day, "en")).toBe("14 March 2027");
    expect(formatDay(day, "fr")).toBe("14 mars 2027");
    expect(formatDay(day, "ar")).toBe("14 مارس 2027");
  });
});

describe("an age, written", () => {
  it("splits its whole years from the rest, nine decimals in every language", () => {
    expect(ageParts(15.940034211, "en")).toEqual(["15", ".940034211"]);
    expect(ageParts(15.940034211, "fr")).toEqual(["15", ",940034211"]);
    expect(ageParts(15.940034211, "ar")[0]).toBe("15");
  });
});
