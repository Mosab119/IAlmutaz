'use client';
import { useLocale, useTranslations } from 'next-intl';
import { Award, BadgeCheck, Users, Mic, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Achievement } from '@/lib/types';
import { pickLocalized } from '@/lib/utils';
import type { Locale } from '@/lib/i18n';

const iconFor = {
  award: Award,
  grant: BadgeCheck,
  membership: Users,
  talk: Mic,
  other: Sparkles,
} as const;

export function AchievementCard({ item }: { item: Achievement }) {
  const t = useTranslations('achievements.categories');
  const locale = useLocale() as Locale;
  const title = pickLocalized(item, 'title', locale);
  const description = pickLocalized(item, 'description', locale);
  const Icon = iconFor[item.category];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-secondary/10 p-2 text-secondary">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              {item.organization && <div className="text-sm text-muted-foreground mt-0.5">{item.organization}</div>}
            </div>
          </div>
          <div className="text-right shrink-0">
            {item.year && <Badge variant="outline">{item.year}</Badge>}
          </div>
        </div>
      </CardHeader>
      {description && (
        <CardContent>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
      )}
    </Card>
  );
}
