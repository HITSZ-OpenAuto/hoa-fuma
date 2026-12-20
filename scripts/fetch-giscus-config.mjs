#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const ORG = 'HITSZ-OpenAuto';
const EXTRA_REPOS = ['hoa-blog', 'hoa-news', 'hoa-fuma'];
const OUT_FILE = path.join(process.cwd(), 'lib/data/giscus-repos.json');
const REPOS_LIST = path.join(process.cwd(), 'lib/data/repos_list.txt');
const CONCURRENCY = 4;
const REQUEST_GAP_MS = 150;

/**
 * @typedef {{ id: number; name: string; slug?: string }} DiscussionCategory
 * @typedef {{ repoId: string; categoryId: string; categoryName: string }} GiscusRepoConfig
 */

function headers() {
  /** @type {Record<string, string>} */
  const result = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) {
    result.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return result;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @param {string} url
 * @param {number} [attempt]
 */
async function githubJson(url, attempt = 0) {
  try {
    await sleep(REQUEST_GAP_MS);
    const res = await fetch(url, {
      headers: headers(),
      signal: AbortSignal.timeout(20_000),
    });
    if ((res.status === 403 || res.status === 429) && attempt < 4) {
      const retryAfter = Number(res.headers.get('retry-after') || 0);
      const delay = Math.max(retryAfter * 1000, 1000 * 2 ** attempt);
      await sleep(delay);
      return githubJson(url, attempt + 1);
    }
    if (!res.ok) {
      if (res.status !== 404) {
        console.warn(`GitHub API ${res.status} for ${url}`);
      }
      return null;
    }
    return res.json();
  } catch (error) {
    console.warn(`GitHub API failed for ${url}:`, error);
    return null;
  }
}

/**
 * @param {DiscussionCategory[]} categories
 */
function pickCategory(categories) {
  const general = categories.find(
    (category) =>
      category.name === 'General' || category.slug?.toLowerCase() === 'general'
  );
  return general ?? categories[0];
}

/**
 * @param {string} repoName
 * @returns {Promise<GiscusRepoConfig | null>}
 */
async function fetchRepoConfig(repoName) {
  const repo = await githubJson(
    `https://api.github.com/repos/${ORG}/${repoName}`
  );
  if (!repo?.has_discussions) {
    return null;
  }

  const discussions = await githubJson(
    `https://api.github.com/repos/${ORG}/${repoName}/discussions?per_page=100`
  );
  if (!Array.isArray(discussions) || discussions.length === 0) {
    return null;
  }

  /** @type {Map<number, DiscussionCategory>} */
  const categories = new Map();
  for (const discussion of discussions) {
    const category = discussion?.category;
    if (category?.id && category.name) {
      categories.set(category.id, category);
    }
  }
  if (categories.size === 0) {
    return null;
  }

  const category = pickCategory([...categories.values()]);
  return {
    repoId: String(repo.id),
    categoryId: String(category.id),
    categoryName: category.name,
  };
}

/**
 * @param {string[]} repoNames
 * @param {number} limit
 */
async function mapPool(repoNames, limit) {
  /** @type {Record<string, GiscusRepoConfig>} */
  const result = {};
  let index = 0;

  async function worker() {
    while (index < repoNames.length) {
      const current = index++;
      const repoName = repoNames[current];
      const config = await fetchRepoConfig(repoName);
      if (config) {
        result[repoName] = config;
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, repoNames.length) }, () => worker())
  );
  return result;
}

async function readRepoNames() {
  /** @type {Set<string>} */
  const names = new Set(EXTRA_REPOS);

  try {
    const content = await fs.readFile(REPOS_LIST, 'utf8');
    for (const line of content.split('\n')) {
      const name = line.trim();
      if (name) names.add(name);
    }
  } catch {
    console.warn(
      `Missing ${REPOS_LIST}; fetching only ${EXTRA_REPOS.join(', ')}`
    );
  }

  return [...names].sort();
}

async function main() {
  if (!process.env.GITHUB_TOKEN) {
    console.warn(
      'GITHUB_TOKEN is not set; discussion lookups may fail for private repos and hit rate limits.'
    );
  }

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const repoNames = await readRepoNames();
  const configs = await mapPool(repoNames, CONCURRENCY);
  await fs.writeFile(OUT_FILE, `${JSON.stringify(configs, null, 2)}\n`);
  console.log(
    `Wrote giscus config for ${Object.keys(configs).length}/${repoNames.length} repos to ${OUT_FILE}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
