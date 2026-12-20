import Link from 'fumadocs-core/link';
import { Banner } from 'fumadocs-ui/components/banner';

const BANNER_ID = 'hoa-2026-year-in-review';
const YEAR_IN_REVIEW_NEWS_HREF = '/news/year-in-review-2026';

export function YearInReviewBanner() {
  return (
    <Banner
      id={BANNER_ID}
      changeLayout={false}
      height="auto"
      className="min-h-12 py-2 pr-10 leading-relaxed"
    >
      <span className="inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5 break-keep">
        <span className="whitespace-nowrap">
          🎉 HOA 2026 年度回顾新鲜出炉！🎉
        </span>
        <Link
          href={YEAR_IN_REVIEW_NEWS_HREF}
          className="whitespace-nowrap underline underline-offset-2"
        >
          阅读新闻
        </Link>
      </span>
    </Banner>
  );
}
