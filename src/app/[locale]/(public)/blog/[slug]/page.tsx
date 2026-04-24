import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { JsonLd } from '@/components/seo/JsonLd';
import { ShareButtons } from '@/components/blog/ShareButtons';
import { getPostBySlug, getProfile } from '@/lib/supabase/queries';
import { renderMarkdown } from '@/lib/markdown';
import { blogPostingJsonLd } from '@/lib/schema-org';
import { pickLocalized, readingTime, siteUrl } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return {};
  const title = params.locale === 'ar' && post.title_ar ? post.title_ar : post.title_en;
  const description =
    (params.locale === 'ar' && post.excerpt_ar ? post.excerpt_ar : post.excerpt_en) || '';
  return {
    title,
    description,
    openGraph: { title, description, type: 'article' },
  };
}

export default async function BlogPost({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = params.locale as Locale;
  const [post, profile] = await Promise.all([getPostBySlug(params.slug), getProfile()]);
  if (!post || !post.published) notFound();
  const t = await getTranslations({ locale, namespace: 'blog' });
  const tNav = await getTranslations({ locale, namespace: 'nav' });

  const title = pickLocalized(post, 'title', locale);
  const content = pickLocalized(post, 'content', locale);
  const { html, toc } = renderMarkdown(content);
  const minutes = readingTime(content);
  const date = post.published_at ? new Date(post.published_at) : new Date(post.created_at);
  const url = `${siteUrl()}/${locale}/blog/${post.slug}`;
  const authorName = profile?.full_name_en || 'Ibrahim bin Saleh Al-Mutaz';

  return (
    <article className="container py-10 md:py-14 max-w-3xl">
      <Link
        href={`/${locale}/blog`}
        className="text-sm text-muted-foreground hover:text-secondary inline-flex items-center gap-1 mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {tNav('blog')}
      </Link>
      <h1 className="mb-3">{title}</h1>
      <div className="text-sm text-muted-foreground mb-6">
        {t('publishedOn', {
          date: date.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
        })}
        {' · '}
        {t('readingTime', { minutes })}
      </div>

      {post.tags && (
        <div className="flex flex-wrap gap-1.5 mb-6">
          {post.tags.map((tag) => <Badge key={tag} variant="muted">{tag}</Badge>)}
        </div>
      )}

      <div className="grid md:grid-cols-[1fr_200px] gap-10">
        <div className="prose-academic" dangerouslySetInnerHTML={{ __html: html }} />
        {toc.length > 0 && (
          <aside className="no-print md:sticky md:top-20 self-start text-sm">
            <div className="font-medium mb-2">{t('toc')}</div>
            <ul className="space-y-1.5 border-s ps-3">
              {toc.map((it) => (
                <li key={it.id} className={it.level === 3 ? 'ps-3' : ''}>
                  <a href={`#${it.id}`} className="text-muted-foreground hover:text-secondary">
                    {it.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      <div className="mt-10 pt-6 border-t">
        <ShareButtons url={url} title={title} />
      </div>

      <JsonLd data={blogPostingJsonLd(post, locale, authorName)} />
    </article>
  );
}
