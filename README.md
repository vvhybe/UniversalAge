# universal age

Your age on every planet of the solar system.

**Use it: [universalage.vvhybe.app](https://universalage.vvhybe.app)**

![universal age: the Earth, lit and turning, beside its name](public/og.png)

## What it does

- Give it your birthday and it counts your age on every planet, to the second: on Earth by the calendar, so it
  turns over on your birthday, and anywhere else in that planet's own years (Mars goes round the Sun in 686.98
  Earth days, Pluto in 90,560).
- Your next birthday on each planet: the age it brings, its day, and a countdown to it. On Mercury it's never three
  months away; on Pluto your first may be centuries off.
- The planets in a row, each its real map on a lit sphere, the one in the middle turning: Earth with its clouds,
  Saturn with its rings. Swipe, click, or use the arrow keys, Home and End.
- What each planet is: its distance from the Sun, its size, mass, density and age.
- English, French and Arabic, Arabic right to left. A first visit speaks your browser's language if it's one of the
  three.
- Keeps your birthday and your language in your browser, and nowhere else.
- Holds the planets still when your device asks for less motion. Night by default, paper when your device is in
  light mode. Installs to a home screen.

## What it kept, and what's new

I first built it in October 2022, in React: a video of each planet turning, a swiper to move from one to the next,
and my age on each, in three languages. Its planets have since become real maps drawn on lit spheres, pixel by
pixel (`src/globe.ts`), and that's its signature now, with the row of planets, the age ticking on, and the three
languages.

New since then: your next birthday on each planet and the countdown to it, Earth's age counted by the calendar,
every planet's year from NASA's fact sheets (Venus's was 244.7 days in 2022; it's 224.7), light mode, keyboard
use, a rebuild in Vite, React and TypeScript, and tests. The ages, the birthdays and the countdown are tested on
their own, across time zones and leap days; the browser tests run against a clock set to a known moment.

The 2022 version is still here, untouched, at the [`original`](https://github.com/vvhybe/UniversalAge/tree/original)
tag.

## The maps

The planets are 1024×512 equirectangular `.webp`s in `public/maps/`, from Solar System Scope's 2k textures
(CC BY 4.0), with Saturn's ring strip and Earth's clouds. Pluto is NASA's New Horizons global colour map (public
domain, Wikimedia Commons `Pluto color mapmosaic.jpg`), its unmapped south filled with the mapped ground mirrored,
darker and blurred. The originals aren't kept here; they're a download away.

`src/globe.ts` wraps a map onto a sphere: every pixel of the disc is a point on the planet, its latitude and
longitude pick the map's pixel, and sunlight from the upper left shades it. Turning the planet only slides the
longitudes, so the geometry is worked out once per size and a frame is one pass of look-ups.

## Run it

You need Node 24 and pnpm.

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

Check it:

```sh
pnpm check                # lint, types, formatting
pnpm build && pnpm test   # unit tests, then Playwright against the build
```

The social card is drawn in `assets/og.svg` and rendered with [resvg](https://github.com/linebender/resvg):

```sh
resvg --skip-system-fonts --use-fonts-dir assets/fonts --resources-dir assets assets/og.svg public/og.png
```

## Credits

- Planet maps: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0.
- Pluto, from New Horizons: [NASA / JHUAPL / SwRI](https://www.nasa.gov/image-article/pluto-global-color-map/),
  public domain.
- The planets' years: NASA's [planetary fact sheets](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).
- Arabic is set in Reem Kufi (SIL Open Font License).

## Licence

The code is MIT. The app icon, the vvhybe name and mark, and the planet maps are not covered; the maps keep their
own licences, above, and the fonts are under the SIL Open Font License. The 2022 version at the `original` tag was
published without a licence. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

---

[a vvhybe app](https://vvhybe.com)
