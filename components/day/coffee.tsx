import Image from "next/image";
import { Cup } from "@/components/day/cup";
import { Drift } from "@/components/day/drift";
import { PHOTOS } from "@/lib/photos";

/** The first stop of the day. The windows borrow their shape from the shelves in the picture. */
export function Coffee() {
  return (
    <section data-chapter="Coffee" className="relative px-4 pt-[22svh] sm:px-8">
      <div className="grid items-end gap-x-10 gap-y-10 lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col justify-between self-stretch">
          <div>
            <h2 className="max-w-[11ch] font-display text-[clamp(3.2rem,9vw,8.75rem)] leading-[0.95] font-light tracking-[-0.045em]">I love working in coffee shops.</h2>
          </div>
          <Drift y={-14} className="mt-6 -ml-4 max-lg:hidden"><Cup /></Drift>
        </div>
        <div className="grid grid-cols-[1.25fr_1fr] items-end gap-3 sm:gap-5">
          <Drift y={10}>
          <div className="relative aspect-[3/4.6] overflow-hidden rounded-t-full">
            <Drift y={-9} className="absolute inset-0" inner="absolute -inset-y-[12%] inset-x-0"><Image src={PHOTOS.coffeeShelves.src} alt={PHOTOS.coffeeShelves.alt} fill sizes="(min-width: 1024px) 28vw, 56vw" className="object-cover object-[52%_50%]" /></Drift>
          </div>
          </Drift>
          <Drift y={32}>
          <div className="relative aspect-[3/4.4] overflow-hidden rounded-t-full">
            <Drift y={-12} className="absolute inset-0" inner="absolute -inset-y-[14%] inset-x-0"><Image src={PHOTOS.coffeePlants.src} alt={PHOTOS.coffeePlants.alt} fill sizes="(min-width: 1024px) 22vw, 44vw" className="object-cover object-[78%_50%]" /></Drift>
          </div>
          </Drift>
        </div>
        <div className="mx-auto lg:hidden"><Cup /></div>
      </div>
    </section>
  );
}
