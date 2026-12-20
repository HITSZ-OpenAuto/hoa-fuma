import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import Image from 'next/image';
import Link from 'next/link';
import { getMDXComponents } from '@/components/mdx';
import { Breadcrumb } from '@/components/breadcrumb';
import { PostNavigation } from '@/components/post-navigation';
import { blog } from '@/lib/source/posts';
import { formatDate } from '@/lib/utils';
import {
  getPostNavigationPosts,
  getPostSummaries,
  getSeriesPosts,
} from '@/lib/posts-summary';
import { GiscusComments } from '@/components/giscus-comments';
import { getBlogGiscus } from '@/lib/giscus';

export default async function Page(props: {
  params: Promise<{ slug: string[] }>;
}) {
  const params = await props.params;
  const page = blog.getPage(params.slug);

  if (!page) notFound();
  const seriesPosts = getSeriesPosts('blog', page.slugs);
  const navigationPosts = getPostNavigationPosts('blog');
  const Mdx = page.data.body;
  const toc = page.data.toc;
  const giscus =
    seriesPosts.length === 0 ? getBlogGiscus(page.slugs) : undefined;

  if (seriesPosts.length > 0) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-12">
        <Breadcrumb
          tree={blog.pageTree}
          root={{ name: '博客', url: '/blog' }}
        />
        <div className="mb-6">
          <h1 className="mb-4 text-3xl font-semibold">{page.data.title}</h1>
          <p className="text-fd-muted-foreground">{page.data.description}</p>
        </div>
        <div className="divide-y border-y">
          {seriesPosts.map((post) => (
            <Link
              key={post.url}
              href={post.url}
              className="group flex flex-col gap-3 py-5 md:flex-row md:items-start md:justify-between md:gap-8"
            >
              <div className="min-w-0">
                <h2 className="group-hover:text-brand font-medium transition-colors">
                  {post.title}
                </h2>
                <p className="text-fd-muted-foreground mt-1 text-sm">
                  {post.description}
                </p>
              </div>
              <time
                dateTime={new Date(post.date).toISOString()}
                className="text-brand shrink-0 text-xs md:pt-1"
              >
                {formatDate(post.date)}
              </time>
            </Link>
          ))}
        </div>
      </main>
    );
  }

  return (
    <article className="mx-auto flex w-full max-w-200 flex-col px-4 py-8">
      <Breadcrumb tree={blog.pageTree} root={{ name: '博客', url: '/blog' }} />
      <h1 className="mb-4 text-3xl font-semibold">{page.data.title}</h1>
      <p className="text-fd-muted-foreground mb-8">{page.data.description}</p>

      <div className="mb-8 space-y-3">
        <div className="text-fd-muted-foreground flex flex-row items-center gap-2 text-sm">
          <p>{formatDate(page.data.date)}</p>
          {page.data.authors && page.data.authors.length > 0 && (
            <>
              <span>·</span>
              <div className="flex flex-row flex-wrap items-center">
                {page.data.authors.map((author, index) => (
                  <div
                    key={index}
                    className="mx-1 flex flex-row items-center gap-1.5"
                  >
                    {author.link ? (
                      <Link
                        href={author.link}
                        className="text-fd-foreground flex flex-row items-center gap-1.5 font-medium hover:underline"
                      >
                        {author.image && (
                          <Image
                            src={author.image}
                            alt={author.name}
                            width={24}
                            height={24}
                            className="rounded-full"
                          />
                        )}
                        {author.name}
                      </Link>
                    ) : (
                      <div className="flex flex-row items-center gap-1.5">
                        {author.image && (
                          <Image
                            src={author.image}
                            alt={author.name}
                            width={24}
                            height={24}
                            className="rounded-full"
                          />
                        )}
                        <p className="text-fd-foreground font-medium">
                          {author.name}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        {page.data.tags && page.data.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {page.data.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog/tags/${encodeURIComponent(tag)}`}
                className="text-fd-muted-foreground hover:text-fd-foreground text-sm transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="prose min-w-0 flex-1 break-words">
        {toc.length > 0 && (
          <InlineTOC items={toc} className="mb-6">
            目录
          </InlineTOC>
        )}
        <Mdx components={getMDXComponents()} />
      </div>
      {giscus ? <GiscusComments {...giscus} /> : null}
      <PostNavigation posts={navigationPosts} url={page.url} />
    </article>
  );
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string[] }[] {
  return getPostSummaries('blog').map((page) => ({
    slug: page.slugs,
  }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = blog.getPage(params.slug);
  if (!page) notFound();
  const { title, description, date, authors } = page.data;
  const isArticle = getSeriesPosts('blog', page.slugs).length === 0;

  return {
    title,
    description,
    alternates: { canonical: page.url },
    openGraph: {
      title,
      description,
      url: page.url,
      images: '/apple-icon.png',
      ...(isArticle && {
        type: 'article' as const,
        publishedTime: new Date(date).toISOString(),
        authors: authors?.map((author) => author.name),
      }),
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: '/apple-icon.png',
    },
  };
}
