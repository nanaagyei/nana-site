<p align="center">
  <img src="public/logo-1.png" alt="nana" width="120" />
</p>

<h1 align="center">princeagyeituffour.com</h1>

<p align="center">
  Personal portfolio for Prince Agyei Tuffour. Open source · ML · Math · Software engineering.
</p>

---

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Styling:** Tailwind CSS v4, tokens in `app/globals.css`
- **Typography:** Mona Sans; JetBrains Mono for code
- **Animation:** Motion, CSS and View Transitions; interactive components from [beUI](https://beui.dev)
- **Content:** MDX with gray-matter frontmatter, unified markdown rendering
- **Validation:** Zod v4 for content schemas

## Design

The homepage is one day, from morning to the next sunrise, under a sky drawn in type characters. See `DESIGN.md` for the system and `PRODUCT.md` for who it serves.

## Running locally

```bash
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

## Project structure

```
app/            Pages and layouts (App Router)
components/     UI components (layout, sections, primitives)
content/        MDX content (projects, writing)
lib/            Utilities, data fetching, site config
public/         Static assets and favicons
```

## License

All rights reserved.
