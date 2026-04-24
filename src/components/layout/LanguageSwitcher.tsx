'use client';
import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { locales } from '@/lib/i18n';

export function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('nav');

  const next = locales.find((l) => l !== locale) || 'en';

  const onToggle = () => {
    if (!pathname) return;
    const segments = pathname.split('/');
    // segments[0] is '' ; segments[1] should be current locale
    if (locales.includes(segments[1] as (typeof locales)[number])) {
      segments[1] = next;
    } else {
      segments.splice(1, 0, next);
    }
    router.push(segments.join('/') || `/${next}`);
  };

  return (
    <Button variant="ghost" size="sm" onClick={onToggle} aria-label="Switch language">
      <Languages className="h-4 w-4 me-2" />
      <span>{t('switchLanguage')}</span>
    </Button>
  );
}
