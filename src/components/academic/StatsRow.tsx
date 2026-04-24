'use client';
import { useTranslations } from 'next-intl';

export function StatsRow({
  publications,
  citations,
  projects,
}: {
  publications: number;
  citations: number;
  projects: number;
}) {
  const t = useTranslations('home.stats');
  const items = [
    { value: publications, label: t('publications') },
    { value: citations, label: t('citations') },
    { value: projects, label: t('projects') },
  ];
  return (
    <div className="grid grid-cols-3 gap-4 md:gap-8 py-6 border-y">
      {items.map((it) => (
        <div key={it.label} className="text-center">
          <div className="text-3xl md:text-4xl font-bold text-primary tabular-nums">
            {it.value.toLocaleString()}
          </div>
          <div className="mt-1 text-xs md:text-sm text-muted-foreground uppercase tracking-wide">
            {it.label}
          </div>
        </div>
      ))}
    </div>
  );
}
