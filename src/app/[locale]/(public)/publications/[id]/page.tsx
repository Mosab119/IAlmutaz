import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ExternalLink, FileText, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { JsonLd } from '@/components/seo/JsonLd';
import { getPublicationById } from '@/lib/supabase/queries';
import { scholarlyArticleJsonLd } from '@/lib/schema-org';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; id: string };
}): Promise<Metadata> {
  const pub = await getPublicationById(params.id);
  if (!pub) return {};
  const title = params.locale === 'ar' && pub.title_ar ? pub.title_ar : pub.title_en;
  const description =
    (params.locale === 'ar' && pub.abstract_ar ? pub.abstract_ar : pub.abstract_en) || '';
  return { title, description: description.slice(0, 200) };
}

export default async function PublicationDetail({
  params,
}: {
  params: { locale: string; id: string };
}) {
  const locale = params.locale as Locale;
  const pub = await getPublicationById(params.id);
  if (!pub) notFound();
  const t = await getTranslations({ locale, namespace: 'publications' });

  const title = pickLocalized(pub, 'title', locale);
  const abstract = pickLocalized(pub, 'abstract', locale);
  const venue = pub.journal || pub.conference;

  return (
    <article className="container py-10 md:py-14 max-w-3xl">
      <Link href={`/${locale}/publications`} className="text-sm text-muted-foreground hover:text-secondary inline-flex items-center gap-1 mb-6">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('title')}
      </Link>
      <h1 className="mb-3">{title}</h1>
      <div className="text-muted-foreground">{pub.authors.join(', ')}</div>
      {venue && (
        <div className="italic text-muted-foreground mt-1">
          {venue} · {pub.year} · {t(`types.${pub.type}` as const)}
        </div>
      )}

      {abstract && (
        <section className="mt-8">
          <h2 className="mb-2">{t('card.abstract')}</h2>
          <p className="prose-academic">{abstract}</p>
        </section>
      )}

      {pub.keywords && pub.keywords.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-6">
          {pub.keywords.map((k) => <Badge key={k} variant="muted">{k}</Badge>)}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-8">
        {pub.doi && (
          <Button asChild variant="outline">
            <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4 me-2" />{t('card.doi')}
            </a>
          </Button>
        )}
        {pub.pdf_url && (
          <Button asChild variant="outline">
            <a href={pub.pdf_url} target="_blank" rel="noreferrer">
              <FileText className="h-4 w-4 me-2" />{t('card.pdf')}
            </a>
          </Button>
        )}
      </div>

      {pub.bibtex && (
        <section className="mt-10">
          <h2 className="mb-2">BibTeX</h2>
          <pre className="rounded bg-muted p-4 text-xs overflow-auto leading-relaxed"><code>{pub.bibtex}</code></pre>
        </section>
      )}

      <JsonLd data={scholarlyArticleJsonLd(pub, locale)} />
    </article>
  );
}
