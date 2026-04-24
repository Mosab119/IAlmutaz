export type PublicationType = 'journal' | 'conference' | 'preprint' | 'book_chapter';
export type ProjectStatus = 'ongoing' | 'completed' | 'planned';
export type AchievementCategory = 'award' | 'grant' | 'membership' | 'talk' | 'other';

export interface Publication {
  id: string;
  title_en: string;
  title_ar: string | null;
  authors: string[];
  abstract_en: string | null;
  abstract_ar: string | null;
  journal: string | null;
  conference: string | null;
  year: number;
  doi: string | null;
  pdf_url: string | null;
  type: PublicationType;
  keywords: string[] | null;
  bibtex: string | null;
  citations_count: number;
  is_featured: boolean;
  created_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string | null;
  description_en: string | null;
  description_ar: string | null;
  status: ProjectStatus;
  funding_source: string | null;
  start_date: string | null;
  end_date: string | null;
  team_members: string[] | null;
  is_featured: boolean;
  created_at: string;
}

export interface Achievement {
  id: string;
  title_en: string;
  title_ar: string | null;
  organization: string | null;
  year: number | null;
  description_en: string | null;
  description_ar: string | null;
  category: AchievementCategory;
  created_at: string;
}

export interface Post {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string | null;
  content_en: string | null;
  content_ar: string | null;
  excerpt_en: string | null;
  excerpt_ar: string | null;
  cover_image: string | null;
  tags: string[] | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string | null;
  email: string | null;
  subject: string | null;
  message: string | null;
  created_at: string;
}

export interface TimelineEntry {
  type: 'education' | 'position' | 'affiliation';
  title_en: string;
  title_ar?: string;
  organization?: string;
  year?: string;
}

export interface SocialLinks {
  scholar?: string;
  orcid?: string;
  researchgate?: string;
  linkedin?: string;
  twitter?: string;
  github?: string;
}

export interface Profile {
  id: number;
  full_name_en: string;
  full_name_ar: string | null;
  title_en: string | null;
  title_ar: string | null;
  affiliation_en: string | null;
  affiliation_ar: string | null;
  short_bio_en: string | null;
  short_bio_ar: string | null;
  bio_en: string | null;
  bio_ar: string | null;
  photo_url: string | null;
  cv_url: string | null;
  stats_publications: number;
  stats_citations: number;
  stats_projects: number;
  timeline: TimelineEntry[];
  skills: string[];
  social: SocialLinks;
  email: string | null;
  phone: string | null;
  office_address_en: string | null;
  office_address_ar: string | null;
  updated_at: string;
}
