"use client";

import { useCallback, useSyncExternalStore, type MouseEvent } from "react";
import { inkFrames } from "@/lib/ink";

type Theme = "light" | "dark";

/** Browser chrome colour. Matches --ground in globals.css. */
const THEME_COLOR: Record<Theme, string> = { light: "#fcfcfb", dark: "#111110" };

const STORAGE_KEY = "theme";
const INK_MS = 1800;

// Light unless the visitor has chosen dark here; the system setting is ignored on purpose.
// The page itself holds the answer (a script in the layout sets it before the first paint), so this also works where storage is blocked.
export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

function subscribe(callback: () => void): () => void {
  // Another tab changed it: follow.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) document.documentElement.classList.toggle("dark", e.newValue === "dark");
    callback();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

/** Changes the theme at once, with no transition. */
export function setTheme(next: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  document.documentElement.classList.toggle("dark", next === "dark");
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerSnapshot);

  const toggle = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const next: Theme = theme === "light" ? "dark" : "light";
      const root = document.documentElement;
      const apply = () => setTheme(next);
      if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        apply();
        return;
      }
      // The new theme bleeds out from the button like a drop of ink.
      const box = e.currentTarget.getBoundingClientRect();
      const frames = inkFrames(box.left + box.width / 2, box.top + box.height / 2, window.innerWidth, window.innerHeight);
      root.dataset.themeWipe = "";
      const transition = document.startViewTransition(apply);
      transition.ready
        .then(() => {
          root.animate(
            { clipPath: frames.map((d) => `path("${d}")`) },
            { duration: INK_MS, fill: "both", pseudoElement: "::view-transition-new(root)" },
          );
        })
        .catch(() => {}); // Skipped before it began: the theme has still changed.
      // The page can't be used while the ink spreads, so any press or key finishes it.
      const finish = () => transition.skipTransition();
      window.addEventListener("pointerdown", finish);
      window.addEventListener("keydown", finish);
      window.addEventListener("wheel", finish, { passive: true });
      void transition.finished.finally(() => {
        window.removeEventListener("pointerdown", finish);
        window.removeEventListener("keydown", finish);
        window.removeEventListener("wheel", finish);
        delete root.dataset.themeWipe;
      });
    },
    [theme],
  );

  return (
    <>
      {/* React lifts this into <head>. Kept here, not in the viewport export, so it follows the toggle. */}
      <meta name="theme-color" content={THEME_COLOR[theme]} />
      <button
        type="button"
        onClick={toggle}
        className="flex size-11 items-center justify-center rounded-full"
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
          <path
            d="M12 3a9 9 0 0 1 0 18z"
            fill="currentColor"
            className="origin-center transition-transform duration-300 ease-out-expo dark:rotate-180"
          />
        </svg>
      </button>
    </>
  );
}
