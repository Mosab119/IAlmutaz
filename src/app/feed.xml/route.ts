import { Feed } from 'feed';
import { getPosts, getProfile } from '@/lib/supabase/queries';
import { siteUrl } from '@/lib/utils';

export const revalidate = 3600;

export async function GET() {
  const base = siteUrl();
  const [posts, profile] = await Promise.all([getPosts(true), getProfile()]);

  const feed = new Feed({
    title: profile?.full_name_en || 'Ibrahim bin Saleh Al-Mutaz',
    description: profile?.short_bio_en || 'Academic blog',
    id: base,
    link: base,
    language: 'en',
    copyright: `© ${new Date().getFullYear()} ${profile?.full_name_en || 'Ibrahim bin Saleh Al-Mutaz'}`,
    author: {
      name: profile?.full_name_en || 'Ibrahim bin Saleh Al-Mutaz',
      email: profile?.email || '',
    },
  });

  for (const post of posts) {
    feed.addItem({
      title: post.title_en,
      id: `${base}/en/blog/${post.slug}`,
      link: `${base}/en/blog/${post.slug}`,
      description: post.excerpt_en || '',
      content: post.content_en || '',
      date: new Date(post.published_at || post.created_at),
      category: (post.tags || []).map((t) => ({ name: t })),
    });
  }

  return new Response(feed.atom1(), {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
      'Cache-Control': 's-maxage=3600, stale-while-revalidate=7200',
    },
  });
}
