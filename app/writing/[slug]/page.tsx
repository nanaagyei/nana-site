import { notFound } from "next/navigation";
import Link from "next/link";
import { getPostBySlug, getPostNav, getPosts } from "@/lib/writing";
import { formatDateFull } from "@/lib/utils";
import { ArticleNav } from "@/components/article/article-nav";
import { MarkdownBody } from "@/components/writing/markdown-body";
import { renderArticle } from "@/lib/markdown";
import { PdfCard, PdfLink } from "@/components/writing/pdf-download";
import { PostNav } from "@/components/writing/post-nav";
import type { Metadata } from "next";
import { OG_IMAGE, socialImages } from "@/lib/metadata";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getPosts()
    .filter((p) => !p.standalone)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      images: socialImages,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [OG_IMAGE.url],
    },
    alternates: {
      canonical: `/writing/${slug}`,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const { html, sections } = await renderArticle(post.content);
  const { suggested, previous, next, companion } = getPostNav(slug);

  return (
    <article className="px-4 pt-28 pb-24 sm:px-6">
      <div className="mx-auto max-w-[57rem]">
        <Link
          href="/writing"
          className="mb-4 inline-flex min-h-11 items-center font-medium link"
        >
          All posts
        </Link>

        <header className="mb-12 max-w-[42rem] lg:ml-60">
          <h1
            className="text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.08] font-light tracking-[-0.035em]"
          >
            {post.title}
          </h1>
          <div className="mt-4 flex items-center gap-4 text-sm text-ink-faded">
            <time dateTime={post.date}>{formatDateFull(post.date)}</time>
            <span>{post.readingTime}</span>
          </div>
          <div className="mt-1 text-sm">
            <PdfLink slug={post.slug} title={post.title} />
          </div>
          {companion ? (
            <p className="mt-5 text-sm text-ink-faded">
              Companion piece:{" "}
              <Link
                href={`/writing/${companion.slug}`}
                className="text-accent underline decoration-transparent underline-offset-2 transition-colors duration-200 hover:text-ink hover:decoration-current"
              >
                {companion.title}
              </Link>
            </p>
          ) : null}
        </header>

        <div className="lg:grid lg:grid-cols-[180px_minmax(0,42rem)] lg:gap-x-15">
          <ArticleNav sections={sections} articleId="article-body" />
          <div className="min-w-0 max-lg:mt-8">
            <div id="article-body">
              <MarkdownBody html={html} />
            </div>
            <PdfCard slug={post.slug} title={post.title} />
            <PostNav suggested={suggested} previous={previous} next={next} />
          </div>
        </div>
      </div>
    </article>
  );
}
