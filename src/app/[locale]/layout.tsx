import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Providers } from '../providers';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { LogoutButton } from '@/components/LogoutButton';
import { PageTransition } from '@/components/PageTransition';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/lib/session';

const LOCALES = ['en', 'ar'] as const;
type Locale = (typeof LOCALES)[number];

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!LOCALES.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const cookieStore = await cookies();
  const isLoggedIn = !!cookieStore.get(SESSION_COOKIE);

  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={dir}>
      <body>
        <NextIntlClientProvider key={locale} locale={locale} messages={messages}>
          <Providers>
            <header className="sticky top-0 z-30 border-b border-gray-200 bg-white px-4 py-3 shadow-sm">
              <div className="mx-auto flex max-w-7xl items-center justify-between">
                <Link
                  href={`/${locale}/lots`}
                  className="text-lg font-bold text-blue-700 hover:text-blue-800"
                >
                  LotsBrowser
                </Link>
                <div className="flex items-center gap-4">
                  <LocaleSwitcher />
                  {isLoggedIn && <LogoutButton />}
                </div>
              </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8">
              <PageTransition>{children}</PageTransition>
            </main>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
