export interface BibEntry {
  type: string;
  key: string;
  fields: Record<string, string>;
  raw: string;
}

export interface ParsedPublication {
  title_en: string;
  authors: string[];
  year: number;
  journal: string | null;
  conference: string | null;
  doi: string | null;
  keywords: string[];
  type: 'journal' | 'conference' | 'preprint' | 'book_chapter';
  bibtex: string;
}

// Minimal but robust BibTeX parser supporting {brace} and "quoted" values.
export function parseBibtex(source: string): BibEntry[] {
  const entries: BibEntry[] = [];
  let i = 0;
  while (i < source.length) {
    while (i < source.length && source[i] !== '@') i++;
    if (i >= source.length) break;
    const start = i;
    i++;
    let type = '';
    while (i < source.length && /[a-zA-Z]/.test(source[i])) type += source[i++];
    type = type.toLowerCase();
    while (i < source.length && /\s/.test(source[i])) i++;
    if (source[i] !== '{') continue;
    i++;
    let key = '';
    while (i < source.length && source[i] !== ',' && source[i] !== '}') key += source[i++];
    key = key.trim();
    const fields: Record<string, string> = {};
    while (i < source.length && source[i] !== '}') {
      if (source[i] === ',') i++;
      while (i < source.length && /\s/.test(source[i])) i++;
      if (source[i] === '}') break;
      let name = '';
      while (i < source.length && source[i] !== '=' && source[i] !== '}') name += source[i++];
      name = name.trim().toLowerCase();
      if (source[i] !== '=') break;
      i++;
      while (i < source.length && /\s/.test(source[i])) i++;
      let value = '';
      if (source[i] === '{') {
        let depth = 0;
        do {
          if (source[i] === '{') depth++;
          else if (source[i] === '}') depth--;
          if (depth > 0) value += source[i];
          i++;
        } while (i < source.length && depth > 0);
      } else if (source[i] === '"') {
        i++;
        while (i < source.length && source[i] !== '"') value += source[i++];
        if (source[i] === '"') i++;
      } else {
        while (i < source.length && source[i] !== ',' && source[i] !== '}') value += source[i++];
      }
      fields[name] = stripBraces(value.trim());
      while (i < source.length && /\s/.test(source[i])) i++;
    }
    if (source[i] === '}') i++;
    entries.push({ type, key, fields, raw: source.slice(start, i).trim() });
  }
  return entries;
}

function stripBraces(v: string): string {
  return v.replace(/^\{+|\}+$/g, '').trim();
}

function splitAuthors(raw: string): string[] {
  return raw
    .split(/\s+and\s+/i)
    .map((a) => a.trim())
    .filter(Boolean);
}

export function bibToPublication(entry: BibEntry): ParsedPublication | null {
  const f = entry.fields;
  const title = f.title;
  if (!title) return null;
  const yearNum = parseInt(f.year || '', 10);
  const type = mapType(entry.type);
  return {
    title_en: title,
    authors: splitAuthors(f.author || ''),
    year: Number.isFinite(yearNum) ? yearNum : new Date().getFullYear(),
    journal: f.journal || null,
    conference: f.booktitle || null,
    doi: f.doi || null,
    keywords: (f.keywords || '').split(/[,;]/).map((k) => k.trim()).filter(Boolean),
    type,
    bibtex: entry.raw,
  };
}

function mapType(t: string): 'journal' | 'conference' | 'preprint' | 'book_chapter' {
  switch (t) {
    case 'article':
      return 'journal';
    case 'inproceedings':
    case 'conference':
      return 'conference';
    case 'incollection':
    case 'inbook':
    case 'book':
      return 'book_chapter';
    case 'misc':
    case 'unpublished':
      return 'preprint';
    default:
      return 'journal';
  }
}
