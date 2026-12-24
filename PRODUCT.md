<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People hiring for AI and machine learning teams. They arrive from a résumé, LinkedIn or GitHub, give the site about 30 seconds, and either leave or start reading a project. Second audience: engineers who land on an article from search.

## Product Purpose

The personal site of Prince Agyei Tuffour, known as Nana. It shows work in AI systems, machine learning, math and software engineering, and makes it easy to get in touch. It succeeds when a visitor can name one project and what it proves.

## Positioning

The projects explain themselves by running: visitors can walk through a retrieval-and-citation check using Veridex's own benchmark questions.

## Operating Context

Statically generated Next.js site. Projects and posts are MDX files; profile, books and the "now" list are TypeScript files in `lib/`. Articles can be saved as typeset PDFs.

## Capabilities and Constraints

- Contact form sends through Web3Forms, with validation, a honeypot and a client-side rate limit.
- Light and dark themes.
- The homepage states interests, not a job title. The current job title appears under "Where I've worked", which opens from the homepage.
- Gatewise has been taken down and must not appear.

## Brand Commitments

- The name "nana" in the navigation.
- No italics anywhere, PDFs included.
- Few words.

## Evidence on Hand

- Project write-ups in `content/projects/`, screenshots in `public/images/projects/`.
- Book covers in `public/images/books/covers/`.
- No testimonials, usage numbers or published Veridex benchmark scores exist. Do not invent them.
- No résumé file exists.

## Product Principles

1. Show the thing working before describing it.
2. Every fact can be checked against a repository, a live site or the profile.
3. Interaction must teach something about the work.
4. Short beats complete; depth lives on the project page.

## Accessibility & Inclusion

WCAG 2.2 AA. Everything works by keyboard and touch and with reduced motion.
