import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { z } from "zod/v4";

export const FIELDS = {
  "ai-systems": "AI Systems",
  "machine-learning": "Machine Learning",
  software: "Software Engineering",
} as const;

export type Field = keyof typeof FIELDS;

const projectSchema = z.object({
  slug: z.string(),
  title: z.string(),
  subtitle: z.string(),
  /** One or two plain sentences, shown wherever the project is listed. */
  summary: z.string(),
  field: z.enum(["ai-systems", "machine-learning", "software"]),
  /** Latest release, shown on the project page only. Update VERSIONS_AS_OF with it. */
  version: z.string().optional(),
  year: z.number(),
  /** A more exact start than `year`, such as "April 2026". */
  since: z.string().optional(),
  status: z.enum(["active", "shipped", "archived"]),
  role: z.string(),
  collaborators: z.array(z.string()).optional(),
  stack: z.array(z.string()),
  links: z
    .object({
      github: z.string().optional(),
      pypi: z.string().optional(),
      site: z.string().optional(),
      npm: z.string().optional(),
    })
    .optional(),
  cover: z.string().optional(),
  featured: z.boolean().default(false),
  order: z.number().default(99),
});

export type Project = z.infer<typeof projectSchema> & {
  readingTime: string;
  content: string;
};

export const VERSIONS_AS_OF = "December 2026";

const CONTENT_DIR = path.join(process.cwd(), "content", "projects");

export function getProjects(): Project[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];

  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith(".mdx"));

  const projects = files
    .map((filename) => {
      const filePath = path.join(CONTENT_DIR, filename);
      const raw = fs.readFileSync(filePath, "utf-8");
      const { data, content } = matter(raw);

      const parsed = projectSchema.safeParse(data);
      if (!parsed.success) {
        console.warn(`Invalid frontmatter in ${filename}:`, parsed.error);
        return null;
      }

      return {
        ...parsed.data,
        content,
        readingTime: readingTime(content).text,
      };
    })
    .filter((p): p is Project => p !== null);

  return projects.sort((a, b) => a.order - b.order);
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((p) => p.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}
