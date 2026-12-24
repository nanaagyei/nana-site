"use client";

import Link from "next/link";
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg";
import { cn } from "@/lib/utils";

export type PostRow = { slug: string; title: string; date: string; readingTime: string; excerpt?: string };

/** Posts as rows, with a highlight that glides between them. */
export function PostList({ posts, level = 2, large = false }: { posts: PostRow[]; level?: 2 | 3; large?: boolean }) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <SharedLayoutBg as="ul" inset={0} pillClassName="rounded-md bg-sunk" className="-mx-3 w-auto sm:-mx-5">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/writing/${post.slug}`} className={cn("block rounded-md px-3 sm:px-5", large ? "py-7" : "py-5")}>
            <span className="flex flex-col gap-x-8 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
              <Heading className={large ? "max-w-[26ch] text-2xl leading-[1.05] font-light tracking-[-0.03em] sm:text-3xl" : "max-w-[34ch] text-xl leading-tight font-normal sm:text-2xl"}>{post.title}</Heading>
              <span className="shrink-0 text-sm text-ink-faded">
                {post.date}, {post.readingTime.replace(" read", "")}
              </span>
            </span>
            {post.excerpt ? (
              <span className="mt-2 block max-w-[52ch] text-base text-ink-soft">{post.excerpt}</span>
            ) : null}
          </Link>
        </li>
      ))}
    </SharedLayoutBg>
  );
}
