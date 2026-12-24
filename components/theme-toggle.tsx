"use client";

import { useCallback, useEffect, useSyncExternalStore, type MouseEvent } from "react";
import { inkFrames } from "@/lib/ink";

type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const INK_MS = 1800;

function getSnapshot(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    mq.removeEventListener("change", callback);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggle = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const next: Theme = theme === "light" ? "dark" : "light";
      const root = document.documentElement;
      const apply = () => {
        localStorage.setItem(STORAGE_KEY, next);
        root.classList.toggle("dark", next === "dark");
        window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
      };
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
  );
}
