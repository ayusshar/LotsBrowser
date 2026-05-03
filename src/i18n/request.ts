import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

// static imports - template literal imports are not statically analysable
const messageLoaders = {
  en: () => import('../../messages/en.json').then((m) => m.default),
  ar: () => import('../../messages/ar.json').then((m) => m.default),
} as const;

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as 'en' | 'ar')) {
    locale = routing.defaultLocale;
  }

  const messages = await messageLoaders[locale as 'en' | 'ar']();

  return { locale, messages };
});
