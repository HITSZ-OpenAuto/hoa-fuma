import { source } from '@/lib/source/docs';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getLatestCommit } from '@/lib/github';
import { LatestCommit } from '@/components/latest-commit';
import { GITHUB_ORG } from '@/lib/constants';
import { PageActions } from '@/components/page-actions';
import { getMDXComponents, NoPrefetchLink } from '@/components/mdx';
import { CourseLicenseCallout } from '@/components/course-license-callout';
import { getDocsCourse } from '@/lib/course-frontmatter';
import { getDocsSeoPath } from '@/lib/docs-seo';
import { GiscusComments } from '@/components/giscus-comments';
import { getCourseGiscus } from '@/lib/giscus';

export default async function Page(props: {
  params: Promise<{ year: string; slug?: string[] }>;
}) {
  const params = await props.params;

  const segments = [params.year, ...(params.slug ?? [])];
  const page = source.getPage(segments);
  if (!page) notFound();

  const pageBody = await page.data.load();
  const MDX = pageBody.body;

  const course = getDocsCourse(segments);
  const repoName = course ? (params.slug?.at(-1) ?? null) : null;
  const latestCommit = repoName ? await getLatestCommit(repoName) : null;

  const githubUrl = repoName
    ? `https://github.com/${GITHUB_ORG}/${repoName}`
    : null;
  const giscus =
    course && repoName ? getCourseGiscus(segments, repoName) : undefined;

  return (
    <DocsPage toc={pageBody.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0 text-base">
        {latestCommit ? (
          <LatestCommit commit={latestCommit} />
        ) : (
          page.data.description
        )}
      </DocsDescription>
      <DocsBody>
        {repoName && githubUrl && (
          <div className="mb-2">
            <PageActions githubUrl={githubUrl} />
          </div>
        )}
        <MDX
          components={getMDXComponents(
            {
              a: createRelativeLink(source, page, NoPrefetchLink),
            },
            {
              course,
            }
          )}
        />
        {course ? <CourseLicenseCallout /> : null}
        {giscus ? <GiscusComments {...giscus} /> : null}
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams(): { year: string; slug?: string[] }[] {
  return [];
}

export async function generateMetadata(props: {
  params: Promise<{ year: string; slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const slugs = [params.year, ...(params.slug ?? [])];
  const page = source.getPage(slugs);
  if (!page) notFound();
  const seo = getDocsSeoPath(slugs);
  const course = seo.indexable ? getDocsCourse(slugs) : undefined;
  const title = course ? `${slugs.at(-1)} ${page.data.title}` : page.data.title;
  const description =
    page.data.description || (course ? `HITSZ ${title}课程攻略` : undefined);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: seo.canonical ?? page.url,
      images: '/apple-icon.png',
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: '/apple-icon.png',
    },
    alternates: { canonical: seo.canonical ?? page.url },
    robots: seo.indexable ? undefined : { index: false, follow: true },
  };
}
