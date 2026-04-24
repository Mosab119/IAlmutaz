import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ProjectCard } from '@/components/academic/ProjectCard';
import { getProjects } from '@/lib/supabase/queries';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'projects' });
  return { title: t('title') };
}

export default async function ProjectsPage({ params }: { params: { locale: string } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'projects' });
  const projects = await getProjects();
  return (
    <div className="container py-10 md:py-14">
      <h1 className="mb-8">{t('title')}</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => <ProjectCard key={p.id} project={p} />)}
      </div>
    </div>
  );
}
