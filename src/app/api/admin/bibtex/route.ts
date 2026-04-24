import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/supabase/queries';
import { createClient } from '@/lib/supabase/server';
import { bibToPublication, parseBibtex } from '@/lib/bibtex';

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });

  const { source, dryRun } = (await req.json().catch(() => ({}))) as {
    source?: string;
    dryRun?: boolean;
  };
  if (!source || typeof source !== 'string') {
    return NextResponse.json({ ok: false, error: 'no_source' }, { status: 400 });
  }
  const entries = parseBibtex(source);
  const pubs = entries.map(bibToPublication).filter(Boolean) as NonNullable<ReturnType<typeof bibToPublication>>[];

  if (dryRun) return NextResponse.json({ ok: true, count: pubs.length, preview: pubs });

  const supabase = createClient();
  if (!supabase) return NextResponse.json({ ok: false, error: 'db_unavailable' }, { status: 503 });
  const { error } = await supabase.from('publications').insert(pubs);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, count: pubs.length });
}
