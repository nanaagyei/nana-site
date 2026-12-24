import type { Metadata } from "next";
import { Sky } from "@/components/day/sky";
import { PostList } from "@/components/writing/post-list";
import { formatDate } from "@/lib/utils";
import { getPosts } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays on GPU memory, ML systems and learning software engineering by doing it.",
};

export default function WritingIndex() {
  const posts = getPosts();

  return (
    <div className="day relative isolate min-h-svh px-4 pt-32 pb-28 sm:px-8">
      <Sky sun={false} />
      <i data-hour="0" className="absolute top-0" />
      <h1 className="mb-14 font-display text-[clamp(5rem,22vw,20rem)] leading-[0.8] font-light tracking-[-0.055em]">Writing</h1>
      <div className="lg:ml-[24%]">
        {posts.length === 0 ? (
          <p className="text-ink-soft">No posts yet. Check back soon.</p>
        ) : (
          <PostList
            large
            posts={posts.map((p) => ({
              slug: p.slug,
              title: p.title,
              date: formatDate(p.date),
              readingTime: p.readingTime,
              excerpt: p.excerpt,
            }))}
          />
        )}
      </div>
    </div>
  );
}
