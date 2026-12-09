import Link from 'next/link';
import { cn } from '@/lib/utils';

const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/';
const linkClassName =
  'text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300';

type CourseLicenseCalloutProps = {
  className?: string;
};

export function CourseLicenseCallout({ className }: CourseLicenseCalloutProps) {
  return (
    <div
      className={cn(
        'not-prose my-6 flex overflow-x-auto rounded-lg border border-orange-100 bg-orange-50 py-2 pr-4 text-sm leading-7 text-orange-800 dark:border-orange-400/30 dark:bg-orange-400/20 dark:text-orange-300',
        className
      )}
    >
      <div className="min-w-0 flex-1 pl-3">
        ©{' '}
        <Link href="/copyright" className={linkClassName}>
          版权声明
        </Link>
        ：课程资料受{' '}
        <a
          href={LICENSE_URL}
          target="_blank"
          rel="license noopener noreferrer"
          className={linkClassName}
        >
          CC BY-NC-SA 4.0
        </a>{' '}
        保护。
      </div>
    </div>
  );
}
