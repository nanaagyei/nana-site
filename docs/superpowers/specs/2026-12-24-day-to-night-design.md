# Day to night: site redesign

Approved in conversation on 2026-12-24, from the working mockup. Details may change as we go.

## Why

A friend found the quieter redesign had no personality, too much text and nothing exciting. The site has to be remembered by people hiring for AI and machine learning teams, who give it about 30 seconds, without looking generated.

## The idea

**The homepage is one day of Nana's life, because that is how they describe themselves:** testing software by day, building tools by night, running the tech for a health nonprofit in Ghana, and otherwise coffee, photography, jazz, sport and a bass guitar. Scrolling is time passing.

## Goals

- One idea, carried through every page and quieter where people read.
- The projects are reachable from the first screen and open as working demos.
- Nana's own photos and true details; few words.
- Light is the default theme on every device; dark is the visitor's own choice.

Not goals: new project write-ups, a new contact service, a content system.

It has failed if it hides the work, reads as a template, or takes scrolling away from the visitor.

## Homepage

| Scene | Seen | Words | What happens |
|---|---|---|---|
| Morning | "nana", huge, in front of an orange sun | Name, fields, "See the work" | Name and sun shrink into the logo. Pulling the sun under the horizon changes the theme; it dips once by itself to show it can move |
| Coffee | A steaming cup in characters, two photos in arches | "I love working in coffee shops." | Arches climb at different speeds |
| By day | One loose letter | "By day, I test software." | Pressing the letter fixes it. "Where I've worked" opens the history |
| Golden hour | A viewfinder | "I'm picking the camera back up." | Scrolling focuses; the shutter drops a print on the pile |
| Ghana | "Ghana" as a window onto a photo | "Back home, I run the tech for a health nonprofit." | Scroll flies through the letters; three projects; the photo breaks up into stars |
| By night (`#work`) | Four project panels | "By night, I build tools." | The active panel widens; pressing it grows into a sheet with the working demo |
| After hours | A lit doorway | "After hours, jazz." | The doorway becomes the room |
| Otherwise | A bass across the page | "Otherwise: soccer, tennis, chess and a bass guitar that is slowly forgiving me." | A word drops its ball or pawn on the strings; sound is off until turned on |
| Reading, Writing | The bookshelf, three posts | Titles | The shelf stays as it is |
| Sunrise (`#connect`) | The sun rises | "Always happy to connect." | Message, email, copy |

Behind it is one sky, drawn in type characters, whose hour follows the scroll.

## Other pages

| Page | Hour | Character |
|---|---|---|
| Work | Night | Large pictures typed out, then real; titles underneath |
| Project | Dark header, daylight below | The picture hangs across the edge |
| Writing | Morning | Large titles |
| Now | Golden hour | Nana's prints on a wall |
| 404 | Night | "Nothing out here but stars." |

## Rules

- Slender light type, no italics, no pills, no green in the interface. One hue: signal orange.
- No labels above headings, no section numbers, no lines that explain the interface.
- Characters never sit behind project text. At night the sky is at most half as strong as by day.
- The visitor's scroll is never taken over. A swipe that starts on the sun still scrolls the page.
- Every overlay closes by its button, Escape and pressing outside, and gives focus back.
- WCAG 2.2 AA; keyboard, touch, reduced motion and no WebGL all give a complete page.
- Published photos carry no location or camera data. The stock photo of Keta keeps its credit (michael pollak, CC BY 2.0). Stock is never presented as Nana's life.
- Gatewise does not appear. Spelling: Noetherkin.

## Approaches

1. **Move the mockup across, cleaned and hardened (chosen).** It is what was approved and it shares its starting commit with this branch, so nothing has to be merged by hand. The risk is carrying shortcuts over; the plan lists them.
2. **Write it again from the design.** Cleaner history, but it would drift from what was approved and repeat work already checked.
3. **Merge the mockup branch as it is.** Fastest, but brings dead code and the faults below.

## To put right on the way

- A swipe that starts on the sun does not scroll a phone.
- Without WebGL, or if the graphics context is lost, the sun is missing or the sky goes blank.
- The Work page downloads originals of up to 3.7 MB to draw them as characters.
- Changing theme throws when the browser blocks storage.
- Social preview image, `DESIGN.md` and `README.md` still describe the old hill.
- Old homepage sections and the contour map are unused.

## Left to the builder

File names, timings within the ranges in `DESIGN.md`, crops per screen size.

## Later, if wanted

A better bass sound; a shorter homepage; soccer boots and Ghana photos of Nana's own; the phone's back button closing an open project.
