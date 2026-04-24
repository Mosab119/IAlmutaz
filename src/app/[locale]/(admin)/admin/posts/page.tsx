'use client';
import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import { AdminTable } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';
import type { Post } from '@/lib/types';

const empty = (): Partial<Post> => ({
  slug: '', title_en: '', title_ar: '',
  content_en: '', content_ar: '', excerpt_en: '', excerpt_ar: '',
  tags: [], published: false,
});

export default function AdminPosts() {
  const sb = createClient();
  const { toast } = useToast();
  const [items, setItems] = React.useState<Post[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState(empty());
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const set = (k: keyof typeof form, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const load = React.useCallback(async () => {
    const { data } = await sb.from('posts').select('*').order('created_at', { ascending: false });
    setItems((data ?? []) as Post[]);
  }, [sb]);
  React.useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    const payload = {
      ...form,
      tags: typeof form.tags === 'string' ? (form.tags as string).split(',').map(s => s.trim()) : form.tags,
      published_at: form.published && !form.published_at ? new Date().toISOString() : form.published_at,
    };
    const { error } = form.id
      ? await sb.from('posts').update(payload).eq('id', form.id)
      : await sb.from('posts').insert(payload);
    setSaving(false);
    if (error) { toast({ title: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Saved', variant: 'success' });
    setOpen(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold">Blog Posts</h1>
        <Button onClick={() => { setForm(empty()); setOpen(true); }}><Plus className="h-4 w-4 me-2" />New</Button>
      </div>
      <AdminTable
        data={items}
        onEdit={p => { setForm({ ...p }); setOpen(true); }}
        onDelete={async id => { setDeleting(id); await sb.from('posts').delete().eq('id', id); setDeleting(null); load(); }}
        deleting={deleting}
        columns={[
          { key: 'title', header: 'Title', render: p => <span className="font-medium line-clamp-1">{p.title_en}</span> },
          { key: 'pub', header: 'Published', render: p => p.published ? <Badge variant="success">Published</Badge> : <Badge variant="muted">Draft</Badge> },
          { key: 'date', header: 'Date', render: p => <span className="text-xs text-muted-foreground">{(p.published_at || p.created_at)?.slice(0,10)}</span> },
        ]}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{form.id ? 'Edit' : 'New'} Post</DialogTitle></DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Title (EN)</Label>
                <Input value={form.title_en || ''} onChange={e => { set('title_en', e.target.value); if (!form.id) set('slug', slugify(e.target.value)); }} />
              </div>
              <div className="space-y-1.5"><Label>Title (AR)</Label><Input dir="rtl" value={form.title_ar || ''} onChange={e => set('title_ar', e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label>Slug</Label><Input value={form.slug || ''} onChange={e => set('slug', e.target.value)} className="font-mono text-sm" /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5"><Label>Excerpt (EN)</Label><Textarea rows={2} value={form.excerpt_en || ''} onChange={e => set('excerpt_en', e.target.value)} /></div>
              <div className="space-y-1.5"><Label>Excerpt (AR)</Label><Textarea rows={2} dir="rtl" value={form.excerpt_ar || ''} onChange={e => set('excerpt_ar', e.target.value)} /></div>
            </div>
            <Tabs defaultValue="en">
              <TabsList><TabsTrigger value="en">English Content</TabsTrigger><TabsTrigger value="ar">Arabic Content</TabsTrigger></TabsList>
              <TabsContent value="en">
                <Textarea rows={14} placeholder="Markdown supported" value={form.content_en || ''} onChange={e => set('content_en', e.target.value)} className="font-mono text-sm" />
              </TabsContent>
              <TabsContent value="ar">
                <Textarea rows={14} dir="rtl" placeholder="Markdown مدعوم" value={form.content_ar || ''} onChange={e => set('content_ar', e.target.value)} />
              </TabsContent>
            </Tabs>
            <div className="space-y-1.5"><Label>Tags (comma-separated)</Label><Input value={(form.tags || []).join(', ')} onChange={e => set('tags', e.target.value)} /></div>
            <div className="flex items-center gap-2">
              <Switch checked={!!form.published} onCheckedChange={v => set('published', v)} />
              <Label>Published</Label>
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
