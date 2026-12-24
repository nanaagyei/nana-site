# Day to Night Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the approved day-to-night design on `feat/redesign`, without the mockup's leftovers and faults.

**Architecture:** `components/day/` holds one file per scene. `components/day/sky.tsx` draws the background and works out the hour from `data-hour` markers; `lib/day.ts` shares it with the scenes. Pages set an hour and place their content on top.

**Tech Stack:** Next.js 16.4.6, React 19, Tailwind 4, Motion 13, WebGL2, Vitest. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-24-day-to-night-design.md`

## Global Constraints

- Everything under "Rules" in the spec.
- Read the guide in `node_modules/next/dist/docs/` before using a Next API.
- `next dev` and `next build` may rewrite `next-env.d.ts`; restore it.
- The owner decides when to commit. Steps end with checks, not commits.
- The owner's original photos in `public/images/projects/` are not touched, used or committed.

## Review Focus

1. A thumb swipe up that starts on the sun: the page scrolls. (Task 3)
2. WebGL missing or lost midway: sun, night ground and text still there. (Task 3)
3. A new phone photo added with its location: the tests fail. (Task 2)
4. Storage blocked by the browser: the theme still changes. (Task 3)
5. A slow connection on the Work page: no multi-megabyte originals. (Task 4)

### Task 1: Move the approved mockup across

**Files:** the changed and new files of `nana-site-daynight`, except those Task 5 deletes.

**Interfaces:** Produces `day`, `clamp`, `mix`, `smooth` (`lib/day.ts`), `PHOTOS`, `ROSES`, `SMALL_FLOWERS`, `Photo` (`lib/photos.ts`), `setTheme(next: Theme): void` (`components/theme-toggle.tsx`), `Sky({ sun?: boolean })`, `ProjectPicture({ src, live?, bare? })`.

- [x] Copy the files; nothing the owner has uncommitted here is lost (the mockup already contains those four edits).
- [x] `tsc --noEmit`, `eslint`, `vitest run`: clean.

### Task 2: Tests for the parts with rules

**Files:** Create `lib/day.test.ts`, `lib/photos.test.ts`, `lib/bass-guitar.test.ts`. Modify `lib/day.ts`, `components/day/sky.tsx`.

**Interfaces:** Produces `hourAt(marks: { y: number; hour: number }[], y: number): number` in `lib/day.ts`; the sky uses it.

- [x] Write the tests. `hourAt`: `[]` → 0; before the first marker → its hour; halfway between hours 1 and 2 → 1.5; after the last → its hour; two markers at the same height → finite. Photos: every file exists, has the stated size, has a description of more than 10 letters. Every image in `public/images` that git would publish has no EXIF GPS. Bass: open over the body → 0; `fretAt` is `n` just left of `fretX(b, n)` and `n + 1` just right of it, for frets 1 to 11; never above 16.
- [x] Run: `hourAt` fails as not defined.
- [x] Add `hourAt`, use it in the sky, run again: pass.

### Task 3: Sun and sky under bad conditions

**Files:** Modify `components/day/morning.tsx`, `components/day/sky.tsx`, `components/theme-toggle.tsx`. Create `components/theme-toggle.test.ts`.

- [x] Test: with `localStorage.setItem` throwing, `setTheme("dark")` still adds the class and does not throw. See it fail, then guard the write.
- [x] Sun: drop `touch-none`; a non-passive `touchmove` listener prevents the default only while a pull is under way or the finger moves down with the page at the top.
- [x] Sky: with no WebGL2, or after `webglcontextlost`, remove `data-sky` and show the round element as the sun, behind the name.
- [x] In a phone-sized browser: swipe up from the sun scrolls; swipe down past the horizon changes the theme. With WebGL off: sun visible, night text on a dark ground.

### Task 4: Lighter pictures

**Files:** Modify `components/day/project-picture.tsx`.

- [x] Draw characters from the resized copy (`getImageProps` at 640 wide) in place of the original.
- [x] On `/projects`, no image response is over 600 KB.

### Task 5: Clear out the old homepage

**Files:** Delete `components/landscape/`, `components/reactbits/flowing-menu.tsx`, `lib/hill.ts` and `about`, `connect`, `currently`, `experience`, `hero`, `work`, `work-index`, `writing-preview` in `components/sections/`; their styles in `app/globals.css`; anything then imported by nobody.

- [x] Rename the `data-hill` state to `data-sun`.
- [x] A search for modules imported by nobody finds none; lint, types and tests clean.

### Task 6: Documents and social preview

**Files:** Modify `DESIGN.md`, `PRODUCT.md`, `README.md`, `lib/metadata.ts` if the size changes, `public/images/screen-meta.png`.

- [x] `DESIGN.md` describes the sky, hours, scenes, photos and the rules. `PRODUCT.md` says where the job history is.
- [x] New preview taken from the built homepage.

### Task 7: Check the whole site

- [x] Lint, types, tests, production build.
- [x] Every page at 1280×800 and 390×844, both themes and reduced motion: no sideways scroll, no console errors, screenshots looked at.
- [x] Menu, project sheet, contact note and large photo each close by pressing outside.

**Found while checking, and fixed:** letters stayed thick after a touch; missing pages whose address starts with `/now` were labelled "Now" and logged a React error (`lib/sections.ts`).
