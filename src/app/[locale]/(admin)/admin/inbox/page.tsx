import { getContactSubmissions } from '@/lib/supabase/queries';
import { Badge } from '@/components/ui/badge';

export default async function AdminInbox() {
  const submissions = await getContactSubmissions();
  return (
    <div>
      <h1 className="text-xl font-semibold mb-6">Inbox <Badge variant="muted" className="ms-2">{submissions.length}</Badge></h1>
      <div className="rounded-md border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              {['Date','Name','Email','Subject','Message'].map(h => (
                <th key={h} className="text-start px-4 py-3 font-medium text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {submissions.map(s => (
              <tr key={s.id} className="border-b hover:bg-muted/20">
                <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{s.created_at?.slice(0,10)}</td>
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3"><a href={`mailto:${s.email}`} className="text-secondary hover:underline">{s.email}</a></td>
                <td className="px-4 py-3 max-w-xs truncate">{s.subject}</td>
                <td className="px-4 py-3 max-w-sm">
                  <details>
                    <summary className="cursor-pointer text-muted-foreground line-clamp-1">{s.message?.slice(0,80)}…</summary>
                    <p className="mt-2 whitespace-pre-wrap text-xs">{s.message}</p>
                  </details>
                </td>
              </tr>
            ))}
            {submissions.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No submissions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
