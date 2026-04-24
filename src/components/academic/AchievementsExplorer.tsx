'use client';
import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AchievementCard } from './AchievementCard';
import type { Achievement, AchievementCategory } from '@/lib/types';

const categories: ('all' | AchievementCategory)[] = ['all', 'award', 'grant', 'membership', 'talk', 'other'];

export function AchievementsExplorer({ items }: { items: Achievement[] }) {
  const t = useTranslations('achievements.categories');
  const [tab, setTab] = React.useState<string>('all');

  const filtered = tab === 'all' ? items : items.filter((i) => i.category === tab);

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="flex flex-wrap h-auto">
        {categories.map((c) => (
          <TabsTrigger key={c} value={c}>{t(c)}</TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={tab}>
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((a) => <AchievementCard key={a.id} item={a} />)}
        </div>
      </TabsContent>
    </Tabs>
  );
}
