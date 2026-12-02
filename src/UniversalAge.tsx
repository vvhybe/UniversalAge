import { useEffect, useId, useRef, useState } from "react";
import {
  EARLIEST,
  ageOn,
  ageParts,
  clock,
  countdown,
  formatDay,
  isBirthday,
  isoDay,
  nextBirthday,
  timeLeft,
} from "./age";
import { KEYS, firstLang, keep, keptBirthday, keptLang, recall } from "./kept";
import { cx } from "./lib/cx";
import { Orbit } from "./Orbit";
import { Planet } from "./Planet";
import { facts, languages, mapCredits, planets, title, words, type Lang, type Planet as PlanetData } from "./planets";

const EARTH = planets.findIndex((p) => p.id === "earth");

/** The time, kept current to the second. */
function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/** A figure as the data writes it, "3.285 × 10^23 kg", with its power raised. */
const figure = (value: string) => value.split(/\^(\d+)/).map((part, i) => (i % 2 ? <sup key={i}>{part}</sup> : part));

/** The three languages, each named in itself. */
function Languages({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  const group = useId();
  return (
    <fieldset className="flex gap-1 text-xs">
      <legend className="sr-only" lang={lang}>
        {words[lang].language}
      </legend>
      {languages.map((l) => (
        <label
          key={l.id}
          lang={l.id}
          className={cx(
            "cursor-pointer rounded-full px-2.5 py-0.5 has-checked:bg-fg has-checked:text-bg",
            "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-fg",
            l.dir === "rtl" && "font-kufi",
            l.id !== lang && "hover:bg-fg/10",
          )}
        >
          <input
            type="radio"
            name={group}
            value={l.id}
            checked={l.id === lang}
            onChange={() => onLang(l.id)}
            className="sr-only"
          />
          {l.name}
        </label>
      ))}
    </fieldset>
  );
}

/** The first visit: what the app does, and the birthday it needs. The moon keeps watch, as it did. */
function Welcome({ lang, today, onBirthday }: { lang: Lang; today: string; onBirthday: (day: string) => void }) {
  const w = words[lang];
  return (
    <form
      action={(data) => {
        const day = String(data.get("birthday") ?? "");
        if (isBirthday(day, today)) onBirthday(day);
      }}
      className="mx-auto grid max-w-xs justify-items-center gap-5 py-8 text-center"
    >
      <span className="relative mt-3 block size-24">
        <span aria-hidden="true" className="absolute -inset-3 rounded-full border-t border-fg/60" />
        <Planet body="moon" spin />
      </span>
      <h2 className="grid gap-1">
        <span className="text-sm text-dim">{w.welcome}</span>
        <span lang="en" className="text-lg font-semibold">
          {title}
        </span>
      </h2>
      <p className="text-sm text-dim">{w.lead}</p>
      <label className="grid w-full gap-1 text-start">
        <span className="text-xs text-dim">{w.birthday}</span>
        <input
          type="date"
          name="birthday"
          required
          min={EARLIEST}
          max={today}
          dir="ltr"
          className="h-10 rounded-md border border-fg bg-transparent px-3 tabular-nums"
        />
      </label>
      <button type="submit" className="rounded-full bg-fg px-6 py-1.5 font-semibold text-bg hover:opacity-85">
        {w.confirm}
      </button>
    </form>
  );
}

/** My age on one planet, counted to the second: whole years large, the rest ticking on after them. */
function Age({ planet, birthday, lang }: { planet: PlanetData; birthday: string; lang: Lang }) {
  const now = useNow();
  const label = useId();
  const [whole, rest] = ageParts(ageOn(planet, birthday, now), lang);
  return (
    <div role="group" aria-labelledby={label} className="grid justify-items-center text-center">
      <p id={label} className="text-sm text-dim">
        {words[lang].myAge(planet.text[lang].name)}
      </p>
      <p dir="ltr" className="leading-tight tabular-nums">
        <span className="text-3xl font-semibold">{whole}</span>
        <span className="text-xl text-dim">{rest}</span>
      </p>
    </div>
  );
}

/** The next birthday on the planet: the age it brings, its day, and the time left, ticking down. */
function Next({ planet, birthday, lang }: { planet: PlanetData; birthday: string; lang: Lang }) {
  const now = useNow();
  const label = useId();
  const w = words[lang];
  const next = nextBirthday(planet, birthday, now);
  const left = countdown(next.at - now);
  return (
    <div
      role="group"
      aria-labelledby={label}
      className="mx-auto grid w-full max-w-sm justify-items-center gap-0.5 rounded-xl border border-edge px-4 py-3 text-center"
    >
      <p id={label} className="text-xs text-dim">
        {w.nextBirthday}
      </p>
      <p className="text-sm font-medium">{w.turning(next.turning, formatDay(next.at, lang))}</p>
      <p className="text-sm text-dim tabular-nums">
        {/* "in 29 days" then the clock; on the last day, "in" and the clock alone */}
        {timeLeft(left, lang).slice(0, -1).join(" ")}{" "}
        <span dir="ltr" data-clock>
          {clock(left)}
        </span>
      </p>
    </div>
  );
}

type AgesProps = {
  lang: Lang;
  birthday: string;
  today: string;
  onBirthday: (day: string) => void;
  /** take the focus to the planet's name: the birthday has just been given, and the form it was typed in is gone */
  focus: boolean;
};

/** The planets, one at a time: its name, my age there, the row to move along, the next birthday, and what it is. */
function Ages({ lang, birthday, today, onBirthday, focus }: AgesProps) {
  const [at, setAt] = useState(EARTH);
  const name = useRef<HTMLHeadingElement>(null);
  // once, as the ages first show: later changes of planet leave the focus where it is
  const focusFirst = useRef(focus);
  useEffect(() => {
    if (focusFirst.current) name.current?.focus();
  }, []);
  const planet = planets[at];
  const text = planet.text[lang];
  const w = words[lang];
  return (
    // one column, as wide as the page: the planet row scrolls inside it rather than widening it
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2
          ref={name}
          tabIndex={-1}
          aria-live="polite"
          className="text-2xl leading-none font-light capitalize focus:outline-none"
        >
          {text.name}
        </h2>
        <label className="grid justify-items-end gap-0.5">
          <span className="text-xs text-dim">{w.birthday}</span>
          {/* left to itself while being typed in: only a whole date replaces the one kept */}
          <input
            type="date"
            defaultValue={birthday}
            min={EARLIEST}
            max={today}
            dir="ltr"
            onChange={(e) => {
              if (isBirthday(e.target.value, today)) onBirthday(e.target.value);
            }}
            className="rounded-md bg-transparent px-1 text-lg tabular-nums hover:bg-fg/5"
          />
        </label>
      </div>

      <Age planet={planet} birthday={birthday} lang={lang} />

      <Orbit lang={lang} words={w} at={at} onAt={setAt} />

      <Next planet={planet} birthday={birthday} lang={lang} />

      {/* what the planet is, and its figures under it: room for the French ones, which run long */}
      <div className="mt-3 grid gap-y-6">
        <p className={cx("text-sm text-dim", lang === "ar" ? "leading-loose" : "leading-relaxed")}>{text.overview}</p>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-4 text-center sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f} className="flex flex-col-reverse">
              <dt className="text-xs text-dim">{w[f]}</dt>
              <dd className="text-sm font-medium">{figure(text[f])}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/** The language and birthday kept from last time, or the browser's language on a first visit. */
function recallLang(): Lang {
  return keptLang(recall(KEYS.lang)) ?? firstLang(navigator.languages ?? [navigator.language]);
}

/**
 * universal age: your age on every planet of the solar system, from their years in Earth days, with
 * what each planet is and when your next birthday there comes. In English, French or Arabic (right to
 * left). The birthday and the language are remembered in this browser, nowhere else.
 */
export function UniversalAge() {
  const [today] = useState(() => isoDay(Date.now()));
  const [lang, setLang] = useState<Lang>(recallLang);
  const [birthday, setBirthday] = useState(() => keptBirthday(recall(KEYS.birthday), today));
  // given on this visit, through the welcome (not brought back from the last one)
  const [given, setGiven] = useState(false);
  const { dir } = languages.find((l) => l.id === lang)!;

  const choose = (next: Lang) => {
    setLang(next);
    keep(KEYS.lang, next);
  };
  const remember = (day: string) => {
    setBirthday(day);
    keep(KEYS.birthday, day);
  };

  return (
    <div className="flex w-full max-w-2xl flex-1 flex-col font-ui">
      <div className="flex justify-end pb-3">
        <Languages lang={lang} onLang={choose} />
      </div>
      <div
        lang={lang}
        dir={dir}
        // the welcome waits in the middle of the page; the ages start at its top
        className={cx("min-w-0 flex-1", !birthday && "grid content-center", dir === "rtl" && "font-kufi")}
      >
        {birthday ? (
          <Ages lang={lang} birthday={birthday} today={today} onBirthday={remember} focus={given} />
        ) : (
          <Welcome
            lang={lang}
            today={today}
            onBirthday={(day) => {
              setGiven(true);
              remember(day);
            }}
          />
        )}
      </div>
      <p className="mt-10 text-center text-xs text-dim">
        {mapCredits.map((c, i) => (
          <span key={c.who}>
            {i > 0 && " · "}
            {c.what}:{" "}
            <a
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 hover:text-fg hover:underline"
            >
              {c.who}
            </a>{" "}
            (
            {c.licenceHref ? (
              <a
                href={c.licenceHref}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:text-fg hover:underline"
              >
                {c.licence}
              </a>
            ) : (
              c.licence
            )}
            )
          </span>
        ))}
      </p>
    </div>
  );
}
