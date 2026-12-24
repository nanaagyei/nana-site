import { Camera } from "@/components/day/camera";
import { Coffee } from "@/components/day/coffee";
import { Jazz } from "@/components/day/jazz";
import { ByDay } from "@/components/day/by-day";
import { ByNight } from "@/components/day/by-night";
import { HomeGhana } from "@/components/day/home-ghana";
import { Morning } from "@/components/day/morning";
import { NightTable } from "@/components/day/night-table";
import { Otherwise } from "@/components/day/otherwise";
import { SheetProvider, type SheetProject } from "@/components/day/sheet";
import { Sky } from "@/components/day/sky";
import { Sunrise } from "@/components/day/sunrise";
import { PHOTOS } from "@/lib/photos";
import { getProjects } from "@/lib/projects";

const HOME = ["akomapa-health", "nkwapa", "akomapa-academy"];
/** The nonprofit itself. It has a picture here but no project page. */
const HEALTH: SheetProject = {
  slug: "akomapa-health",
  title: "Akomapa Health",
  summary: "The health nonprofit behind Nkwapa and Akomapa Academy, working with community clinics in Ghana. I'm its CTO and co-founder.",
  cover: PHOTOS.akomapa.src,
  photo: PHOTOS.akomapa.alt,
};
const NIGHT = ["veridex", "stormlog", "noetherkin", "regexlens"];

export default function Home() {
  const all: SheetProject[] = [HEALTH, ...getProjects().map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    cover: p.cover ?? (p.slug === "veridex" ? "/images/projects/veridex-art.svg" : undefined),
    site: p.links?.site,
    github: p.links?.github,
  }))];
  const pick = (slugs: string[]) => slugs.flatMap((s) => all.find((p) => p.slug === s) ?? []);

  return (
    <SheetProvider projects={all}>
      <div className="day day-whole relative isolate">
        <Sky />
        <Morning />
        <Coffee />
        <ByDay />
        <Camera />
        <HomeGhana projects={pick(HOME)} />
        <div className="dark relative text-ink">
          <ByNight projects={pick(NIGHT)} />
          <Jazz />
          <Otherwise />
          <NightTable />
        </div>
        <Sunrise />
      </div>
    </SheetProvider>
  );
}
