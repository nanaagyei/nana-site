import Link from "next/link";
import { PostList } from "@/components/writing/post-list";
import { Bookshelf } from "@/components/sections/bookshelf";
import { formatDate } from "@/lib/utils";
import { getPosts } from "@/lib/writing";

/** The shelf and the notes: what is left on the table at the end of the night. */
export function NightTable() {
  const posts = getPosts().slice(0, 3);
  return (
    <>
      <section id="shelf" data-chapter="Reading" className="px-4 pt-[16svh] sm:px-8">
        <h2 className="sr-only">On the shelf</h2>
        <div className="mx-auto max-w-[1240px]"><Bookshelf /></div>
      </section>
      <section id="writing" data-chapter="Writing" className="px-4 pt-[12svh] sm:px-8">
        <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="font-display text-4xl font-light tracking-[-0.04em]">Writing</h2>
            <Link href="/writing" className="mt-3 inline-flex min-h-11 items-center font-medium link">All posts</Link>
          </div>
          <PostList level={3} posts={posts.map((p) => ({ slug: p.slug, title: p.title, date: formatDate(p.date), readingTime: p.readingTime }))} />
        </div>
      </section>
    </>
  );
}
