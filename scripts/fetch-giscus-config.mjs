#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const ORG = 'HITSZ-OpenAuto';
const EXTRA_REPOS = ['hoa-blog', 'hoa-news', 'hoa-fuma'];
const OUT_FILE = path.join(process.cwd(), 'lib/data/giscus-repos.json');
const REPOS_LIST = path.join(process.cwd(), 'lib/data/repos_list.txt');
const BATCH_SIZE = 12;
const REQUEST_GAP_MS = 200;

/**
 * @typedef {{ id: string; name: string; slug: string }} GraphqlCategory
 * @typedef {{ repoId: string; categoryId: string; categoryName: string }} GiscusRepoConfig
 */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @param {string} query
 * @param {number} [attempt]
 */
async function githubGraphql(query, attempt = 0) {
  if (!process.env.GITHUB_TOKEN) {
    return null;
  }

  try {
    await sleep(REQUEST_GAP_MS);
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(30_000),
    });

    if ((res.status === 403 || res.status === 429) && attempt < 4) {
      const retryAfter = Number(res.headers.get('retry-after') || 0);
      const delay = Math.max(retryAfter * 1000, 1000 * 2 ** attempt);
      await sleep(delay);
      return githubGraphql(query, attempt + 1);
    }

    const payload = await res.json();
    if (payload.errors?.length) {
      console.warn(
        'GraphQL errors:',
        payload.errors.map((e) => e.message).join('; ')
      );
    }
    if (!res.ok) {
      console.warn(`GraphQL HTTP ${res.status}`);
      return null;
    }
    return payload.data ?? null;
  } catch (error) {
    console.warn('GraphQL request failed:', error);
    return null;
  }
}

/**
 * @param {GraphqlCategory[]} categories
 */
function pickCategory(categories) {
  const general = categories.find(
    (category) =>
      category.name === 'General' || category.slug?.toLowerCase() === 'general'
  );
  return general ?? categories[0];
}

/**
 * @param {string} name
 */
function escapeGraphqlString(name) {
  return name.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/**
 * @param {string[]} repoNames
 */
function buildBatchQuery(repoNames) {
  const fields = repoNames
    .map(
      (name, index) => `
    repo_${index}: repository(owner: "${ORG}", name: "${escapeGraphqlString(name)}") {
      id
      hasDiscussionsEnabled
      discussionCategories(first: 20) {
        nodes {
          id
          name
          slug
        }
      }
    }`
    )
    .join('\n');

  return `query GiscusRepoConfig {${fields}\n}`;
}

/**
 * @param {string[]} repoNames
 * @returns {Promise<Record<string, GiscusRepoConfig>>}
 */
async function fetchRepoBatch(repoNames) {
  /** @type {Record<string, GiscusRepoConfig>} */
  const configs = {};
  const data = await githubGraphql(buildBatchQuery(repoNames));
  if (!data) {
    return configs;
  }

  for (let index = 0; index < repoNames.length; index++) {
    const repoName = repoNames[index];
    const repo = data[`repo_${index}`];
    if (!repo?.hasDiscussionsEnabled) {
      continue;
    }

    const nodes = repo.discussionCategories?.nodes;
    if (!Array.isArray(nodes) || nodes.length === 0) {
      continue;
    }

    const category = pickCategory(nodes);
    if (!repo.id || !category?.id) {
      continue;
    }

    configs[repoName] = {
      repoId: repo.id,
      categoryId: category.id,
      categoryName: category.name,
    };
  }

  return configs;
}

/**
 * @param {string[]} repoNames
 */
async function fetchAllConfigs(repoNames) {
  /** @type {Record<string, GiscusRepoConfig>} */
  const result = {};

  for (let offset = 0; offset < repoNames.length; offset += BATCH_SIZE) {
    const batch = repoNames.slice(offset, offset + BATCH_SIZE);
    const configs = await fetchRepoBatch(batch);
    Object.assign(result, configs);
  }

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
      'GITHUB_TOKEN is not set; cannot resolve GraphQL node ids for giscus.'
    );
  }

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  const repoNames = await readRepoNames();
  const configs = await fetchAllConfigs(repoNames);
  await fs.writeFile(OUT_FILE, `${JSON.stringify(configs, null, 2)}\n`);
  console.log(
    `Wrote giscus config for ${Object.keys(configs).length}/${repoNames.length} repos to ${OUT_FILE}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
