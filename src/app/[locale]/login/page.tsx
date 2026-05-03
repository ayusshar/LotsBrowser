'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';

// stub login - two buttons to switch between mock users (full / readonly)
export default function LoginPage() {
  const t = useTranslations('login');
  const locale = useLocale();
  const [loading, setLoading] = useState<string | null>(null);

  async function signIn(userId: 'user-full' | 'user-readonly') {
    setLoading(userId);
    try {
      await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      window.location.href = `/${locale}/lots`;
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="mx-auto max-w-sm pt-16">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">{t('title')}</h1>

      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-1 font-semibold text-gray-900">{t('fullUser')}</p>
          <p className="mb-4 text-sm text-gray-500">{t('fullUserDesc')}</p>
          <Button
            onClick={() => signIn('user-full')}
            loading={loading === 'user-full'}
            className="w-full"
          >
            {t('fullUser')}
          </Button>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-1 font-semibold text-gray-900">{t('readonlyUser')}</p>
          <p className="mb-4 text-sm text-gray-500">{t('readonlyUserDesc')}</p>
          <Button
            variant="secondary"
            onClick={() => signIn('user-readonly')}
            loading={loading === 'user-readonly'}
            className="w-full"
          >
            {t('readonlyUser')}
          </Button>
        </div>
      </div>
    </div>
  );
}
