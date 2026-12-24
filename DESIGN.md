# Design

## Idea

Paper, ink and one loud thing. The page is near-white (or near-black) and quiet; a contour map drawn in ink moves behind the name, and one orange hill on it follows the visitor. It needs no explaining.

References: the personal sites of design engineers, mainly Rauno Freiberg (one saturated shape on a neutral page), Rasmus Andersson (one orange dot), Benji Taylor and Paco Coursey (light type, ruled rows). Taken: neutral ground, restraint, one gesture. Not taken: their layouts or typefaces.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `ground` | `#fcfcfb` | `#111110` | The page |
| `sunk` | `#f3f3f1` | `#1b1b19` | Panels, quiet buttons, code |
| `line` | `#dcdcd8` | `#33332f` | Rules |
| `ink`, `ink-soft`, `ink-faded` | `#161615`, `#454542`, `#686863` | `#eeeeeb`, `#c3c3be`, `#97978f` | Text, in order of importance |
| `signal` | `#ff5a1f` | `#ff6a33` | The only hue: the hill, the chosen option, link hover, sending |
| `iris` | `#4a50b0` | `#aab3f7` | Second colour in charts only |

- `accent` equals ink. Links are ink with an underline, never coloured text.
- Signal is never used for text on the ground; it does not have the contrast. Text on it is `on-signal`.
- No coloured sections. Colour comes from the hill, the screenshots and the book spines.
- Hex copies live in `lib/pdf/theme.ts`, the social image and `public/favicon.svg`; keep them in step.

## Type

Mona Sans for everything, using its width axis. JetBrains Mono for code only. No italics: emphasis is weight.

- Headings: width 90%, weight 300 when large and 400 to 500 when small, tracking -0.025em to -0.045em.
- The name: up to 10.25rem on one line, weight 300. Letters near the pointer thicken.
- Body: normal width, weight 400, 1.0625rem. Running text stops near 72 characters a line; figures, tables and code may be wider.
- Text of two sizes in one row shares a baseline.
- No small labels above headings, and no section numbers.

## Shape and layout

- Content is 1240px wide with 1rem gutters on phones and 1.5rem above.
- Buttons (`.btn`) are ink blocks with a 6px corner. On hover, contour lines spread from the lower right.
- Options (`.choice`) are plain words with a signal underscore. No pills.
- Panels and pictures use the same 6px corner. Lists are ruled rows, not cards.
- Every write-up with three or more sections has a contents list beside it (`ArticleNav`), which becomes a bar on small screens. Headings get their ids in `lib/markdown.ts`.
- Projects without a screenshot are listed as rows. Never make a placeholder picture.

## Motion

Sections do not fade in on scroll. Everything below has a still version for reduced motion.

- Map (`LivingTerrain`): drifts, ripples where pressed; the hill follows the pointer. Reads its colours from the tokens. Stops off screen.
- About: a signal band flows between the rows.
- Contact: "Write to me" grows into a note written as a letter, with blanks to fill in.
- Veridex demo: passages reorder by real TF-IDF scores.
- 404: a lens uncovers the map around the pointer; home is flagged on it.
- Page changes: the new page rises over the old one, and a project's picture carries over (`ViewTransition`, class `morph`).
- Theme change: a drop of ink lands on the toggle and bleeds across the page (`lib/ink.ts`, 1.8s). Any press, key or scroll finishes it.
- The search palette opens instantly, because it is used from the keyboard. Interface transitions stay at or under 300ms; the note and page changes may take 400ms.
- Hover effects sit behind `(hover: hover)`, so a tap never triggers them.
- Shared springs and curves are in `lib/ease.ts`.
- Use `useReducedMotion` from `lib/hooks/use-reduced-motion.ts`, not Motion's own; it hydrates cleanly.

## Components

`components/motion/` holds beUI source, adjusted only for this project's compiler settings and the hook above. `components/reactbits/` holds React Bits source with its remote font and icon package removed. Its licence allows use in a site but not resale of the components. Prefer composing these over writing new widgets.

## Pictures

| File | Origin |
|---|---|
| `public/images/projects/*` | Screenshots of the projects; `*-cover.webp` are crops of the PNGs beside them |
| `public/noetherkin-images/noetherkin-hero.png` | Illustration supplied by the site owner, not a screenshot |
| `public/images/books/covers/*` | Published book covers, resized |
| `public/images/screen-meta.png` | Capture of this site's own hero |
| Favicons | Rendered from `public/favicon.svg` |
