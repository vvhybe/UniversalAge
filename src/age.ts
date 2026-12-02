import { languages, words, type Lang, type Planet } from "./planets";

/*
 * Ages on the planets, and the next birthday on each. A birthday is a day ("2000-03-10") and starts at the
 * visitor's own midnight, wherever they are. On Earth an age is counted by the calendar, so it turns over
 * on the birthday itself; anywhere else it's the days lived over the planet's year.
 */

const DAY = 86_400_000;

/** The earliest birthday the app takes. */
export const EARLIEST = "1900-01-01";

const pad = (n: number) => String(n).padStart(2, "0");

/** A moment's local day, as a date input writes it: "2026-10-05". */
export const isoDay = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const parts = (day: string) => day.split("-").map(Number) as [number, number, number];

/** The local midnight a day starts at. */
export const localMidnight = (day: string) => {
  const [y, m, d] = parts(day);
  const t = new Date(y, m - 1, d);
  // years before 100 aren't taken, so setFullYear's quirk never matters here
  return t.getTime();
};

/** Whether `value` is a whole date that exists, no earlier than EARLIEST and no later than `today`. */
export const isBirthday = (value: string, today: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= EARLIEST && value <= today && isoDay(localMidnight(value)) === value;

/** The birthday as it falls in `year`: the 29th of February is the 28th in a year that hasn't one. */
export function birthdayIn(birthday: string, year: number) {
  const [, m, d] = parts(birthday);
  const last = new Date(year, m, 0).getDate();
  return new Date(year, m - 1, Math.min(d, last)).getTime();
}

/** Whole calendar years lived by `now`. */
function yearsLived(birthday: string, now: number) {
  const born = parts(birthday)[0];
  const k = new Date(now).getFullYear() - born;
  return birthdayIn(birthday, born + k) > now ? k - 1 : k;
}

/** An age in a planet's years: on Earth by the calendar, elsewhere the days lived over the planet's year. */
export function ageOn(planet: Pick<Planet, "id" | "rev">, birthday: string, now: number) {
  if (planet.id !== "earth") return (now - localMidnight(birthday)) / DAY / planet.rev;
  const born = parts(birthday)[0];
  const k = Math.max(0, yearsLived(birthday, now));
  const from = birthdayIn(birthday, born + k);
  const to = birthdayIn(birthday, born + k + 1);
  return k + Math.max(0, now - from) / (to - from);
}

/** The next birthday on a planet: the moment it comes, and the age it brings. */
export function nextBirthday(planet: Pick<Planet, "id" | "rev">, birthday: string, now: number) {
  if (planet.id === "earth") {
    const turning = Math.max(0, yearsLived(birthday, now)) + 1;
    return { at: birthdayIn(birthday, parts(birthday)[0] + turning), turning };
  }
  const start = localMidnight(birthday);
  const turning = Math.floor((now - start) / DAY / planet.rev) + 1;
  return { at: start + turning * planet.rev * DAY, turning };
}

export type Countdown = { days: number; hours: number; minutes: number; seconds: number };

/** The time left, in days, hours, minutes and seconds. */
export function countdown(ms: number): Countdown {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86_400),
    hours: Math.floor(s / 3600) % 24,
    minutes: Math.floor(s / 60) % 60,
    seconds: s % 60,
  };
}

/** The hours, minutes and seconds of a countdown, as a clock: "04:05:06". */
export const clock = (c: Countdown) => `${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`;

/**
 * The time left, as the card says it, in parts: "in", "29 days", "14:00:00". On the last day there are no
 * days to count, so it's just "in" and the clock.
 */
export const timeLeft = (c: Countdown, lang: Lang) => [
  words[lang].until,
  ...(c.days ? [formatDays(c.days, lang)] : []),
  clock(c),
];

// Western digits in every language, as the planets' own figures are written
const locale = (lang: Lang) => `${lang === "en" ? "en-GB" : lang}-u-nu-latn`;

type DurationFormat = { format(duration: { days: number }): string };
type DurationFormatConstructor = new (locale: string, options: { style: "long" }) => DurationFormat;

const DAYS = Object.fromEntries(
  languages.map(({ id }) => {
    const Duration = (Intl as unknown as { DurationFormat?: DurationFormatConstructor }).DurationFormat;
    // every browser the app aims at has Intl.DurationFormat; an older one gets the figure and "d"
    const format = Duration
      ? (n: number) => new Duration(locale(id), { style: "long" }).format({ days: n })
      : (n: number) => `${n} d`;
    return [id, format];
  }),
) as Record<Lang, (n: number) => string>;

/** A number of days, the language's way: "102 days", "102 jours", "102 يوم". */
export const formatDays = (n: number, lang: Lang) => DAYS[lang](n);

const DATES = Object.fromEntries(
  languages.map(({ id }) => [
    id,
    new Intl.DateTimeFormat(locale(id), { day: "numeric", month: "long", year: "numeric" }),
  ]),
) as Record<Lang, Intl.DateTimeFormat>;

/** A day, written out: "14 March 2027", "14 mars 2027", "14 مارس 2027". */
export const formatDay = (t: number, lang: Lang) => DATES[lang].format(t);

// nine decimals, enough to watch an age grow by the second
const AGES = Object.fromEntries(
  languages.map(({ id }) => [
    id,
    new Intl.NumberFormat(locale(id), { minimumFractionDigits: 9, maximumFractionDigits: 9, useGrouping: false }),
  ]),
) as Record<Lang, Intl.NumberFormat>;

/** An age written the language's way, split into its whole years and the rest: ["15", ".940034211"]. */
export function ageParts(age: number, lang: Lang): [string, string] {
  const p = AGES[lang].formatToParts(age);
  const whole = p.filter((x) => x.type === "integer").map((x) => x.value);
  const rest = p.filter((x) => x.type === "decimal" || x.type === "fraction").map((x) => x.value);
  return [whole.join(""), rest.join("")];
}
