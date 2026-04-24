import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getPosts } from '@/lib/supabase/queries';
import { pickLocalized, readingTime } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'blog' });
  return { title: t('title') };
}

export default async function BlogIndex({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const t = await getTranslations({ locale, namespace: 'blog' });
  const posts = await getPosts();

  return (
    <div className="container py-10 md:py-14 max-w-4xl">
      <h1 className="mb-8">{t('title')}</h1>
      <div className="grid gap-5">
        {posts.map((post) => {
          const title = pickLocalized(post, 'title', locale);
          const excerpt = pickLocalized(post, 'excerpt', locale);
          const content = pickLocalized(post, 'content', locale);
          const minutes = content ? readingTime(content) : 1;
          const date = post.published_at ? new Date(post.published_at) : new Date(post.created_at);
          return (
            <Card key={post.id}>
              <CardHeader>
                <CardTitle>
                  <Link href={`/${locale}/blog/${post.slug}`} className="hover:text-secondary">{title}</Link>
                </CardTitle>
                <div className="text-xs text-muted-foreground">
                  {date.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  {' · '}
                  {t('readingTime', { minutes })}
                </div>
              </CardHeader>
              <CardContent>
                {excerpt && <p className="text-muted-foreground">{excerpt}</p>}
                {post.tags && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {post.tags.map((t) => <Badge key={t} variant="muted" className="text-xs">{t}</Badge>)}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
