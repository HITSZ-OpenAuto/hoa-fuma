'use client';

import Link from 'fumadocs-core/link';
import { Banner } from 'fumadocs-ui/components/banner';

const BANNER_ID = 'hoa-2026-year-in-review';
const YEAR_IN_REVIEW_REPORT_HREF = '/reports/HOA-2026-Year-in-Review.pdf';

export function YearInReviewBanner() {
  return (
    <Banner id={BANNER_ID} height="auto" className="min-h-12 py-2.5">
      <p className="text-fd-foreground px-8 leading-snug text-pretty">
        <span className="font-medium">HOA 2026 年度回顾</span>
        <span className="text-fd-muted-foreground hidden sm:inline">
          {' '}
          · 年度贡献报告已发布，
        </span>
        <span className="text-fd-muted-foreground sm:hidden"> 已发布，</span>
        <Link
          href={YEAR_IN_REVIEW_REPORT_HREF}
          className="text-fd-primary font-medium underline underline-offset-2"
        >
          点击查看 PDF
        </Link>
      </p>
    </Banner>
  );
}
