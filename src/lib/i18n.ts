import { getRequestConfig } from 'next-intl/server';
import { locales, defaultLocale } from './locale-config';

export { locales, defaultLocale, isRtl } from './locale-config';
export type { Locale } from './locale-config';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !locales.includes(locale as (typeof locales)[number])) {
    locale = defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
