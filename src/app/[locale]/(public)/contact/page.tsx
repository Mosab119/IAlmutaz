import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ContactForm } from '@/components/academic/ContactForm';
import { getProfile } from '@/lib/supabase/queries';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'contact' });
  return { title: t('title'), description: t('subtitle') };
}

export default async function ContactPage({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const t = await getTranslations({ locale, namespace: 'contact' });
  const profile = await getProfile();

  const office = profile ? pickLocalized(profile, 'office_address', locale) : '';
  const socialLabels = (key: string) => t(`social.${key}`);
  const social = profile?.social || {};

  return (
    <div className="container py-10 md:py-14 max-w-5xl">
      <header className="mb-8">
        <h1>{t('title')}</h1>
        <p className="text-muted-foreground mt-2">{t('subtitle')}</p>
      </header>

      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-5">
          <Card>
            <CardContent className="pt-6 space-y-4">
              {profile?.email && (
                <InfoRow icon={<Mail className="h-4 w-4" />} label={t('email')} value={<a href={`mailto:${profile.email}`} className="text-secondary hover:underline">{profile.email}</a>} />
              )}
              {profile?.phone && (
                <InfoRow icon={<Phone className="h-4 w-4" />} label={t('phone')} value={<a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className="text-secondary hover:underline">{profile.phone}</a>} />
              )}
              {office && (
                <InfoRow icon={<MapPin className="h-4 w-4" />} label={t('office')} value={<span>{office}</span>} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 font-medium mb-3">
                <Globe className="h-4 w-4 text-secondary" />
                Academic & Social
              </div>
              <ul className="space-y-2 text-sm">
                {Object.entries(social).map(([key, url]) =>
                  url ? (
                    <li key={key}>
                      <a href={String(url)} target="_blank" rel="noreferrer" className="text-secondary hover:underline">
                        {socialLabels(key)}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground">{t('responseNote')}</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-secondary mt-0.5">{icon}</div>
      <div>
        <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
        <div className="text-sm">{value}</div>
      </div>
    </div>
  );
}
