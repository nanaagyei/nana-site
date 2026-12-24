import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import { remarkMermaid } from "@/lib/remark-mermaid";

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };

/** Wide tables scroll sideways on phones, so keyboards need to be able to reach them. */
function rehypeFocusableTables() {
  const visit = (node: HastNode) => {
    if (node.tagName === "table") node.properties = { ...node.properties, tabIndex: 0 };
    node.children?.forEach(visit);
  };
  return visit;
}

export type Section = { id: string; title: string };

const textOf = (node: HastNode & { value?: string }): string => node.value ?? node.children?.map(textOf).join("") ?? "";

/** Gives each second-level heading an id and lists them, for the contents beside an article. */
function rehypeSections() {
  return (tree: HastNode, file: { data: Record<string, unknown> }) => {
    const sections: Section[] = [];
    for (const node of tree.children ?? []) {
      if (node.tagName !== "h2" || node.properties?.id) continue;
      const title = textOf(node).trim();
      const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      const repeats = sections.filter((s) => s.id === base || s.id.startsWith(`${base}--`)).length;
      const id = repeats ? `${base}--${repeats + 1}` : base;
      node.properties = { ...node.properties, id };
      sections.push({ id, title });
    }
    file.data.sections = sections;
  };
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMermaid)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypePrettyCode, {
    theme: {
      light: "github-light-high-contrast",
      dark: "github-dark-high-contrast",
    },
    keepBackground: false,
  })
  .use(rehypeFocusableTables)
  .use(rehypeSections)
  .use(rehypeStringify, { allowDangerousHtml: true });

export async function renderArticle(content: string): Promise<{ html: string; sections: Section[] }> {
  const file = await processor.process(content);
  return { html: String(file), sections: file.data.sections as Section[] };
}

export async function renderMarkdown(content: string): Promise<string> {
  return (await renderArticle(content)).html;
}
