import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getProjectBySlug, getPublications } from '@/lib/supabase/queries';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';
import { PublicationCard } from '@/components/academic/PublicationCard';

const statusVariant = { ongoing: 'info', completed: 'success', planned: 'warning' } as const;

export async function generateMetadata({ params }: { params: { locale: string; slug: string } }): Promise<Metadata> {
  const project = await getProjectBySlug(params.slug);
  if (!project) return {};
  const title = params.locale === 'ar' && project.title_ar ? project.title_ar : project.title_en;
  const desc =
    (params.locale === 'ar' && project.description_ar ? project.description_ar : project.description_en) || '';
  return { title, description: desc.slice(0, 200) };
}

export default async function ProjectDetail({ params }: { params: { locale: string; slug: string } }) {
  const locale = params.locale as Locale;
  const project = await getProjectBySlug(params.slug);
  if (!project) notFound();
  const t = await getTranslations({ locale, namespace: 'projects' });
  const tNav = await getTranslations({ locale, namespace: 'nav' });

  const title = pickLocalized(project, 'title', locale);
  const description = pickLocalized(project, 'description', locale);

  // Related: publications that share any keyword with project description keywords — fallback: empty
  const allPubs = await getPublications();
  const tagSet = new Set((project.description_en || '').toLowerCase().split(/\W+/));
  const related = allPubs
    .filter((p) => (p.keywords || []).some((k) => tagSet.has(k.toLowerCase())))
    .slice(0, 3);

  return (
    <div className="container py-10 md:py-14 max-w-4xl">
      <Link href={`/${locale}/projects`} className="text-sm text-muted-foreground hover:text-secondary inline-flex items-center gap-1 mb-6">
        <ArrowLeft className="h-3.5 w-3.5" />
        {tNav('projects')}
      </Link>
      <div className="flex items-start justify-between gap-3 mb-3">
        <h1>{title}</h1>
        <Badge variant={statusVariant[project.status]}>{t(`status.${project.status}`)}</Badge>
      </div>
      <p className="prose-academic">{description}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 text-sm">
        {project.funding_source && (
          <div><span className="font-medium">{t('labels.funding')}:</span> {project.funding_source}</div>
        )}
        {(project.start_date || project.end_date) && (
          <div>
            <span className="font-medium">{t('labels.dates')}:</span>{' '}
            {project.start_date?.slice(0, 10)} — {project.end_date?.slice(0, 10) || '…'}
          </div>
        )}
        {project.team_members && project.team_members.length > 0 && (
          <div className="sm:col-span-2">
            <span className="font-medium">{t('labels.team')}:</span> {project.team_members.join(', ')}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4">{t('labels.relatedPublications')}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {related.map((p) => <PublicationCard key={p.id} pub={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
