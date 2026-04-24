'use client';
import * as React from 'react';
import { Upload, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import type { ParsedPublication } from '@/lib/bibtex';

export default function ImportBibTeX() {
  const { toast } = useToast();
  const [source, setSource] = React.useState('');
  const [preview, setPreview] = React.useState<ParsedPublication[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [importing, setImporting] = React.useState(false);

  const onFileDrop = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setSource(ev.target?.result as string);
    reader.readAsText(file);
  };

  const parse = async () => {
    setLoading(true);
    const res = await fetch('/api/admin/bibtex', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source, dryRun: true }),
    });
    const data = await res.json();
    setLoading(false);
    if (!data.ok) { toast({ title: data.error, variant: 'destructive' }); return; }
    setPreview(data.preview);
  };

  const doImport = async () => {
    setImporting(true);
    const res = await fetch('/api/admin/bibtex', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source }),
    });
    const data = await res.json();
    setImporting(false);
    if (!data.ok) { toast({ title: data.error, variant: 'destructive' }); return; }
    toast({ title: `Imported ${data.count} publications`, variant: 'success' });
    setSource('');
    setPreview([]);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-semibold mb-6">Import BibTeX</h1>
      <div className="space-y-4">
        <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 cursor-pointer hover:bg-muted/30 transition-colors">
          <Upload className="h-8 w-8 text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">Drop a .bib file or click to upload</span>
          <input type="file" accept=".bib,.txt" className="sr-only" onChange={onFileDrop} />
        </label>
        <Textarea
          placeholder="…or paste BibTeX here"
          rows={8}
          className="font-mono text-xs"
          value={source}
          onChange={e => setSource(e.target.value)}
        />
        <div className="flex gap-2">
          <Button onClick={parse} disabled={!source.trim() || loading}>
            {loading ? 'Parsing…' : 'Preview'}
          </Button>
          {preview.length > 0 && (
            <Button onClick={doImport} disabled={importing} variant="secondary">
              {importing ? 'Importing…' : `Import ${preview.length} entries`}
            </Button>
          )}
        </div>
      </div>

      {preview.length > 0 && (
        <div className="mt-8 space-y-3">
          <h2 className="text-base font-medium">Preview ({preview.length} entries)</h2>
          <div className="space-y-2">
            {preview.map((p, i) => (
              <div key={i} className="rounded-md border bg-background p-3">
                <div className="font-medium text-sm">{p.title_en}</div>
                <div className="text-xs text-muted-foreground">{p.authors.join(', ')} · {p.year}</div>
                <div className="flex gap-1.5 mt-1.5">
                  <Badge variant="muted">{p.type}</Badge>
                  {p.journal && <Badge variant="outline">{p.journal}</Badge>}
                  {p.doi && <Badge variant="outline" className="font-mono text-xs">DOI</Badge>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
