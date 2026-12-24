import Link from "next/link";
import { PostList } from "@/components/writing/post-list";
import { formatDate } from "@/lib/utils";
import { getPosts } from "@/lib/writing";

export function WritingPreview() {
  const posts = getPosts().slice(0, 4);
  if (posts.length === 0) return null;

  return (
    <section id="writing" className="px-4 pt-6 pb-24 sm:px-6 sm:pb-32">
      <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-6 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 className="text-3xl font-light sm:text-4xl">Writing</h2>
          <Link href="/writing" className="mt-3 inline-flex min-h-11 items-center font-medium link">
            All posts
          </Link>
        </div>
        <PostList
          level={3}
          posts={posts.map((p) => ({ slug: p.slug, title: p.title, date: formatDate(p.date), readingTime: p.readingTime }))}
        />
      </div>
    </section>
  );
}
