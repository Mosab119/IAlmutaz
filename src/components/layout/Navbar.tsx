'use client';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '', key: 'home' },
  { href: '/about', key: 'about' },
  { href: '/publications', key: 'publications' },
  { href: '/projects', key: 'projects' },
  { href: '/achievements', key: 'achievements' },
  { href: '/blog', key: 'blog' },
  { href: '/contact', key: 'contact' },
] as const;

export function Navbar({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const t = useTranslations('nav');
  const tMeta = useTranslations('meta');
  const locale = useLocale();
  const pathname = usePathname();
  const isActive = (href: string) => {
    const full = `/${locale}${href}`;
    if (href === '') return pathname === `/${locale}` || pathname === full;
    return pathname === full || pathname?.startsWith(full + '/');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between gap-2">
        <Link href={`/${locale}`} className="font-semibold text-primary whitespace-nowrap shrink-0">
          {tMeta('siteName')}
        </Link>
        <nav className="flex items-center gap-0.5 overflow-x-auto no-scrollbar flex-1 mx-2">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={`/${locale}${item.href}`}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors hover:text-primary',
                isActive(item.href) ? 'text-primary font-medium' : 'text-muted-foreground'
              )}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 shrink-0">
          {onOpenSearch && (
            <Button variant="ghost" size="icon" onClick={onOpenSearch} aria-label={t('search')}>
              <Search className="h-4 w-4" />
            </Button>
          )}
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
