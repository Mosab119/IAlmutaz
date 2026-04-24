import type { Profile, Publication, Post } from './types';
import { siteUrl } from './utils';

export function personJsonLd(profile: Profile) {
  const url = siteUrl();
  const sameAs = Object.values(profile.social || {}).filter(Boolean) as string[];
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.full_name_en,
    alternateName: profile.full_name_ar || undefined,
    jobTitle: profile.title_en || undefined,
    affiliation: profile.affiliation_en
      ? { '@type': 'Organization', name: profile.affiliation_en }
      : undefined,
    email: profile.email || undefined,
    telephone: profile.phone || undefined,
    image: profile.photo_url ? `${url}${profile.photo_url}` : undefined,
    url,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

export function scholarlyArticleJsonLd(p: Publication, locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: locale === 'ar' && p.title_ar ? p.title_ar : p.title_en,
    author: p.authors.map((a) => ({ '@type': 'Person', name: a })),
    datePublished: `${p.year}`,
    isPartOf: p.journal
      ? { '@type': 'Periodical', name: p.journal }
      : p.conference
      ? { '@type': 'Event', name: p.conference }
      : undefined,
    identifier: p.doi ? `doi:${p.doi}` : undefined,
    url: p.doi ? `https://doi.org/${p.doi}` : undefined,
    keywords: p.keywords?.join(', '),
    abstract: locale === 'ar' && p.abstract_ar ? p.abstract_ar : p.abstract_en || undefined,
  };
}

export function blogPostingJsonLd(post: Post, locale: string, authorName: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: locale === 'ar' && post.title_ar ? post.title_ar : post.title_en,
    datePublished: post.published_at || post.created_at,
    author: { '@type': 'Person', name: authorName },
    keywords: post.tags?.join(', '),
    inLanguage: locale,
    url: `${siteUrl()}/${locale}/blog/${post.slug}`,
  };
}
