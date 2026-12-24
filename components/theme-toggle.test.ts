import { afterEach, expect, it, vi } from "vitest";
import { getTheme, setTheme } from "./theme-toggle";

afterEach(() => vi.unstubAllGlobals());

it("changes the theme when the browser blocks storage", () => {
  const blocked = () => { throw new DOMException("denied", "SecurityError"); };
  let dark = false;
  vi.stubGlobal("localStorage", { setItem: blocked, getItem: blocked });
  vi.stubGlobal("StorageEvent", class extends Event {});
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("document", { documentElement: { classList: { toggle: (_: string, on: boolean) => { dark = on; }, contains: () => dark } } });
  setTheme("dark");
  expect(dark).toBe(true);
  expect(getTheme()).toBe("dark");
  setTheme("light");
  expect(getTheme()).toBe("light");
});
