import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { StatsRow } from '@/components/academic/StatsRow';
import { PublicationCard } from '@/components/academic/PublicationCard';
import { AchievementCard } from '@/components/academic/AchievementCard';
import {
  getProfile,
  getFeaturedPublications,
  getFeaturedAchievements,
} from '@/lib/supabase/queries';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export default async function HomePage({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const t = await getTranslations({ locale, namespace: 'home' });

  const [profile, featured, achievements] = await Promise.all([
    getProfile(),
    getFeaturedPublications(3),
    getFeaturedAchievements(3),
  ]);

  const fullName = profile
    ? pickLocalized(profile, 'full_name', locale)
    : locale === 'ar' ? 'إبراهيم بن صالح المعتاز' : 'Ibrahim bin Saleh Al-Mutaz';
  const title = profile ? pickLocalized(profile, 'title', locale) : '';
  const affiliation = profile ? pickLocalized(profile, 'affiliation', locale) : '';
  const shortBio = profile ? pickLocalized(profile, 'short_bio', locale) : '';

  return (
    <>
      <section className="bg-surface border-b">
        <div className="container py-14 md:py-20 grid md:grid-cols-[auto_1fr] gap-10 items-center">
          <div className="mx-auto md:mx-0">
            <div className="relative w-40 h-40 md:w-56 md:h-56 rounded-full bg-muted overflow-hidden ring-4 ring-background shadow-md">
              {profile?.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.photo_url} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl font-semibold text-primary">
                  {fullName.split(' ').slice(-1)[0]?.[0] || 'A'}
                </div>
              )}
            </div>
          </div>
          <div className="text-center md:text-start">
            <h1 className="text-3xl md:text-5xl font-bold text-primary">{fullName}</h1>
            {title && <p className="mt-3 text-lg md:text-xl text-secondary">{title}</p>}
            {affiliation && <p className="mt-1 text-muted-foreground">{affiliation}</p>}
            {shortBio && <p className="mt-5 max-w-2xl leading-relaxed text-foreground/90">{shortBio}</p>}
            <div className="mt-6 flex flex-wrap gap-3 justify-center md:justify-start">
              <Button asChild>
                <Link href={`/${locale}/about`}>{t('hero.viewCV')}</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/${locale}/contact`}>{t('hero.contactMe')}</Link>
              </Button>
            </div>
          </div>
        </div>
        {profile && (
          <div className="container pb-10">
            <StatsRow
              publications={profile.stats_publications}
              citations={profile.stats_citations}
              projects={profile.stats_projects}
            />
          </div>
        )}
      </section>

      <section className="container py-14">
        <div className="flex items-end justify-between mb-6">
          <h2>{t('sections.featuredPublications')}</h2>
          <Link href={`/${locale}/publications`} className="text-sm text-secondary hover:underline">
            {t('sections.viewAll')} →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => <PublicationCard key={p.id} pub={p} />)}
        </div>
      </section>

      <section className="bg-surface border-t">
        <div className="container py-14">
          <div className="flex items-end justify-between mb-6">
            <h2>{t('sections.featuredAchievements')}</h2>
            <Link href={`/${locale}/achievements`} className="text-sm text-secondary hover:underline">
              {t('sections.viewAll')} →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {achievements.map((a) => <AchievementCard key={a.id} item={a} />)}
          </div>
        </div>
      </section>
    </>
  );
}
