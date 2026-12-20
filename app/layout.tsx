import { RootProvider } from 'fumadocs-ui/provider/next';
import 'katex/dist/katex.css';
import './global.css';
import { Toaster } from '@/components/ui/sonner';
import Script from 'next/script';
import type { Metadata } from 'next';
import { SearchDialog } from '@/components/search-dialog';
import { YearInReviewBanner } from '@/components/year-in-review-banner';

export const metadata: Metadata = {
  title: 'HITSZ 课程攻略共享计划',
  description:
    'HITSZ OpenAuto(HOA) 汇集 HITSZ 课程攻略、选课经验与复习建议。按年级、专业和学期查找课程攻略，阅读同学分享的笔记与学习心得。',
  metadataBase: new URL('https://hoa.moe'),
  openGraph: {
    images: '/apple-icon.png',
  },
  twitter: {
    card: 'summary',
    images: '/apple-icon.png',
  },
  alternates: {
    canonical: '/',
    types: {
      'application/rss+xml': [
        {
          title: 'HOA 博客',
          url: '/blog/rss.xml',
        },
        {
          title: 'HOA 新闻',
          url: '/news/rss.xml',
        },
      ],
    },
  },
  icons: {
    icon: [
      {
        url: '/icons/favicon-light.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icons/favicon-dark.png',
        media: '(prefers-color-scheme: dark)',
      },
    ],
    apple: '/apple-icon.png',
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <YearInReviewBanner />
        <RootProvider search={{ SearchDialog }}>
          {children}
          <Toaster />
        </RootProvider>
        {process.env.NEXT_PUBLIC_UMAMI_SRC &&
          process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
            <Script
              src={process.env.NEXT_PUBLIC_UMAMI_SRC}
              data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
              strategy="lazyOnload"
            />
          )}
      </body>
    </html>
  );
}
