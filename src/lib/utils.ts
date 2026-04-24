import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Locale } from './i18n';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Bilingual<K extends string> = { [P in `${K}_en` | `${K}_ar`]?: string | null };

export function pickLocalized<K extends string>(
  row: Bilingual<K>,
  field: K,
  locale: Locale
): string {
  const primary = row[`${field}_${locale}` as keyof typeof row];
  const fallback = row[`${field}_en` as keyof typeof row];
  return (primary as string) || (fallback as string) || '';
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
}
