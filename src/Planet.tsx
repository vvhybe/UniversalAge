import { useEffect, useRef, useState } from "react";
import { geometry, paint, textureOf, type Look, type Texture } from "./globe";
import { cx } from "./lib/cx";
import type { PlanetId } from "./planets";

export type Body = PlanetId | "moon";

type Spec = {
  /** the maps, in public/maps */
  map: string;
  clouds?: string;
  rings?: string;
  /** axial tilt, degrees; and how far above the equator it's seen from */
  tilt: number;
  pitch?: number;
  /** the haze at its limb, if it has an atmosphere */
  air?: [number, number, number];
  /** seconds a turn takes on screen: slow enough to watch */
  day: number;
  /** the glow it casts on the page */
  glow: string;
};

// The maps: Solar System Scope (CC BY 4.0), Pluto from NASA's New Horizons (credited in the app).
const SPECS: Record<Body, Spec> = {
  mercury: { map: "mercury", tilt: 2, day: 80, glow: "#a39a94" },
  venus: { map: "venus", tilt: -3, air: [255, 236, 200], day: 110, glow: "#e8b86a" },
  earth: { map: "earth", clouds: "earth-clouds", tilt: 23.4, air: [130, 180, 255], day: 50, glow: "#4a90e2" },
  mars: { map: "mars", tilt: 25.2, air: [255, 190, 160], day: 52, glow: "#e0602a" },
  jupiter: { map: "jupiter", tilt: 3.1, day: 36, glow: "#d9b58a" },
  saturn: { map: "saturn", rings: "saturn-rings", tilt: 26.7, pitch: 24, day: 38, glow: "#e6d3a3" },
  uranus: { map: "uranus", tilt: 97.8, air: [200, 245, 250], day: 60, glow: "#9fe3ea" },
  neptune: { map: "neptune", tilt: 28.3, air: [140, 170, 255], day: 58, glow: "#4f74e8" },
  // seen from the north: New Horizons mapped the hemisphere it flew past, the south was in the dark
  pluto: { map: "pluto", tilt: 0, pitch: 18, day: 90, glow: "#d8c3a8" },
  moon: { map: "moon", tilt: 6.7, day: 110, glow: "#d0d0d0" },
};

// the canvas's side at most, in device pixels: the work grows with its square
const MAX = 400;
// a frame every ~33ms is plenty for something turning this slowly
const FRAME = 33;

// every map is fetched and read once, whichever planet asks first
const maps = new Map<string, Promise<Texture>>();
function texture(name: string) {
  let t = maps.get(name);
  if (!t) {
    t = (async () => {
      const image = new Image();
      image.src = `/maps/${name}.webp`;
      await image.decode();
      return textureOf(image, image.naturalWidth);
    })();
    // a map that didn't come is asked for again next time, not remembered as missing
    t.catch(() => maps.delete(name));
    maps.set(name, t);
  }
  return t;
}

// how far each body has turned, so one that stops turning stays where it was
const turned = new Map<Body, number>();

/**
 * A planet, its real map on a lit sphere (globe.ts), filling a square box. With `spin` it turns,
 * slowly, unless motion is reduced. Saturn wears its rings, the near half in front of the globe. If its
 * maps can't be had (offline, say), it shows as a plain disc of its own colour.
 */
export function Planet({ body, spin = false, className }: { body: Body; spin?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [unlit, setUnlit] = useState(false);
  const spec = SPECS[body];

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const turning = spin && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alive = true;
    let raf = 0;
    let look: Look | null = null;
    let g: ReturnType<typeof geometry> | null = null;
    let frame: ImageData | null = null;

    // fit the canvas to its box (keeping what's drawn when the size hasn't changed)
    const fit = () => {
      const n = Math.min(MAX, Math.round(el.clientWidth * Math.min(2, window.devicePixelRatio || 1)));
      if (!look || !n) return false;
      if (g?.n !== n) {
        if (el.width !== n) el.width = el.height = n;
        g = geometry(n, look);
        frame = ctx.createImageData(n, n);
      }
      return true;
    };
    const draw = (turn: number) => {
      if (!look || !g || !frame) return;
      paint(frame, g, look, turn);
      ctx.putImageData(frame, 0, 0);
    };

    Promise.all([
      texture(spec.map),
      spec.clouds ? texture(spec.clouds) : undefined,
      spec.rings ? texture(spec.rings) : undefined,
    ]).then(
      ([map, clouds, rings]) => {
        if (!alive) return;
        setUnlit(false);
        look = { map, clouds, rings, tilt: spec.tilt, pitch: spec.pitch ?? 0, air: spec.air };
        if (!fit()) return;
        const from = turned.get(body) ?? 0;
        draw(from);
        if (!turning) return;
        const start = performance.now();
        let last = start;
        const tick = (now: number) => {
          if (now - last >= FRAME) {
            last = now;
            const turn = from + (now - start) / 1000 / spec.day;
            turned.set(body, turn % 1);
            draw(turn);
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      () => alive && setUnlit(true),
    );

    const resized = new ResizeObserver(() => {
      if (fit() && !turning) draw(turned.get(body) ?? 0);
    });
    resized.observe(el);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resized.disconnect();
    };
  }, [body, spin, spec]);

  return (
    <span aria-hidden="true" data-body={body} className={cx("relative block aspect-square", className)}>
      {/* the light it gives off, behind the globe (smaller inside Saturn's rings) */}
      <span
        className={cx("absolute rounded-full opacity-60", spec.rings ? "inset-[28%]" : "inset-[2%]")}
        style={{ boxShadow: `0 0 56px -8px ${spec.glow}` }}
      />
      {unlit && (
        <span
          className={cx("absolute rounded-full opacity-80", spec.rings ? "inset-[28%]" : "inset-[2%]")}
          style={{
            background: `radial-gradient(circle at 35% 30%, ${spec.glow}, color-mix(in oklab, ${spec.glow} 30%, black))`,
          }}
        />
      )}
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </span>
  );
}
