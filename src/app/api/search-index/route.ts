import { NextResponse } from 'next/server';
import { getPublications, getProjects, getPosts } from '@/lib/supabase/queries';

export const revalidate = 60;

export async function GET() {
  const [publications, projects, posts] = await Promise.all([
    getPublications(),
    getProjects(),
    getPosts(true),
  ]);
  return NextResponse.json(
    {
      publications: publications.map((p) => ({
        id: p.id,
        title_en: p.title_en,
        title_ar: p.title_ar,
        authors: p.authors,
        year: p.year,
        keywords: p.keywords,
      })),
      projects: projects.map((p) => ({
        id: p.id,
        slug: p.slug,
        title_en: p.title_en,
        title_ar: p.title_ar,
        funding_source: p.funding_source,
      })),
      posts: posts.map((p) => ({
        id: p.id,
        slug: p.slug,
        title_en: p.title_en,
        title_ar: p.title_ar,
        excerpt_en: p.excerpt_en,
        excerpt_ar: p.excerpt_ar,
      })),
    },
    { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=300' } }
  );
}
