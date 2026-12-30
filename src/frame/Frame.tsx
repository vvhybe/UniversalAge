import type { ReactNode } from "react";
import { monthLabel } from "./time";

/*
 * The frame every app on vvhybe.app wears: its icon and name, how to sponsor it, where its source is, whose
 * it is, and the original it grew from. src/frame/ is copied as is between the apps' repos: it imports
 * nothing of one app's.
 */

/**
 * Where the sponsor button leads: an address of vvhybe's own, which sends people on. Who takes the money can then change
 * in one place, and no app has to.
 */
const SPONSOR = "https://vvhybe.com/sponsor";

export type AppInfo = {
  name: string;
  /** what it does, in a line */
  line: string;
  /** when the original was first built: "YYYY-MM" */
  built: string;
  /** its GitHub repository; the original is its `original` tag */
  repo: string;
  /** where it lives */
  url: string;
  /** its icon, served from public/ */
  icon: string;
};

const LINK = "underline-offset-2 hover:text-fg hover:underline";

export function Frame({ app, children }: { app: AppInfo; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col font-sans text-sm">
      <header className="flex items-center gap-2.5 px-4 py-3 whitespace-nowrap sm:px-6">
        <img src={app.icon} alt="" width={28} height={28} className="size-7 rounded-md" />
        <h1 className="text-base font-semibold">{app.name}</h1>
        <a
          href={SPONSOR}
          target="_blank"
          rel="noopener noreferrer"
          // as low as the icon, so the header stays as it is; what a finger can hit is taller. The smallest phones have
          // no room for the word next to a long name: there it is the heart alone
          className="group relative ml-auto flex h-7 items-center gap-1.5 rounded-full border border-edge pr-3 pl-2.5 transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-2 hover:border-dim max-[360px]:px-1.75"
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="size-3.5 fill-transparent stroke-current stroke-[1.5] transition-colors duration-150 group-hover:fill-current"
          >
            <path
              strokeLinejoin="round"
              d="M8 13.6 2.6 8.3a3.4 3.4 0 0 1 0-4.9 3.5 3.5 0 0 1 4.9 0l.5.5.5-.5a3.5 3.5 0 0 1 4.9 0 3.4 3.4 0 0 1 0 4.9z"
            />
          </svg>
          <span className="max-[360px]:sr-only">sponsor</span>
        </a>
        <a href={app.repo} target="_blank" rel="noopener noreferrer" className={`ml-1.5 text-dim ${LINK}`}>
          source ↗
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-6">{children}</main>

      <footer className="flex flex-wrap justify-center gap-x-1.5 px-4 py-4 text-xs text-dim">
        <a href="https://vvhybe.com" className={LINK}>
          a vvhybe app
        </a>
        <span aria-hidden>·</span>
        <span>
          first built {monthLabel(app.built)} ·{" "}
          <a href={`${app.repo}/tree/original`} target="_blank" rel="noopener noreferrer" className={LINK}>
            the original
          </a>
        </span>
      </footer>
    </div>
  );
}
