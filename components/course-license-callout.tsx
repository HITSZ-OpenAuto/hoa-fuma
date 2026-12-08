import { cn } from '@/lib/utils';

const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/';
const LICENSE_LABEL = '知识共享署名-非商业性使用-相同方式共享 4.0 国际许可协议';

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
        © 版权声明：{' '}
        <a
          href={LICENSE_URL}
          target="_blank"
          rel="license noopener noreferrer"
          className="text-blue-600 underline underline-offset-2 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {LICENSE_LABEL}
        </a>
      </div>
    </div>
  );
}
