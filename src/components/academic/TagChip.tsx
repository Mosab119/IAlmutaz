import { Badge } from '@/components/ui/badge';

export function TagChip({ label }: { label: string }) {
  return <Badge variant="muted" className="capitalize">{label}</Badge>;
}
