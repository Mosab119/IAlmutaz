'use client';
import * as React from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { AdminTable } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Upload } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import type { Publication } from '@/lib/types';
import { useLocale } from 'next-intl';

const emptyForm = (): Partial<Publication> => ({
  title_en: '', title_ar: '', authors: [], abstract_en: '', abstract_ar: '',
  journal: '', conference: '', year: new Date().getFullYear(),
  doi: '', pdf_url: '', type: 'journal', keywords: [], bibtex: '',
  citations_count: 0, is_featured: false,
});

export default function AdminPublications() {
  const locale = useLocale();
  const sb = createClient();
  const { toast } = useToast();
  const [pubs, setPubs] = React.useState<Publication[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm());
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    const { data } = await sb.from('publications').select('*').order('year', { ascending: false });
    setPubs((data ?? []) as Publication[]);
  }, [sb]);

  React.useEffect(() => { load(); }, [load]);

  const openNew = () => { setForm(emptyForm()); setOpen(true); };
  const openEdit = (p: Publication) => { setForm({ ...p }); setOpen(true); };

  const save = async () => {
    setSaving(true);
    const payload = {
      ...form,
      authors: typeof form.authors === 'string' ? (form.authors as string).split(',').map(s => s.trim()) : form.authors,
      keywords: typeof form.keywords === 'string' ? (form.keywords as string).split(',').map(s => s.trim()) : form.keywords,
    };
    const { error } = form.id
      ? await sb.from('publications').update(payload).eq('id', form.id)
      : await sb.from('publications').insert(payload);
    setSaving(false);
    if (error) { toast({ title: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Saved', variant: 'success' });
    setOpen(false);
    load();
  };

  const del = async (id: string) => {
    setDeleting(id);
    await sb.from('publications').delete().eq('id', id);
    setDeleting(null);
    load();
  };

  const set = (k: keyof typeof form, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Publications</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/${locale}/admin/publications/import`}>
              <Upload className="h-4 w-4 me-2" />Import BibTeX
            </Link>
          </Button>
          <Button onClick={openNew}><Plus className="h-4 w-4 me-2" />New</Button>
        </div>
      </div>
      <AdminTable
        data={pubs}
        onEdit={openEdit}
        onDelete={del}
        deleting={deleting}
        columns={[
          { key: 'title', header: 'Title', render: p => <span className="line-clamp-1 font-medium">{p.title_en}</span> },
          { key: 'authors', header: 'Authors', render: p => <span className="text-muted-foreground text-xs">{p.authors?.slice(0,2).join(', ')}{p.authors?.length > 2 ? ' …' : ''}</span> },
          { key: 'year', header: 'Year', render: p => <Badge variant="outline">{p.year}</Badge> },
          { key: 'type', header: 'Type', render: p => <Badge variant="muted">{p.type}</Badge> },
          { key: 'featured', header: 'Featured', render: p => p.is_featured ? <Badge variant="success">Yes</Badge> : null },
        ]}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form.id ? 'Edit' : 'New'} Publication</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title (EN)" value={form.title_en || ''} onChange={v => set('title_en', v)} />
              <Field label="Title (AR)" value={form.title_ar || ''} onChange={v => set('title_ar', v)} />
            </div>
            <Field label="Authors (comma-separated)" value={(form.authors || []).join(', ')} onChange={v => set('authors', v)} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Year" type="number" value={String(form.year || '')} onChange={v => set('year', Number(v))} />
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.type || 'journal'} onValueChange={v => set('type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['journal','conference','preprint','book_chapter'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Field label="Citations" type="number" value={String(form.citations_count || 0)} onChange={v => set('citations_count', Number(v))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Journal" value={form.journal || ''} onChange={v => set('journal', v)} />
              <Field label="Conference" value={form.conference || ''} onChange={v => set('conference', v)} />
              <Field label="DOI" value={form.doi || ''} onChange={v => set('doi', v)} />
              <Field label="PDF URL" value={form.pdf_url || ''} onChange={v => set('pdf_url', v)} />
            </div>
            <AreaField label="Abstract (EN)" value={form.abstract_en || ''} onChange={v => set('abstract_en', v)} />
            <AreaField label="Abstract (AR)" value={form.abstract_ar || ''} onChange={v => set('abstract_ar', v)} dir="rtl" />
            <Field label="Keywords (comma-separated)" value={(form.keywords || []).join(', ')} onChange={v => set('keywords', v)} />
            <AreaField label="BibTeX" value={form.bibtex || ''} onChange={v => set('bibtex', v)} rows={4} font="mono" />
            <div className="flex items-center gap-2">
              <Switch id="featured" checked={!!form.is_featured} onCheckedChange={v => set('is_featured', v)} />
              <Label htmlFor="featured">Featured on homepage</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function AreaField({ label, value, onChange, dir, rows = 3, font }: { label: string; value: string; onChange: (v: string) => void; dir?: string; rows?: number; font?: string }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Textarea rows={rows} dir={dir} value={value} onChange={e => onChange(e.target.value)} className={font === 'mono' ? 'font-mono text-xs' : ''} />
    </div>
  );
}
