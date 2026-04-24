import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AchievementsExplorer } from '@/components/academic/AchievementsExplorer';
import { getAchievements } from '@/lib/supabase/queries';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'achievements' });
  return { title: t('title') };
}

export default async function AchievementsPage({ params }: { params: { locale: string } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'achievements' });
  const items = await getAchievements();
  return (
    <div className="container py-10 md:py-14">
      <h1 className="mb-8">{t('title')}</h1>
      <AchievementsExplorer items={items} />
    </div>
  );
}
