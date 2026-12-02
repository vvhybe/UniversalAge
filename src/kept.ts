import { isBirthday } from "./age";
import { languages, type Lang } from "./planets";

/*
 * What the browser keeps between visits: the birthday and the language, each under its own key, nowhere
 * else. What comes back is checked: a value from an older version, or one edited by hand, starts fresh.
 */

export const KEYS = { birthday: "universalage:birthday", lang: "universalage:lang" };

const isLang = (value: string): value is Lang => languages.some((l) => l.id === value);

/** The kept birthday, if it's still a birthday; "" otherwise. */
export const keptBirthday = (raw: string | null, today: string) => (raw && isBirthday(raw, today) ? raw : "");

/** The kept language, if it's one of the three. */
export const keptLang = (raw: string | null): Lang | null => (raw && isLang(raw) ? raw : null);

/** On a first visit, the first of the browser's languages the app speaks; English if none. */
export function firstLang(preferred: readonly string[]): Lang {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    if (isLang(base)) return base;
  }
  return "en";
}

/** A value from storage; blocked storage (a private window, a setting) reads as nothing kept. */
export function recall(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Keep a value; blocked storage just won't remember it. */
export function keep(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // the app works on; it just won't remember
  }
}
