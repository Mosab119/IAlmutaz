import { createClient } from './server';
import type {
  Publication,
  Project,
  Achievement,
  Post,
  Profile,
  ContactSubmission,
} from '@/lib/types';

export async function getProfile(): Promise<Profile | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.from('profile').select('*').eq('id', 1).maybeSingle();
  return (data as Profile) ?? null;
}

export async function getPublications(): Promise<Publication[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('publications')
    .select('*')
    .order('year', { ascending: false })
    .order('created_at', { ascending: false });
  return (data as Publication[]) ?? [];
}

export async function getFeaturedPublications(limit = 3): Promise<Publication[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('publications')
    .select('*')
    .eq('is_featured', true)
    .order('year', { ascending: false })
    .limit(limit);
  return (data as Publication[]) ?? [];
}

export async function getPublicationById(id: string): Promise<Publication | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.from('publications').select('*').eq('id', id).maybeSingle();
  return (data as Publication) ?? null;
}

export async function getProjects(): Promise<Project[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('projects')
    .select('*')
    .order('start_date', { ascending: false, nullsFirst: false });
  return (data as Project[]) ?? [];
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.from('projects').select('*').eq('slug', slug).maybeSingle();
  return (data as Project) ?? null;
}

export async function getAchievements(): Promise<Achievement[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('achievements')
    .select('*')
    .order('year', { ascending: false, nullsFirst: false });
  return (data as Achievement[]) ?? [];
}

export async function getFeaturedAchievements(limit = 3): Promise<Achievement[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('achievements')
    .select('*')
    .order('year', { ascending: false, nullsFirst: false })
    .limit(limit);
  return (data as Achievement[]) ?? [];
}

export async function getPosts(publishedOnly = true): Promise<Post[]> {
  const supabase = createClient();
  if (!supabase) return [];
  let query = supabase.from('posts').select('*').order('published_at', { ascending: false });
  if (publishedOnly) query = query.eq('published', true);
  const { data } = await query;
  return (data as Post[]) ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase.from('posts').select('*').eq('slug', slug).maybeSingle();
  return (data as Post) ?? null;
}

export async function getContactSubmissions(): Promise<ContactSubmission[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('contact_submissions')
    .select('*')
    .order('created_at', { ascending: false });
  return (data as ContactSubmission[]) ?? [];
}

export async function requireAdmin() {
  const supabase = createClient();
  if (!supabase) return { ok: false as const, user: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!user || !adminEmail || user.email !== adminEmail) {
    return { ok: false as const, user: null };
  }
  return { ok: true as const, user };
}
