import type { Metadata } from "next";
import { ProjectIndex } from "@/components/projects/project-index";
import { ProjectCover } from "@/components/primitives/project-cover";
import { getProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Veridex, Stormlog, Nkwapa and other work in AI systems, machine learning and software by Prince Agyei Tuffour.",
};

export default function ProjectsPage() {
  const projects = getProjects().map((p, i) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    field: p.field,
    cover: p.cover || p.slug === "veridex" ? (
      <ProjectCover
        slug={p.slug}
        title={p.title}
        src={p.cover}
        eager={i < 3}
        sizes="(min-width: 768px) 600px, 100vw"
        className="aspect-16/10"
      />
    ) : null,
  }));

  return (
    <div className="px-4 pt-32 pb-24 sm:px-6">
      <div className="mx-auto max-w-[1240px]">
        <h1 className="text-[clamp(3rem,8vw,6rem)] leading-[0.95] font-light tracking-[-0.035em]">Work</h1>
        <ProjectIndex projects={projects} />
      </div>
    </div>
  );
}
