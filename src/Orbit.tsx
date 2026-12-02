import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { cx } from "./lib/cx";
import { Planet } from "./Planet";
import { planets, type Lang, type Words } from "./planets";

const ARROW =
  "absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full border border-edge bg-bg/70 backdrop-blur-sm hover:border-fg hover:bg-fg hover:text-bg";

type Props = {
  lang: Lang;
  words: Words;
  /** the planet in the middle */
  at: number;
  onAt: (at: number) => void;
};

/** Scroll the row so its `k`th planet sits in the middle. */
function centre(row: HTMLElement, k: number, behavior: ScrollBehavior) {
  const el = row.children[k];
  if (!el) return;
  const r = row.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  row.scrollBy({ left: b.left + b.width / 2 - (r.left + r.width / 2), behavior });
}

/**
 * The planets in a row, in their order from the Sun, the current one large in the middle and its
 * neighbours small either side. A swipe or a scroll snaps to a planet; the arrows, ←/→, Home and
 * End move along, wrapping round at the ends. The row reads left to right in every language: it's
 * the solar system's order, not the text's.
 */
export function Orbit({ lang, words, at, onAt }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const n = planets.length;
  const first = useRef(at);
  // the planet a glide we started is heading for: until it arrives, the scroll doesn't choose
  // (its first moments still have the old planet nearest the middle, and would flick back to it)
  const aim = useRef<number | null>(null);

  /**
   * Bring planet `k` to the middle, wrapping round at the ends. A step to a neighbour glides (unless
   * motion is reduced: the CSS decides); a longer way round, the wrap from Pluto to Mercury, jumps.
   */
  const go = (k: number) => {
    const i = (k + n) % n;
    if (i === at) return;
    aim.current = i;
    if (track.current) centre(track.current, i, Math.abs(i - at) > 1 ? "instant" : "auto");
    onAt(i);
  };

  // open on the planet already chosen (Earth, at first), without a glide; from then on the
  // scroll position decides
  useLayoutEffect(() => {
    if (track.current) centre(track.current, first.current, "instant");
  }, []);

  // the current planet is the one nearest the middle, once any glide of ours has arrived
  const onScroll = () => {
    const root = track.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const middle = r.left + r.width / 2;
    let best = 0;
    let gap = Infinity;
    [...root.children].forEach((el, k) => {
      const b = el.getBoundingClientRect();
      const d = Math.abs(b.left + b.width / 2 - middle);
      if (d < gap) [best, gap] = [k, d];
    });
    if (aim.current !== null) {
      if (best === aim.current) aim.current = null;
      return;
    }
    if (best !== at) onAt(best);
  };
  // a swipe, a wheel or a drag of the visitor's own takes over from a glide of ours
  const takeOver = () => (aim.current = null);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={words.planets}
      tabIndex={0}
      dir="ltr"
      className="relative -mx-4 rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fg"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(at + 1);
        else if (e.key === "ArrowLeft") go(at - 1);
        else if (e.key === "Home") go(0);
        else if (e.key === "End") go(n - 1);
        else return;
        e.preventDefault();
      }}
    >
      <ul
        ref={track}
        onScroll={onScroll}
        onWheel={takeOver}
        onTouchStart={takeOver}
        onPointerDown={takeOver}
        className={cx(
          "scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain py-6 motion-safe:scroll-smooth",
          "px-[calc(50%-var(--slide)/2)] [--slide:10.5rem] sm:[--slide:13.5rem]",
        )}
      >
        {planets.map((p, k) => (
          <li key={p.id} className="w-(--slide) flex-none snap-center">
            <button
              tabIndex={-1}
              aria-label={p.text[lang].name}
              aria-current={k === at || undefined}
              onClick={() => go(k)}
              className="block w-full p-[6%]"
            >
              <Planet
                body={p.id}
                spin={k === at}
                className={cx(
                  "motion-safe:transition-[scale,opacity] motion-safe:duration-500",
                  k === at ? "scale-100" : "scale-50 opacity-60 hover:opacity-90",
                )}
              />
            </button>
          </li>
        ))}
      </ul>
      <button className={cx(ARROW, "left-3")} onClick={() => go(at - 1)} aria-label={words.previous} lang={lang}>
        <ChevronLeft className="size-4" />
      </button>
      <button className={cx(ARROW, "right-3")} onClick={() => go(at + 1)} aria-label={words.next} lang={lang}>
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
