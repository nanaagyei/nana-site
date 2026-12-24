import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FIELDS, getProjectBySlug, getProjects, VERSIONS_AS_OF } from "@/lib/projects";
import { VeridexDemo } from "@/components/veridex/veridex-demo";
import { ProjectPicture } from "@/components/day/project-picture";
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

  const pictured = slug === "veridex" || !!project.cover;
  const all = getProjects();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length]!;

  return (
    <article>
      {/* The project's own picture, typed out in the dark; the real one hangs across the edge into the daylight. */}
      <header className={cn("dark relative isolate overflow-hidden bg-[#111110] px-4 pt-28 text-ink sm:px-8", pictured ? "pb-[34vw] lg:pb-[22rem]" : "pb-16")}>
        {project.cover ? (
          <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-20 [mask-image:linear-gradient(to_left,#000,transparent_70%)]">
            <ProjectPicture src={project.cover} />
          </div>
        ) : null}
        <div className="mx-auto max-w-[1360px]">
          <Link href="/projects" className="inline-flex min-h-11 items-center font-medium link">
            All projects
          </Link>
          <h1 className="mt-6 font-display text-[clamp(3.4rem,12.5vw,12rem)] leading-[0.88] font-light tracking-[-0.05em]">{project.title}</h1>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
            <p className="max-w-[40ch] text-xl leading-snug">{project.subtitle}</p>
            <div className="flex flex-wrap gap-3">
              {links.map((l, i) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={cn("btn", i > 0 && "btn-quiet")}>
                  <span>{l.label}</span> <ArrowUpRight className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-[1360px] px-4 pb-24 sm:px-8">
        <div className={pictured ? "-mt-[calc(34vw-3rem)] lg:-mt-[18rem]" : undefined}>
          {slug === "veridex" ? (
            <VeridexDemo />
          ) : project.cover ? (
            <ProjectCover
              slug={project.slug}
              title={project.title}
              src={project.cover}
              sizes="(min-width: 1360px) 1296px, 100vw"
              eager
              className="aspect-16/10 rounded-2xl sm:aspect-16/9"
            />
          ) : null}
        </div>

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
