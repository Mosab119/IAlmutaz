import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PublicationFilters } from '@/components/academic/PublicationFilters';
import { getPublications } from '@/lib/supabase/queries';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'publications' });
  return { title: t('title') };
}

export default async function PublicationsPage({ params }: { params: { locale: string } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'publications' });
  const publications = await getPublications();
  return (
    <div className="container py-10 md:py-14">
      <h1 className="mb-8">{t('title')}</h1>
      <PublicationFilters publications={publications} />
    </div>
  );
}
