'use client';
import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import { AdminTable } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import type { Achievement } from '@/lib/types';

const empty = (): Partial<Achievement> => ({
  title_en: '', title_ar: '', organization: '', year: new Date().getFullYear(),
  description_en: '', description_ar: '', category: 'award',
});

export default function AdminAchievements() {
  const sb = createClient();
  const { toast } = useToast();
  const [items, setItems] = React.useState<Achievement[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState(empty());
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const set = (k: keyof typeof form, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const load = React.useCallback(async () => {
    const { data } = await sb.from('achievements').select('*').order('year', { ascending: false });
    setItems((data ?? []) as Achievement[]);
  }, [sb]);
  React.useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    const { error } = form.id
      ? await sb.from('achievements').update(form).eq('id', form.id)
      : await sb.from('achievements').insert(form);
    setSaving(false);
    if (error) { toast({ title: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Saved', variant: 'success' });
    setOpen(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Achievements</h1>
        <Button onClick={() => { setForm(empty()); setOpen(true); }}><Plus className="h-4 w-4 me-2" />New</Button>
      </div>
      <AdminTable
        data={items}
        onEdit={a => { setForm({ ...a }); setOpen(true); }}
        onDelete={async id => { setDeleting(id); await sb.from('achievements').delete().eq('id', id); setDeleting(null); load(); }}
        deleting={deleting}
        columns={[
          { key: 'title', header: 'Title', render: a => <span className="font-medium line-clamp-1">{a.title_en}</span> },
          { key: 'org', header: 'Organization', render: a => <span className="text-muted-foreground text-xs">{a.organization}</span> },
          { key: 'year', header: 'Year', render: a => <Badge variant="outline">{a.year}</Badge> },
          { key: 'cat', header: 'Category', render: a => <Badge variant="muted">{a.category}</Badge> },
        ]}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form.id ? 'Edit' : 'New'} Achievement</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Title (EN)</Label><Input value={form.title_en || ''} onChange={e => set('title_en', e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Title (AR)</Label><Input dir="rtl" value={form.title_ar || ''} onChange={e => set('title_ar', e.target.value)} /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Organization</Label><Input value={form.organization || ''} onChange={e => set('organization', e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Year</Label><Input type="number" value={String(form.year || '')} onChange={e => set('year', Number(e.target.value))} /></div>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category || 'award'} onValueChange={v => set('category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['award','grant','membership','talk','other'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Description (EN)</Label><Textarea rows={3} value={form.description_en || ''} onChange={e => set('description_en', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Description (AR)</Label><Textarea rows={3} dir="rtl" value={form.description_ar || ''} onChange={e => set('description_ar', e.target.value)} /></div>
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
