'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';

export function LogoutButton() {
  const locale = useLocale();
  const t = useTranslations('nav');

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = `/${locale}/login`;
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleLogout}>
      {t('logout')}
    </Button>
  );
}
