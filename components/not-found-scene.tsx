import Link from "next/link";
import { Sky } from "@/components/day/sky";

/** The visitor has walked off the page and into the night. The pointer lights the ground around it. */
export function NotFoundScene() {
  return (
    <div className="day day-night relative isolate">
      <Sky sun={false} />
      <section className="dark flex min-h-svh flex-col justify-end px-4 pb-14 text-ink sm:px-8">
        <i data-hour="2" className="absolute top-0" />
        <p className="font-display text-[clamp(9rem,42vw,38rem)] leading-[0.78] font-light tracking-[-0.055em]" aria-hidden="true">404</p>
        <div className="mt-10 flex flex-col items-start gap-6">
          <h1 className="max-w-[18ch] text-3xl font-light sm:text-4xl">Nothing out here but stars.</h1>
          <Link href="/" className="btn">Take me home</Link>
        </div>
      </section>
    </div>
  );
}
