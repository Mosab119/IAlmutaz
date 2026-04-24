'use client';
import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import type { Profile } from '@/lib/types';

export default function AdminCV() {
  const sb = createClient();
  const { toast } = useToast();
  const [form, setForm] = React.useState<Partial<Profile>>({});
  const [saving, setSaving] = React.useState(false);
  const set = (k: keyof Profile, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  React.useEffect(() => {
    sb.from('profile').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setForm(data as Profile);
    });
  }, [sb]);

  const save = async () => {
    setSaving(true);
    const payload = {
      ...form,
      skills: typeof form.skills === 'string' ? (form.skills as string).split(',').map(s => s.trim()) : form.skills,
      updated_at: new Date().toISOString(),
    };
    const { error } = await sb.from('profile').update(payload).eq('id', 1);
    setSaving(false);
    if (error) { toast({ title: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Profile saved', variant: 'success' });
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-semibold mb-6">CV & Profile</h1>
      <div className="space-y-4">
        <Section title="Identity">
          <Row2>
            <F label="Full Name (EN)" value={form.full_name_en || ''} onChange={v => set('full_name_en', v)} />
            <F label="Full Name (AR)" value={form.full_name_ar || ''} onChange={v => set('full_name_ar', v)} dir="rtl" />
          </Row2>
          <Row2>
            <F label="Title (EN)" value={form.title_en || ''} onChange={v => set('title_en', v)} />
            <F label="Title (AR)" value={form.title_ar || ''} onChange={v => set('title_ar', v)} dir="rtl" />
          </Row2>
          <Row2>
            <F label="Affiliation (EN)" value={form.affiliation_en || ''} onChange={v => set('affiliation_en', v)} />
            <F label="Affiliation (AR)" value={form.affiliation_ar || ''} onChange={v => set('affiliation_ar', v)} dir="rtl" />
          </Row2>
          <Row2>
            <F label="Email" value={form.email || ''} onChange={v => set('email', v)} />
            <F label="Phone" value={form.phone || ''} onChange={v => set('phone', v)} />
          </Row2>
          <Row2>
            <F label="Photo URL" value={form.photo_url || ''} onChange={v => set('photo_url', v)} />
            <F label="CV PDF URL" value={form.cv_url || ''} onChange={v => set('cv_url', v)} />
          </Row2>
        </Section>
        <Section title="Stats">
          <div className="grid gap-3 sm:grid-cols-3">
            <F label="Publications" value={String(form.stats_publications || 0)} onChange={v => set('stats_publications', Number(v))} type="number" />
            <F label="Citations" value={String(form.stats_citations || 0)} onChange={v => set('stats_citations', Number(v))} type="number" />
            <F label="Projects" value={String(form.stats_projects || 0)} onChange={v => set('stats_projects', Number(v))} type="number" />
          </div>
        </Section>
        <Section title="Bio">
          <A label="Short Bio (EN)" value={form.short_bio_en || ''} onChange={v => set('short_bio_en', v)} rows={2} />
          <A label="Short Bio (AR)" value={form.short_bio_ar || ''} onChange={v => set('short_bio_ar', v)} rows={2} dir="rtl" />
          <A label="Full Bio (EN)" value={form.bio_en || ''} onChange={v => set('bio_en', v)} rows={5} />
          <A label="Full Bio (AR)" value={form.bio_ar || ''} onChange={v => set('bio_ar', v)} rows={5} dir="rtl" />
        </Section>
        <Section title="Skills (comma-separated)">
          <Input value={(form.skills || []).join(', ')} onChange={e => set('skills', e.target.value)} />
        </Section>
        <Section title="Office">
          <A label="Office Address (EN)" value={form.office_address_en || ''} onChange={v => set('office_address_en', v)} />
          <A label="Office Address (AR)" value={form.office_address_ar || ''} onChange={v => set('office_address_ar', v)} dir="rtl" />
        </Section>
        <Section title="Social Links (JSON)">
          <A label="" value={JSON.stringify(form.social || {}, null, 2)} onChange={v => { try { set('social', JSON.parse(v)); } catch {} }} rows={8} font="mono" />
        </Section>
        <Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save Profile'}</Button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border p-4 space-y-3">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{title}</h2>
      {children}
    </div>
  );
}
function Row2({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}
function F({ label, value, onChange, dir, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; dir?: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <Label>{label}</Label>}
      <Input type={type} dir={dir} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}
function A({ label, value, onChange, rows = 3, dir, font }: { label: string; value: string; onChange: (v: string) => void; rows?: number; dir?: string; font?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <Label>{label}</Label>}
      <Textarea rows={rows} dir={dir} value={value} onChange={e => onChange(e.target.value)} className={font === 'mono' ? 'font-mono text-xs' : ''} />
    </div>
  );
}
