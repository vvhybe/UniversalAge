import type { ReactNode } from "react";
import { monthLabel } from "./time";

/*
 * The frame every app on vvhybe.app wears: its icon and name, where its source is, whose it is, and the
 * original it grew from. src/frame/ is copied as is between the apps' repos: it imports nothing of one app's.
 */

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
      <header className="flex items-center gap-2.5 px-4 py-3 sm:px-6">
        <img src={app.icon} alt="" width={28} height={28} className="size-7 rounded-md" />
        <h1 className="text-base font-semibold">{app.name}</h1>
        <a href={app.repo} target="_blank" rel="noopener noreferrer" className={`ml-auto text-dim ${LINK}`}>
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
