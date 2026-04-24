'use client';
import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, FileText, Quote, ChevronDown, ChevronUp } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { Publication } from '@/lib/types';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export function PublicationCard({ pub, variant = 'grid' }: { pub: Publication; variant?: 'grid' | 'list' }) {
  const t = useTranslations('publications');
  const locale = useLocale() as Locale;
  const [expanded, setExpanded] = React.useState(false);

  const title = pickLocalized(pub, 'title', locale);
  const abstract = pickLocalized(pub, 'abstract', locale);
  const venue = pub.journal || pub.conference || '';

  return (
    <Card className={variant === 'list' ? 'flex flex-col' : ''}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="flex-1">
            <Link href={`/${locale}/publications/${pub.id}`} className="hover:text-secondary">
              {title}
            </Link>
          </CardTitle>
          <Badge variant="outline">{pub.year}</Badge>
        </div>
        <div className="text-sm text-muted-foreground">{pub.authors.join(', ')}</div>
        {venue && (
          <div className="text-sm italic text-muted-foreground">
            {venue}
            {pub.type && <span className="ms-2">· {t(`types.${pub.type}` as const)}</span>}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {abstract && (
          <div>
            <button
              type="button"
              className="text-sm font-medium text-secondary inline-flex items-center gap-1"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? t('card.hideAbstract') : t('card.abstract')}
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            {expanded && <p className="mt-2 text-sm leading-relaxed">{abstract}</p>}
          </div>
        )}
        {pub.keywords && pub.keywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {pub.keywords.map((k) => (
              <Badge key={k} variant="muted" className="text-xs">{k}</Badge>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-1">
          {pub.doi && (
            <Button asChild variant="outline" size="sm">
              <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noreferrer">
                <ExternalLink className="h-3.5 w-3.5 me-1" />
                {t('card.doi')}
              </a>
            </Button>
          )}
          {pub.pdf_url && (
            <Button asChild variant="outline" size="sm">
              <a href={pub.pdf_url} target="_blank" rel="noreferrer">
                <FileText className="h-3.5 w-3.5 me-1" />
                {t('card.pdf')}
              </a>
            </Button>
          )}
          {pub.bibtex && <BibTeXButton bibtex={pub.bibtex} />}
          {pub.citations_count > 0 && (
            <span className="ms-auto self-center text-xs text-muted-foreground">
              {pub.citations_count} {t('card.citations')}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function BibTeXButton({ bibtex }: { bibtex: string }) {
  const t = useTranslations('publications.card');
  const [copied, setCopied] = React.useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Quote className="h-3.5 w-3.5 me-1" />
          {t('bibtex')}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>BibTeX</DialogTitle>
        </DialogHeader>
        <pre className="max-h-[60vh] overflow-auto rounded bg-muted p-4 text-xs leading-relaxed">
          <code>{bibtex}</code>
        </pre>
        <div className="flex justify-end">
          <Button onClick={onCopy} size="sm">
            {copied ? t('copied') : t('copyBibtex')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
