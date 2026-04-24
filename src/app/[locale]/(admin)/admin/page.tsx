import Link from 'next/link';
import { BookOpen, FolderKanban, Award, FileText, Inbox } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getPublications, getProjects, getAchievements, getPosts, getContactSubmissions } from '@/lib/supabase/queries';

export default async function AdminDashboard() {
  const [pubs, projects, ach, posts, inbox] = await Promise.all([
    getPublications(),
    getProjects(),
    getAchievements(),
    getPosts(false),
    getContactSubmissions(),
  ]);

  const stats = [
    { label: 'Publications', count: pubs.length, href: 'publications', icon: BookOpen },
    { label: 'Projects', count: projects.length, href: 'projects', icon: FolderKanban },
    { label: 'Achievements', count: ach.length, href: 'achievements', icon: Award },
    { label: 'Posts', count: posts.length, href: 'posts', icon: FileText },
    { label: 'Inbox', count: inbox.length, href: 'inbox', icon: Inbox },
  ];

  return (
    <div>
      <h1 className="text-xl font-semibold mb-6">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, count, href, icon: Icon }) => (
          <Link key={href} href={href}>
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{count}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
