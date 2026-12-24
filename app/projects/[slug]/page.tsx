import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FIELDS, getProjectBySlug, getProjects, VERSIONS_AS_OF } from "@/lib/projects";
import { VeridexDemo } from "@/components/veridex/veridex-demo";
import { cn } from "@/lib/utils";
import { ProjectCover } from "@/components/primitives/project-cover";
import { ArticleNav } from "@/components/article/article-nav";
import { MarkdownBody } from "@/components/writing/markdown-body";
import { renderArticle } from "@/lib/markdown";
import type { Metadata } from "next";
import { OG_IMAGE, socialImages } from "@/lib/metadata";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      type: "article",
      images: socialImages,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.summary,
      images: [OG_IMAGE.url],
    },
    alternates: {
      canonical: `/projects/${slug}`,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  const { html, sections } = await renderArticle(project.content);

  const links = [
    { label: "Visit the site", href: project.links?.site },
    { label: "GitHub", href: project.links?.github },
    { label: "PyPI", href: project.links?.pypi },
  ].filter((l): l is { label: string; href: string } => !!l.href);

  const facts = [
    { name: "Role", value: project.role },
    { name: "With", value: project.collaborators?.join(", ") },
    { name: "Field", value: FIELDS[project.field] },
    { name: "Since", value: project.since ?? String(project.year) },
    { name: "Version", value: project.version && `${project.version}, as of ${VERSIONS_AS_OF}` },
    { name: "Built with", value: project.stack.join(", ") },
  ].filter((f) => f.value);

  const all = getProjects();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length]!;

  return (
    <article className="px-4 pt-28 pb-24 sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <Link href="/projects" className="inline-flex min-h-11 items-center font-medium link">
          All projects
        </Link>
        <header className="mt-4 grid gap-x-16 gap-y-6 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <h1 className="text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] font-light tracking-[-0.035em]">{project.title}</h1>
          <div>
            <p className="max-w-[40ch] text-xl leading-snug text-ink-soft">{project.subtitle}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {links.map((l, i) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn("btn", i > 0 && "btn-quiet")}
                >
                  <span>{l.label}</span> <ArrowUpRight className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </header>

        {slug === "veridex" ? (
          <div className="mt-12">
            <VeridexDemo />
          </div>
        ) : project.cover ? (
          <ProjectCover
            slug={project.slug}
            title={project.title}
            src={project.cover}
            sizes="(min-width: 1240px) 1192px, 100vw"
            eager
            className="mt-12 aspect-16/10 rounded-md sm:aspect-16/9"
          />
        ) : null}

        <div className="mt-14 lg:grid lg:grid-cols-[17rem_minmax(0,42rem)] lg:gap-x-16">
          <div className="max-lg:contents">
            <dl className="mb-12 grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1">
              {facts.map((f) => (
                <div key={f.name}>
                  <dt className="text-sm text-ink-faded">{f.name}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            {sections.length > 2 ? <ArticleNav sections={sections} articleId="project-body" /> : null}
          </div>
          <div id="project-body" className="min-w-0 max-lg:mt-8">
            <MarkdownBody html={html} />
          </div>
        </div>

        <Link href={`/projects/${next.slug}`} className="group/link mt-24 block border-t border-ink pt-6">
          <span className="text-on-field-soft">Next project</span>
          <span className="mt-1 flex items-center justify-between gap-4 text-3xl font-normal tracking-[-0.035em] sm:text-4xl">
            <span className="min-w-0">{next.title}</span> <ArrowRight className="nudge-right size-9 shrink-0 text-signal" aria-hidden />
          </span>
        </Link>
      </div>
    </article>
  );
}
