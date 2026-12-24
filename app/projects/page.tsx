import type { Metadata } from "next";
import { ProjectIndex } from "@/components/projects/project-index";
import { Sky } from "@/components/day/sky";
import { getProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Veridex, Stormlog, Nkwapa and other work in AI systems, machine learning and software by Prince Agyei Tuffour.",
};

export default function ProjectsPage() {
  const projects = getProjects().map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    field: p.field,
    cover: p.cover ?? (p.slug === "veridex" ? "/images/projects/veridex-art.svg" : null),
  }));

  return (
    <div className="day day-night relative isolate">
      <Sky sun={false} />
      <div className="dark px-4 pt-32 pb-28 text-ink sm:px-8">
        <i data-hour="2" className="absolute top-0" />
        <h1 className="font-display text-[clamp(5.5rem,22vw,20rem)] leading-[0.8] font-light tracking-[-0.055em]">Work</h1>
        <ProjectIndex projects={projects} />
      </div>
    </div>
  );
}
