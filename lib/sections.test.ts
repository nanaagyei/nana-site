import { expect, it } from "vitest";
import { sectionOf } from "./sections";

it.each([
  ["/", undefined],
  ["/projects", "Work"],
  ["/projects/stormlog", "Work"],
  ["/writing/what-is-stormlog", "Writing"],
  ["/now", "Now"],
  // Missing pages: the server renders these without knowing the address, so a label here would not match.
  ["/nowhere", undefined],
  ["/now/x", undefined],
])("%s is in %s", (path, label) => expect(sectionOf(path)?.label).toBe(label));
