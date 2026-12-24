# Design

## Idea

The homepage is one day of Nana's life, because that is how they describe themselves: testing software by day, building tools by night. Scrolling is time passing. One sky, drawn in type characters, runs behind everything and its hour follows the scroll; the orange sun ends up as the dot in the logo. Other pages each stay at one hour. The full design is in `docs/superpowers/specs/2026-12-24-day-to-night-design.md`.

| Page | Hour |
|---|---|
| Home | Morning to the next sunrise |
| Work, 404 | Night |
| Project | Night in the header, day below |
| Writing | Morning |
| Now | Golden hour |

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `ground` | `#fcfcfb` | `#111110` | The page |
| `sunk` | `#f3f3f1` | `#1b1b19` | Panels, quiet buttons, code |
| `line` | `#dcdcd8` | `#33332f` | Rules |
| `ink`, `ink-soft`, `ink-faded` | `#161615`, `#454542`, `#686863` | `#eeeeeb`, `#c3c3be`, `#97978f` | Text, in order of importance |
| `signal` | `#ff5a1f` | `#ff6a33` | The only hue: the sun, the chosen option, link hover, sending |
| `iris` | `#4a50b0` | `#aab3f7` | Second colour in charts only |

- Light is the default on every device, whatever the system setting. The page declares `color-scheme`, or Safari's Adaptive Dark Mode recolours its text and not the sky. Dark is only ever the visitor's own choice, kept in `localStorage`.
- `accent` equals ink. Links are ink with an underline, never coloured text.
- Signal is never used for text on the ground; it does not have the contrast. Text on it is `on-signal`.
- Colour comes from the sky's hour, the photos, the screenshots and the book spines. Sections have no ground of their own; `.dark` and `.dawn` on a wrapper give its text the right light for the hour, whatever the theme.
- Hex copies live in `lib/pdf/theme.ts`, `components/theme-toggle.tsx`, the social image and `public/favicon.svg`; keep them in step.

## Type

Mona Sans for everything, using its width axis. JetBrains Mono for code only. No italics: emphasis is weight.

- Headings: width 90%, weight 300 when large and 400 to 500 when small, tracking -0.025em to -0.045em.
- The name fills the first screen, weight 300, and shrinks into the logo. Letters near the pointer thicken.
- Scene headings: up to 11rem, weight 300, line height about 0.95. Page titles on Work, Writing and Now go up to 20rem.
- Body: normal width, weight 400, 1.0625rem. Running text stops near 72 characters a line; figures, tables and code may be wider.
- Text of two sizes in one row shares a baseline.
- No small labels above headings, no section numbers, and no lines that explain the interface ("Drag this"). Show it instead: the sun dips once by itself.

## Shape and layout

- Reading content is 1240px wide. Scenes use the whole width with 1rem gutters on phones and 2rem above.
- Buttons (`.btn`) are ink blocks with a 6px corner. On hover, contour lines spread from the lower right.
- Options (`.choice`) are plain words with a signal underscore. No pills.
- Project pictures and sheets have 16 to 24px corners; photographs are white-edged prints or cut to a shape from the scene. Lists are ruled rows, not cards.
- Words never sit on characters or on a screenshot with words of its own. Project names go underneath, or on a plain ground.
- Every write-up with three or more sections has a contents list beside it (`ArticleNav`), which becomes a bar on small screens. Headings get their ids in `lib/markdown.ts`.
- Projects without a screenshot are listed as rows. Never make a placeholder picture.

## Motion

Sections do not fade in on scroll. Everything below has a still version for reduced motion.

- Sky (`components/day/sky.tsx`): one WebGL canvas. `<i data-hour="n">` markers set the hour (0 morning, 1 golden, 2 night, 3 sunrise); `data-chapter` names the scene for the navigation. At night it is at most half as strong as by day. Without WebGL each part of the day has a plain ground and the sun is a plain disc.
- Sun: pulled under the horizon, it changes the theme. A touch pull only starts at the top of the page, so swipes still scroll.
- Scroll scenes (the opening, Ghana, the jazz doorway) follow the scroll a little behind (`glide` in `lib/day.ts`), so a hard flick plays as a movement. Scrolling itself is never changed.
- Parallax (`components/day/drift.tsx`): a layer rests when it is in the middle of the screen. Use it on pictures and scene headings, not on text that is read. Sideways movement only comes in from the right.
- Project panels: the active one widens; pressing it grows into a sheet (`components/day/sheet.tsx`) holding the working demo.
- Loops run only while on screen.
- Contact: "Write to me" grows into a note written as a letter, with blanks to fill in.
- Veridex demo: passages reorder by real TF-IDF scores.
- Page changes: the new page rises over the old one, and a project's picture carries over (`ViewTransition`, class `morph`).
- Theme change: a drop of ink lands on the toggle and bleeds across the page (`lib/ink.ts`, 1.8s). Any press, key or scroll finishes it.
- The search palette opens instantly, because it is used from the keyboard. Interface transitions stay at or under 300ms; the note and page changes may take 400ms.
- Hover effects sit behind `(hover: hover)`, so a tap never triggers them.
- Shared springs and curves are in `lib/ease.ts`.
- Use `useReducedMotion` from `lib/hooks/use-reduced-motion.ts`, not Motion's own; it hydrates cleanly.

## Components

`components/day/` holds one file per scene, plus what they share: the sky, the sheet, prints and typed pictures. `components/demos/` holds the small working demos. `components/motion/` holds beUI source, adjusted only for this project's compiler settings and the hook above. Prefer composing these over writing new widgets.

## Pictures

| File | Origin |
|---|---|
| `public/images/projects/*` | Screenshots of the projects; `*-cover.webp` are crops of the PNGs beside them |
| `public/noetherkin-images/noetherkin-hero.png` | Illustration supplied by the site owner, not a screenshot |
| `public/images/mine/*` | Nana's own photos: resized copies with camera and location data removed. Phone originals carry GPS and stay out of the repository; `lib/photos.test.ts` checks |
| `public/images/photos/boat.webp` | Keta, Ghana, by michael pollak, [CC BY 2.0](https://www.flickr.com/photos/22294215@N06/14403979648), cropped and darkened. The credit on the homepage must stay |
| `public/images/projects/veridex-art.svg` | Drawing of a citation check, not a screenshot |
| `public/images/books/covers/*` | Published book covers, resized |
| `public/images/screen-meta.png` | Capture of this site's own hero |
| Favicons | Rendered from `public/favicon.svg` |
