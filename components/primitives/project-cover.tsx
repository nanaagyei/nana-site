import { ViewTransition } from "react";
import Image from "next/image";
import { CitationArt } from "@/components/veridex/citation-art";
import { cn } from "@/lib/utils";

type ProjectCoverProps = {
  slug: string;
  title: string;
  src?: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
};

/** A project's picture: its screenshot, or Veridex's diagram. It keeps its identity across pages, so it travels from the list into the project. */
export function ProjectCover({ slug, title, src, sizes = "(min-width: 768px) 50vw, 100vw", eager, className }: ProjectCoverProps) {
  return (
    <ViewTransition name={`cover-${slug}`} share="morph" default="none">
      <div className={cn("relative overflow-hidden bg-sunk text-ink", className)}>
        {src ? (
          <Image
            src={src}
            alt={slug === "noetherkin" ? "Noetherkin in a terminal: it assigns a first task and explains what to look at" : `${title} home page`}
            fill
            sizes={sizes}
            preload={eager}
            className="object-cover object-top"
          />
        ) : (
          <CitationArt />
        )}
      </div>
    </ViewTransition>
  );
}
