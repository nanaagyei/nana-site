import { Plus } from "lucide-react";
import { profile } from "@/lib/profile";

const year = (d: string) => d.slice(0, 4);

export function Experience() {
  return (
    <section id="experience" className="px-4 pt-20 pb-10 sm:px-6 sm:pt-28">
      <div className="mx-auto max-w-[1240px]">
        <h2 className="text-3xl font-light sm:text-4xl">Experience</h2>
        <div className="mt-8 border-t-2 border-ink">
          {profile.experience.map((job) => (
            <details key={job.company} name="job" className="fold group border-b border-line">
              <summary className="grid grid-cols-[1fr_auto] items-baseline gap-x-8 gap-y-1 py-6 md:grid-cols-[1.1fr_1.4fr_7rem_1.5rem]">
                <h3 className="text-2xl font-normal group-hover:underline group-hover:decoration-signal group-hover:decoration-2 group-hover:underline-offset-4">{job.company}</h3>
                <span className="text-ink-soft max-md:order-last max-md:col-span-2">
                  {job.role}. {job.line}
                </span>
                <span className="text-ink-faded max-md:order-last max-md:col-span-2">
                  {job.end ? year(job.end) : `${year(job.start)} to now`}
                </span>
                <Plus className="size-6 self-center text-accent transition-transform duration-300 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-[54ch] pb-8 text-lg leading-relaxed text-ink-soft md:ml-[36%]">{job.detail}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
