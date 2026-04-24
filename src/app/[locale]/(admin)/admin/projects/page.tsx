'use client';
import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import { AdminTable } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';
import type { Project } from '@/lib/types';

const empty = (): Partial<Project> => ({
  slug: '', title_en: '', title_ar: '', description_en: '', description_ar: '',
  status: 'ongoing', funding_source: '', team_members: [], start_date: '', end_date: '', is_featured: false,
});

export default function AdminProjects() {
  const sb = createClient();
  const { toast } = useToast();
  const [items, setItems] = React.useState<Project[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState(empty());
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const set = (k: keyof typeof form, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const load = React.useCallback(async () => {
    const { data } = await sb.from('projects').select('*').order('start_date', { ascending: false });
    setItems((data ?? []) as Project[]);
  }, [sb]);
  React.useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    const payload = {
      ...form,
      team_members: typeof form.team_members === 'string'
        ? (form.team_members as string).split(',').map(s => s.trim())
        : form.team_members,
    };
    const { error } = form.id
      ? await sb.from('projects').update(payload).eq('id', form.id)
      : await sb.from('projects').insert(payload);
    setSaving(false);
    if (error) { toast({ title: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Saved', variant: 'success' });
    setOpen(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Projects</h1>
        <Button onClick={() => { setForm(empty()); setOpen(true); }}><Plus className="h-4 w-4 me-2" />New</Button>
      </div>
      <AdminTable
        data={items}
        onEdit={p => { setForm({ ...p }); setOpen(true); }}
        onDelete={async id => { setDeleting(id); await sb.from('projects').delete().eq('id', id); setDeleting(null); load(); }}
        deleting={deleting}
        columns={[
          { key: 'title', header: 'Title', render: p => <span className="font-medium line-clamp-1">{p.title_en}</span> },
          { key: 'status', header: 'Status', render: p => <Badge variant="muted">{p.status}</Badge> },
          { key: 'funding', header: 'Funding', render: p => <span className="text-muted-foreground text-xs">{p.funding_source}</span> },
        ]}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form.id ? 'Edit' : 'New'} Project</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Title (EN)</Label>
                <Input value={form.title_en || ''} onChange={e => { set('title_en', e.target.value); if (!form.id) set('slug', slugify(e.target.value)); }} />
              </div>
              <div className="space-y-1.5">
                <Label>Title (AR)</Label>
                <Input dir="rtl" value={form.title_ar || ''} onChange={e => set('title_ar', e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input value={form.slug || ''} onChange={e => set('slug', e.target.value)} className="font-mono text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status || 'ongoing'} onValueChange={v => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['ongoing','completed','planned'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Start Date</Label><Input type="date" value={form.start_date || ''} onChange={e => set('start_date', e.target.value)} /></div>
              <div className="space-y-1.5"><Label>End Date</Label><Input type="date" value={form.end_date || ''} onChange={e => set('end_date', e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label>Funding Source</Label><Input value={form.funding_source || ''} onChange={e => set('funding_source', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Team Members (comma-separated)</Label><Input value={(form.team_members || []).join(', ')} onChange={e => set('team_members', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Description (EN)</Label><Textarea rows={3} value={form.description_en || ''} onChange={e => set('description_en', e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Description (AR)</Label><Textarea rows={3} dir="rtl" value={form.description_ar || ''} onChange={e => set('description_ar', e.target.value)} /></div>
            <div className="flex items-center gap-2"><Switch checked={!!form.is_featured} onCheckedChange={v => set('is_featured', v)} /><Label>Featured</Label></div>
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
