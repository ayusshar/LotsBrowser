'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

export function LocaleSwitcher() {
  const t = useTranslations('locale');
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.toString();

  function buildHref(targetLocale: string): string {
    const withoutLocale = pathname.replace(/^\/(en|ar)/, '');
    const base = `/${targetLocale}${withoutLocale || '/lots'}`;
    return query ? `${base}?${query}` : base;
  }

  return (
    <nav aria-label="Language switcher" className="flex items-center gap-2 text-sm">
      {(['en', 'ar'] as const).map((l) => (
        <Link
          key={l}
          href={buildHref(l)}
          aria-current={locale === l ? 'page' : undefined}
          className={[
            'rounded px-2 py-1 transition-colors',
            locale === l
              ? 'bg-blue-100 font-medium text-blue-700'
              : 'text-gray-600 hover:bg-gray-100',
          ].join(' ')}
        >
          {t(l)}
        </Link>
      ))}
    </nav>
  );
}
