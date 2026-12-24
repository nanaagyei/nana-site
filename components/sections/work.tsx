import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "@/components/primitives/icons";
import { ProjectCover } from "@/components/primitives/project-cover";
import { VeridexDemo } from "@/components/veridex/veridex-demo";
import { getFeaturedProjects, type Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const link = "group/link inline-flex min-h-11 items-center gap-1.5 font-medium link";

function Links({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6">
      {project.links?.site ? (
        <a href={project.links.site} target="_blank" rel="noopener noreferrer" className={link} aria-label={`${project.title}: visit the site`}>
          Visit <ArrowUpRight className="nudge-up size-4" aria-hidden />
        </a>
      ) : null}
      {project.links?.github ? (
        <a href={project.links.github} target="_blank" rel="noopener noreferrer" className={link} aria-label={`${project.title} on GitHub`}>
          <GitHubIcon /> GitHub
        </a>
      ) : null}
    </div>
  );
}

function Entry({ project, layout }: { project: Project; layout: "wide" | "wide-flip" | "half" }) {
  const wide = layout !== "half";
  return (
    <article
      className={cn(
        "group",
        wide ? "grid items-center gap-6 md:col-span-2 md:grid-cols-[1.5fr_1fr] md:gap-12" : "flex flex-col gap-5",
      )}
    >
      <Link
        href={`/projects/${project.slug}`}
        aria-hidden="true"
        tabIndex={-1}
        className={cn("block overflow-hidden rounded-md", layout === "wide-flip" && "md:order-last")}
      >
        <ProjectCover
          slug={project.slug}
          title={project.title}
          src={project.cover}
          sizes={wide ? "(min-width: 1240px) 720px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
          className="aspect-16/10 transition-transform duration-400 ease-out-expo motion-safe:group-hover:scale-[1.03]"
        />
      </Link>
      <div>
        <h3 className={cn("font-light tracking-[-0.025em]", wide ? "text-3xl sm:text-4xl" : "text-2xl")}>
          <Link href={`/projects/${project.slug}`} className="hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-4">
            {project.title}
          </Link>
        </h3>
        <p className="mt-3 max-w-[46ch] text-ink-soft">{project.summary}</p>
        <div className="mt-3">
          <Links project={project} />
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const [lead, ...rest] = getFeaturedProjects();
  if (!lead) return null;

  return (
    <section id="work" className="px-4 pt-20 pb-24 sm:px-6 sm:pt-28 sm:pb-32">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="sr-only">Work</h2>
        <div className="mb-8 grid gap-x-12 gap-y-4 md:grid-cols-[1fr_1fr] md:items-end">
          <h3 className="text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.95] font-light tracking-[-0.035em]">
            {lead.title}
          </h3>
          <div>
            <p className="max-w-[50ch] text-lg leading-snug text-ink-soft">{lead.summary}</p>
            <div className="mt-2 flex flex-wrap gap-x-6">
              <Link href={`/projects/${lead.slug}`} className={link}>
                How it works <ArrowRight className="nudge-right size-4" aria-hidden />
              </Link>
              <Links project={lead} />
            </div>
          </div>
        </div>

        <VeridexDemo />

        <div className="mt-24 grid gap-x-10 gap-y-20 sm:mt-32 md:grid-cols-2">
          {rest.map((project, i) => (
            <Entry
              key={project.slug}
              project={project}
              layout={i === 0 ? "wide" : i === 1 ? "wide-flip" : i === rest.length - 1 && rest.length % 2 ? "wide" : "half"}
            />
          ))}
        </div>

        <Link href="/projects" className={cn(link, "mt-16 text-lg")}>
          All projects <ArrowRight className="nudge-right size-5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
