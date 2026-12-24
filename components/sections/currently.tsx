import Link from "next/link";
import { Bookshelf } from "@/components/sections/bookshelf";

export function Currently() {
  return (
    <section id="shelf" className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 className="text-3xl font-light sm:text-4xl">On the shelf</h2>
          <Link href="/now" className="inline-flex min-h-11 items-center font-medium link">
            What I&apos;m doing now
          </Link>
        </div>
        <Bookshelf />
      </div>
    </section>
  );
}
