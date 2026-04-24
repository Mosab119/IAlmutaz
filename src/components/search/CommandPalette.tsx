'use client';
import * as React from 'react';
import { Command } from 'cmdk';
import Fuse from 'fuse.js';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Search, FileText, FolderKanban, BookOpen } from 'lucide-react';
import type { Publication, Project, Post } from '@/lib/types';
import type { Locale } from '@/lib/i18n';

interface IndexPayload {
  publications: Publication[];
  projects: Project[];
  posts: Post[];
}

type Item =
  | { kind: 'publication'; id: string; title: string; subtitle: string }
  | { kind: 'project'; slug: string; title: string; subtitle: string }
  | { kind: 'post'; slug: string; title: string; subtitle: string };

export function CommandPalette() {
  const t = useTranslations('nav');
  const locale = useLocale() as Locale;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [data, setData] = React.useState<IndexPayload | null>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  React.useEffect(() => {
    if (open && !data) {
      fetch('/api/search-index')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setData(d))
        .catch(() => {});
    }
  }, [open, data]);

  const items = React.useMemo<Item[]>(() => {
    if (!data) return [];
    const tLang = (en: string | null, ar: string | null) => (locale === 'ar' && ar ? ar : en) || '';
    return [
      ...data.publications.map<Item>((p) => ({
        kind: 'publication',
        id: p.id,
        title: tLang(p.title_en, p.title_ar),
        subtitle: [p.authors.join(', '), p.year].filter(Boolean).join(' · '),
      })),
      ...data.projects.map<Item>((p) => ({
        kind: 'project',
        slug: p.slug,
        title: tLang(p.title_en, p.title_ar),
        subtitle: p.funding_source || '',
      })),
      ...data.posts.map<Item>((p) => ({
        kind: 'post',
        slug: p.slug,
        title: tLang(p.title_en, p.title_ar),
        subtitle: tLang(p.excerpt_en, p.excerpt_ar),
      })),
    ];
  }, [data, locale]);

  const fuse = React.useMemo(
    () => new Fuse(items, { keys: ['title', 'subtitle'], threshold: 0.35, ignoreLocation: true }),
    [items]
  );

  const results = query.trim() ? fuse.search(query).map((r) => r.item) : items.slice(0, 12);

  const groupBy = <T extends Item>(arr: T[], kind: Item['kind']) => arr.filter((i) => i.kind === kind);

  if (!open) {
    return (
      <button
        className="fixed bottom-4 end-4 md:hidden z-40 rounded-full bg-primary text-primary-foreground p-3 shadow-lg"
        onClick={() => setOpen(true)}
        aria-label={t('search')}
      >
        <Search className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <div
        className="fixed left-1/2 top-24 w-[90%] max-w-xl -translate-x-1/2 rounded-lg border bg-popover shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={false} className="flex flex-col">
          <div className="flex items-center border-b px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder={t('searchPlaceholder')}
              className="flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            <kbd className="text-[10px] text-muted-foreground">ESC</kbd>
          </div>
          <Command.List className="max-h-[60vh] overflow-auto p-2">
            {results.length === 0 && <Command.Empty className="p-6 text-center text-sm text-muted-foreground">No results</Command.Empty>}
            <ResultGroup heading="Publications" icon={FileText} items={groupBy(results, 'publication')} onSelect={() => setOpen(false)} locale={locale} />
            <ResultGroup heading="Projects" icon={FolderKanban} items={groupBy(results, 'project')} onSelect={() => setOpen(false)} locale={locale} />
            <ResultGroup heading="Posts" icon={BookOpen} items={groupBy(results, 'post')} onSelect={() => setOpen(false)} locale={locale} />
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function ResultGroup({
  heading,
  icon: Icon,
  items,
  onSelect,
  locale,
}: {
  heading: string;
  icon: React.ComponentType<{ className?: string }>;
  items: Item[];
  onSelect: () => void;
  locale: Locale;
}) {
  if (!items.length) return null;
  return (
    <Command.Group heading={heading} className="text-xs text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
      {items.map((it) => {
        const href =
          it.kind === 'publication'
            ? `/${locale}/publications/${it.id}`
            : it.kind === 'project'
            ? `/${locale}/projects/${it.slug}`
            : `/${locale}/blog/${it.slug}`;
        const key = it.kind === 'publication' ? it.id : it.slug;
        return (
          <Command.Item key={`${it.kind}-${key}`} value={`${it.kind}-${key}-${it.title}`} asChild>
            <Link
              href={href}
              onClick={onSelect}
              className="flex items-start gap-3 rounded-md px-2 py-2 aria-selected:bg-accent/10 cursor-pointer"
            >
              <Icon className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div className="min-w-0">
                <div className="text-sm text-foreground truncate">{it.title}</div>
                {it.subtitle && <div className="text-xs text-muted-foreground truncate">{it.subtitle}</div>}
              </div>
            </Link>
          </Command.Item>
        );
      })}
    </Command.Group>
  );
}
