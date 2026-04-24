'use client';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Project } from '@/lib/types';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

const statusVariant = {
  ongoing: 'info',
  completed: 'success',
  planned: 'warning',
} as const;

export function ProjectCard({ project }: { project: Project }) {
  const t = useTranslations('projects');
  const locale = useLocale() as Locale;
  const title = pickLocalized(project, 'title', locale);
  const description = pickLocalized(project, 'description', locale);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle>
            <Link href={`/${locale}/projects/${project.slug}`} className="hover:text-secondary">
              {title}
            </Link>
          </CardTitle>
          <Badge variant={statusVariant[project.status]}>{t(`status.${project.status}`)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {description && <p className="text-sm text-muted-foreground line-clamp-3">{description}</p>}
        <div className="text-xs text-muted-foreground space-y-1">
          {project.funding_source && <div><span className="font-medium">{t('labels.funding')}:</span> {project.funding_source}</div>}
          {(project.start_date || project.end_date) && (
            <div>
              <span className="font-medium">{t('labels.dates')}:</span>{' '}
              {project.start_date?.slice(0, 7)} — {project.end_date?.slice(0, 7) || '…'}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
