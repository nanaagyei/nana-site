import type { Metadata } from "next";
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
    <div className="px-4 pt-32 pb-24 sm:px-6">
      <div className="mx-auto max-w-[1000px]">
        <h1 className="mb-10 text-[clamp(3rem,8vw,6rem)] leading-[0.95] font-light tracking-[-0.035em]">Writing</h1>
        {posts.length === 0 ? (
          <p className="text-ink-soft">No posts yet. Check back soon.</p>
        ) : (
          <PostList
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
