import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BOOKS, coverFor, NOW } from "./now";
import { getFeaturedProjects, getProjects } from "./projects";

const root = process.cwd();

describe("projects", () => {
  it("parses the frontmatter of every file", () => {
    const files = fs.readdirSync(path.join(root, "content/projects")).filter((f) => f.endsWith(".mdx"));
    expect(getProjects().length).toBe(files.length);
  });

  it("leads with Veridex and no longer lists Gatewise", () => {
    expect(getFeaturedProjects()[0]?.slug).toBe("veridex");
    expect(getProjects().some((p) => p.slug === "gatewise")).toBe(false);
    expect(sitemap().some((e) => e.url.includes("gatewise"))).toBe(false);
  });

  it("only points at covers that exist", () => {
    for (const p of getProjects()) if (p.cover) expect(fs.existsSync(path.join(root, "public", p.cover))).toBe(true);
    for (const b of BOOKS) expect(fs.existsSync(path.join(root, "public", coverFor(b)))).toBe(true);
  });

  it("builds the now page from projects that exist", () => {
    const slugs = getProjects().map((p) => p.slug);
    for (const s of NOW.building) expect(slugs).toContain(s);
  });
});
