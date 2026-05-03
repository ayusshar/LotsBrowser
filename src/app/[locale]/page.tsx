import { setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/lib/session';

type Props = { params: Promise<{ locale: string }> };

export default async function LocaleRootPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const cookieStore = await cookies();
  const isLoggedIn = !!cookieStore.get(SESSION_COOKIE);

  redirect(isLoggedIn ? `/${locale}/lots` : `/${locale}/login`);
}
