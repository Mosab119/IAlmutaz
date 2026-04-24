'use client';
import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { GraduationCap, Briefcase, Users } from 'lucide-react';
import type { TimelineEntry } from '@/lib/types';
import type { Locale } from '@/lib/i18n';

const icons = {
  education: GraduationCap,
  position: Briefcase,
  affiliation: Users,
} as const;

export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  const t = useTranslations('about.timelineTypes');
  const locale = useLocale() as Locale;

  const groups: Record<TimelineEntry['type'], TimelineEntry[]> = {
    education: [],
    position: [],
    affiliation: [],
  };
  for (const e of entries) groups[e.type]?.push(e);

  return (
    <div className="space-y-8">
      {(['education', 'position', 'affiliation'] as const).map((type) => {
        const items = groups[type];
        if (!items?.length) return null;
        const Icon = icons[type];
        return (
          <div key={type}>
            <h3 className="flex items-center gap-2 text-lg font-semibold mb-4">
              <Icon className="h-5 w-5 text-secondary" />
              {t(type)}
            </h3>
            <ol className="relative border-s-2 border-border ps-6 space-y-5">
              {items.map((it, i) => (
                <li key={i} className="relative">
                  <span className="absolute -start-[33px] top-1 h-3 w-3 rounded-full bg-secondary ring-4 ring-background" />
                  <div className="text-sm text-muted-foreground">{it.year}</div>
                  <div className="font-medium">
                    {locale === 'ar' && it.title_ar ? it.title_ar : it.title_en}
                  </div>
                  {it.organization && <div className="text-sm text-muted-foreground">{it.organization}</div>}
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
