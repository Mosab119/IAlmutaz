import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/utils';
import { locales } from '@/lib/i18n';
import { getPublications, getProjects, getPosts } from '@/lib/supabase/queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  const [pubs, projects, posts] = await Promise.all([
    getPublications(),
    getProjects(),
    getPosts(true),
  ]);

  const staticPaths = ['', '/about', '/publications', '/projects', '/achievements', '/blog', '/contact'];

  const statics: MetadataRoute.Sitemap = staticPaths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: path === '' ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])),
      },
    }))
  );

  const pubPages: MetadataRoute.Sitemap = pubs.flatMap((p) =>
    locales.map((locale) => ({
      url: `${base}/${locale}/publications/${p.id}`,
      lastModified: new Date(p.created_at),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    }))
  );

  const projPages: MetadataRoute.Sitemap = projects.flatMap((p) =>
    locales.map((locale) => ({
      url: `${base}/${locale}/projects/${p.slug}`,
      lastModified: new Date(p.created_at),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }))
  );

  const postPages: MetadataRoute.Sitemap = posts.flatMap((p) =>
    locales.map((locale) => ({
      url: `${base}/${locale}/blog/${p.slug}`,
      lastModified: new Date(p.published_at || p.created_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  );

  return [...statics, ...pubPages, ...projPages, ...postPages];
}
