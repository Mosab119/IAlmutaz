import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Timeline } from '@/components/academic/Timeline';
import { TagChip } from '@/components/academic/TagChip';
import { PrintButton } from '@/components/academic/PrintButton';
import { getProfile } from '@/lib/supabase/queries';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'about' });
  return { title: t('title') };
}

export default async function AboutPage({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const t = await getTranslations({ locale, namespace: 'about' });
  const profile = await getProfile();
  if (!profile) return null;

  const bio = pickLocalized(profile, 'bio', locale);
  const fullName = pickLocalized(profile, 'full_name', locale);
  const title = pickLocalized(profile, 'title', locale);
  const affiliation = pickLocalized(profile, 'affiliation', locale);

  return (
    <div className="container py-10 md:py-14 max-w-4xl">
      <header className="mb-8">
        <h1>{fullName}</h1>
        {title && <p className="text-lg text-secondary mt-1">{title}</p>}
        {affiliation && <p className="text-muted-foreground">{affiliation}</p>}
        <div className="flex flex-wrap gap-2 mt-4 no-print">
          {profile.cv_url && (
            <Button asChild>
              <a href={profile.cv_url} download>
                <Download className="h-4 w-4 me-2" />
                {t('downloadCV')}
              </a>
            </Button>
          )}
          <PrintButton label={t('print')} />
        </div>
      </header>

      <section className="mb-12">
        <h2 className="mb-3">{t('biography')}</h2>
        <div className="prose-academic">
          {bio.split('\n').map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </section>

      <section className="mb-12">
        <h2 className="mb-6">{t('timeline')}</h2>
        <Timeline entries={profile.timeline} />
      </section>

      {profile.skills?.length > 0 && (
        <section>
          <h2 className="mb-4">{t('skills')}</h2>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((s) => <TagChip key={s} label={s} />)}
          </div>
        </section>
      )}
    </div>
  );
}
