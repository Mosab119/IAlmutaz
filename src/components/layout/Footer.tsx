'use client';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';

export function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t bg-surface no-print">
      <div className="container py-10 grid gap-8 md:grid-cols-3 text-sm">
        <div className="space-y-2">
          <p className="text-muted-foreground">{t('madeBy', { year })}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {['home', 'about', 'publications', 'projects'].map((k) => (
            <Link key={k} href={`/${locale}${k === 'home' ? '' : `/${k}`}`} className="text-muted-foreground hover:text-primary">
              {tNav(k)}
            </Link>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {['achievements', 'blog', 'contact'].map((k) => (
            <Link key={k} href={`/${locale}/${k}`} className="text-muted-foreground hover:text-primary">
              {tNav(k)}
            </Link>
          ))}
          <Link href={`/feed.xml`} className="text-muted-foreground hover:text-primary">RSS</Link>
        </div>
      </div>
    </footer>
  );
}
