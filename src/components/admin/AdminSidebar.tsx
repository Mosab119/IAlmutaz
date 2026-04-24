'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, BookOpen, FolderKanban, Award,
  FileText, UserCog, Inbox, LogOut, Upload,
} from 'lucide-react';

const items = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/publications', label: 'Publications', icon: BookOpen },
  { href: '/admin/publications/import', label: 'Import BibTeX', icon: Upload },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/achievements', label: 'Achievements', icon: Award },
  { href: '/admin/posts', label: 'Blog Posts', icon: FileText },
  { href: '/admin/cv', label: 'CV & Profile', icon: UserCog },
  { href: '/admin/inbox', label: 'Inbox', icon: Inbox },
] as const;

export function AdminSidebar({ locale }: { locale: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string, exact?: boolean) => {
    const full = `/${locale}${href}`;
    return exact ? pathname === full : pathname === full || pathname?.startsWith(full + '/');
  };

  const signOut = async () => {
    const sb = createClient();
    await sb.auth.signOut();
    router.push(`/${locale}/login`);
    router.refresh();
  };

  return (
    <aside className="w-56 shrink-0 border-e bg-background flex flex-col min-h-screen">
      <div className="px-4 py-5 font-semibold text-primary border-b text-sm">Admin Panel</div>
      <nav className="flex-1 py-4 space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={`/${locale}${item.href}`}
              className={cn(
                'flex items-center gap-2.5 px-4 py-2 text-sm transition-colors',
                isActive(item.href, 'exact' in item ? item.exact : false)
                  ? 'bg-primary/5 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t p-4">
        <button
          onClick={signOut}
          className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-destructive w-full"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
