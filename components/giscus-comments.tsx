'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef } from 'react';
import { GITHUB_ORG } from '@/lib/constants';

type GiscusCommentsProps = {
  repoName: string;
  repoId: string;
  categoryId: string;
  categoryName: string;
  term: string;
};

function giscusTheme(resolvedTheme: string | undefined): string {
  return resolvedTheme === 'dark' ? 'dark' : 'light';
}

export function GiscusComments({
  repoName,
  repoId,
  categoryId,
  categoryName,
  term,
}: GiscusCommentsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.setAttribute('data-repo', `${GITHUB_ORG}/${repoName}`);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', categoryName);
    script.setAttribute('data-category-id', categoryId);
    // Migrated v2 threads keep the old pathname SHA1 in the body; match by title instead.
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-strict', '0');
    script.setAttribute('data-term', term);
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'bottom');
    script.setAttribute('data-theme', giscusTheme(resolvedTheme));
    script.setAttribute('data-lang', 'zh-CN');
    script.setAttribute('data-loading', 'lazy');
    script.crossOrigin = 'anonymous';
    script.async = true;
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [resolvedTheme, repoName, repoId, categoryId, categoryName, term]);

  return <div ref={containerRef} className="not-prose giscus mt-8" />;
}
