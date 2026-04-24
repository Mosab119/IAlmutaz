'use client';
import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LayoutGrid, List, X } from 'lucide-react';
import { PublicationCard } from './PublicationCard';
import type { Publication, PublicationType } from '@/lib/types';

const ALL = '__all__';

export function PublicationFilters({ publications }: { publications: Publication[] }) {
  const t = useTranslations('publications');
  const [q, setQ] = React.useState('');
  const [year, setYear] = React.useState<string>(ALL);
  const [type, setType] = React.useState<string>(ALL);
  const [tag, setTag] = React.useState<string>(ALL);
  const [view, setView] = React.useState<'grid' | 'list'>('grid');

  const years = Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => b - a);
  const types: PublicationType[] = ['journal', 'conference', 'preprint', 'book_chapter'];
  const tags = Array.from(new Set(publications.flatMap((p) => p.keywords || []))).sort();

  const filtered = publications.filter((p) => {
    if (year !== ALL && String(p.year) !== year) return false;
    if (type !== ALL && p.type !== type) return false;
    if (tag !== ALL && !(p.keywords || []).includes(tag)) return false;
    if (q) {
      const hay = [p.title_en, p.title_ar, p.abstract_en, p.abstract_ar, p.journal, p.conference, ...(p.keywords || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  const hasActive = q || year !== ALL || type !== ALL || tag !== ALL;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]">
        <Input placeholder={t('filters.search')} value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="md:w-32"><SelectValue placeholder={t('filters.year')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filters.all')}</SelectItem>
            {years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="md:w-40"><SelectValue placeholder={t('filters.type')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filters.all')}</SelectItem>
            {types.map((ty) => <SelectItem key={ty} value={ty}>{t(`types.${ty}` as const)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={tag} onValueChange={setTag}>
          <SelectTrigger className="md:w-44"><SelectValue placeholder={t('filters.tag')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('filters.all')}</SelectItem>
            {tags.map((tg) => <SelectItem key={tg} value={tg}>{tg}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex gap-1">
          <Button variant={view === 'grid' ? 'default' : 'outline'} size="icon" onClick={() => setView('grid')} aria-label="Grid view">
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button variant={view === 'list' ? 'default' : 'outline'} size="icon" onClick={() => setView('list')} aria-label="List view">
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {hasActive && (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => { setQ(''); setYear(ALL); setType(ALL); setTag(ALL); }}>
            <X className="h-3.5 w-3.5 me-1" />
            {t('filters.clear')}
          </Button>
          <Badge variant="muted">{filtered.length} / {publications.length}</Badge>
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">{t('empty')}</p>
      ) : (
        <div className={view === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'flex flex-col gap-4'}>
          {filtered.map((p) => <PublicationCard key={p.id} pub={p} variant={view} />)}
        </div>
      )}
    </div>
  );
}
