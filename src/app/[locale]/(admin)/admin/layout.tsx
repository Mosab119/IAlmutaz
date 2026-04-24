import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/supabase/queries';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const { ok } = await requireAdmin();
  if (!ok) redirect(`/${params.locale}/login`);

  return (
    <div className="flex min-h-screen">
      <AdminSidebar locale={params.locale} />
      <main className="flex-1 p-6 overflow-auto bg-surface">{children}</main>
    </div>
  );
}
