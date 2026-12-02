/*
 * A planet's map wrapped onto a lit sphere, pixel by pixel. The maps are equirectangular (longitude
 * across, latitude down), so every pixel of the disc is a point on the sphere seen from the front:
 * its latitude and longitude pick the map's pixel, sunlight from the upper left shades it. Turning the
 * planet only slides the longitudes, so the geometry is worked out once per size and a frame is a
 * single pass of look-ups.
 */

export type Texture = { w: number; h: number; data: Uint8ClampedArray };

export type Look = {
  map: Texture;
  /** a cloud layer (grey: how much cloud), turning a little faster than the ground */
  clouds?: Texture;
  /** a ring strip, inner edge to outer, with its alpha */
  rings?: Texture;
  /** the axial tilt, as the disc is turned on the page (degrees) */
  tilt: number;
  /** how far above the equator it's seen from (degrees) */
  pitch: number;
  /** the haze at the limb, if it has an atmosphere: [r, g, b] */
  air?: [number, number, number];
};

// sunlight from the upper left, a little in front
const LIGHT = (() => {
  const [x, y, z] = [-0.55, -0.42, 0.72];
  const n = Math.hypot(x, y, z);
  return [x / n, y / n, z / n];
})();
// the rings, in planet radii: the inner edge of the C ring to the outer edge of the A ring
const RING_IN = 1.24;
const RING_OUT = 2.27;
// how open the rings are to us (degrees): enough to see them as a band, not a line
const RING_OPEN = 24;

/** A map's pixels, read once, at a width that suits the sphere it will wrap. */
export function textureOf(image: HTMLImageElement, w: number): Texture {
  const h = Math.round((w * image.naturalHeight) / image.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, w, h);
  return { w, h, data: ctx.getImageData(0, 0, w, h).data };
}

/** Where each pixel of a sphere of side `n` lands on the map, and how lit it is. */
type Geometry = {
  n: number;
  /** the globe's radius, in pixels: smaller when there are rings to fit */
  r: number;
  lon: Float32Array; // 0..1 across the map, before turning
  lat: Float32Array; // 0..1 down the map
  shade: Float32Array; // 0 (night) .. 1
  rim: Float32Array; // 0 .. 1, towards the limb
  cover: Float32Array; // the globe's own coverage, antialiased at the edge
  ring: Float32Array; // where the ring plane is, 0..1 inner to outer, or -1
  front: Uint8Array; // 1 where the rings pass in front of the globe
};

export function geometry(n: number, look: Omit<Look, "map" | "clouds">): Geometry {
  const r = look.rings ? n / 2 / (RING_OUT + 0.05) : n / 2 - 1;
  const size = n * n;
  const g: Geometry = {
    n,
    r,
    lon: new Float32Array(size),
    lat: new Float32Array(size),
    shade: new Float32Array(size),
    rim: new Float32Array(size),
    cover: new Float32Array(size),
    ring: new Float32Array(size).fill(-1),
    front: new Uint8Array(size),
  };
  const roll = (look.tilt * Math.PI) / 180;
  const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
  const pitch = (look.pitch * Math.PI) / 180;
  const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
  const open = Math.sin((RING_OPEN * Math.PI) / 180);

  for (let py = 0; py < n; py++) {
    for (let px = 0; px < n; px++) {
      const i = py * n + px;
      // the pixel, in globe radii from the centre, turned with the planet's axis
      const sx = (px + 0.5 - n / 2) / r;
      const sy = (py + 0.5 - n / 2) / r;
      const x = sx * cr + sy * sr;
      const y = -sx * sr + sy * cr;
      const d = Math.hypot(x, y);

      if (look.rings) {
        // the ring plane, seen from above: an ellipse; its near half is the lower one
        const ry = y / open;
        const rr = Math.hypot(x, ry);
        if (rr >= RING_IN && rr <= RING_OUT) {
          g.ring[i] = (rr - RING_IN) / (RING_OUT - RING_IN);
          g.front[i] = y > 0 ? 1 : 0;
        }
      }

      g.cover[i] = Math.min(1, Math.max(0, (1 - d) * r + 0.5));
      if (d >= 1 + 1 / r) continue;
      const z = Math.sqrt(Math.max(0, 1 - d * d));
      // the page's y runs down, the planet's north is up; seen from `pitch` above the equator, the
      // middle of the disc is that far north
      const up = -y * cp + z * sp;
      const near = y * sp + z * cp;
      g.lat[i] = Math.acos(Math.max(-1, Math.min(1, up))) / Math.PI; // 0 at the north pole, the map's top row
      g.lon[i] = Math.atan2(x, near) / (2 * Math.PI) + 0.5;
      // the light falls on the sphere as drawn on the page
      const lit = Math.max(0, sx * LIGHT[0] + sy * LIGHT[1] + z * LIGHT[2]);
      g.shade[i] = 0.035 + 0.965 * Math.pow(lit, 0.85) * (0.82 + 0.18 * z);
      g.rim[i] = Math.pow(1 - z, 2.4);
    }
  }
  return g;
}

/** Paint one frame: the planet turned `turn` of the way round (0..1), into `out`. */
export function paint(out: ImageData, g: Geometry, look: Look, turn: number) {
  const { map, clouds, rings, air } = look;
  const o = out.data;
  const cloudTurn = turn * 1.15;
  for (let i = 0; i < g.n * g.n; i++) {
    let red = 0;
    let green = 0;
    let blue = 0;
    let alpha = 0;
    const cover = g.cover[i];

    if (cover > 0) {
      const lon = g.lon[i] + turn;
      const u = Math.floor((lon - Math.floor(lon)) * map.w) % map.w;
      const v = Math.min(map.h - 1, Math.floor(g.lat[i] * map.h));
      const m = (v * map.w + u) * 4;
      red = map.data[m];
      green = map.data[m + 1];
      blue = map.data[m + 2];
      if (clouds) {
        const cl = g.lon[i] + cloudTurn;
        const cu = Math.floor((cl - Math.floor(cl)) * clouds.w) % clouds.w;
        const cv = Math.min(clouds.h - 1, Math.floor(g.lat[i] * clouds.h));
        const c = clouds.data[(cv * clouds.w + cu) * 4] / 255;
        red += (255 - red) * c;
        green += (255 - green) * c;
        blue += (255 - blue) * c;
      }
      const s = g.shade[i];
      red *= s;
      green *= s;
      blue *= s;
      if (air) {
        // the atmosphere glows at the limb, on the lit side most
        const k = g.rim[i] * (0.25 + 0.75 * Math.min(1, s * 2.2)) * 0.9;
        red += (air[0] - red) * k;
        green += (air[1] - green) * k;
        blue += (air[2] - blue) * k;
      }
      alpha = cover;
    }

    const ring = g.ring[i];
    if (rings && ring >= 0) {
      // the rings and the globe, one over the other (straight alpha: colour, then how much of it)
      const k = Math.min(rings.w - 1, Math.floor(ring * rings.w)) * 4;
      const a = (rings.data[k + 3] / 255) * 0.95;
      const lit = 0.9;
      const [tr, tg, tb] = [rings.data[k] * lit, rings.data[k + 1] * lit, rings.data[k + 2] * lit];
      const [top, under] = g.front[i] ? [a, alpha] : [alpha, a];
      const out = top + under * (1 - top);
      if (out > 0) {
        const [fr, fg, fb] = g.front[i] ? [tr, tg, tb] : [red, green, blue];
        const [br, bg, bb] = g.front[i] ? [red, green, blue] : [tr, tg, tb];
        red = (fr * top + br * under * (1 - top)) / out;
        green = (fg * top + bg * under * (1 - top)) / out;
        blue = (fb * top + bb * under * (1 - top)) / out;
      }
      alpha = out;
    }

    const p = i * 4;
    o[p] = red;
    o[p + 1] = green;
    o[p + 2] = blue;
    o[p + 3] = alpha * 255;
  }
}
