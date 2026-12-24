/** The parts of the site in the navigation. `pages` marks those with pages of their own below them. */
export const SECTIONS = [
  { label: "Work", href: "/projects", pages: true },
  { label: "Writing", href: "/writing", pages: true },
  { label: "Now", href: "/now", pages: false },
];

export const sectionOf = (pathname: string) =>
  SECTIONS.find((s) => pathname === s.href || (s.pages && pathname.startsWith(`${s.href}/`)));
