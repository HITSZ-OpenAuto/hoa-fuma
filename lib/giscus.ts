import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COURSE_CODE_RE } from '@/lib/constants';
import { getDocsSeoPath } from '@/lib/docs-seo';

type GiscusRepoConfig = {
  repoId: string;
  categoryId: string;
  categoryName: string;
};

export type GiscusCommentsProps = GiscusRepoConfig & {
  repoName: string;
  term: string;
};

let repoConfigs: Record<string, GiscusRepoConfig> | undefined;

function loadRepoConfigs(): Record<string, GiscusRepoConfig> {
  if (repoConfigs) return repoConfigs;

  const file = join(process.cwd(), 'lib/data/giscus-repos.json');
  try {
    repoConfigs = JSON.parse(readFileSync(file, 'utf8')) as Record<
      string,
      GiscusRepoConfig
    >;
  } catch {
    repoConfigs = {};
  }

  return repoConfigs;
}

function getGiscusRepoConfig(repoName: string): GiscusRepoConfig | undefined {
  return loadRepoConfigs()[repoName];
}

export function getCourseGiscus(
  segments: string[],
  repoName: string | null
): GiscusCommentsProps | undefined {
  if (!repoName || !COURSE_CODE_RE.test(repoName)) return undefined;
  if (!getDocsSeoPath(segments).indexable) return undefined;

  const config = getGiscusRepoConfig(repoName);
  if (!config) return undefined;

  return {
    ...config,
    repoName,
    term: `course:${repoName}`,
  };
}

export function getBlogGiscus(
  slugs: string[]
): GiscusCommentsProps | undefined {
  if (slugs.length === 0) return undefined;

  const config = getGiscusRepoConfig('hoa-blog');
  if (!config) return undefined;

  return {
    ...config,
    repoName: 'hoa-blog',
    term: `blog/${slugs.join('/')}`,
  };
}

export function getNewsGiscus(
  slugs: string[]
): GiscusCommentsProps | undefined {
  if (slugs.length === 0) return undefined;
  if (slugs[0] === 'weekly' || slugs[0] === 'daily') return undefined;

  const config = getGiscusRepoConfig('hoa-news');
  if (!config) return undefined;

  return {
    ...config,
    repoName: 'hoa-news',
    term: `news/${slugs.join('/')}`,
  };
}

export function getSponsorGiscus(): GiscusCommentsProps | undefined {
  const config = getGiscusRepoConfig('hoa-fuma');
  if (!config) return undefined;

  return {
    ...config,
    repoName: 'hoa-fuma',
    term: 'sponsor',
  };
}
