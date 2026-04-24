'use client';
import { useTranslations } from 'next-intl';
import { Share2, Link as LinkIcon, Twitter, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations('blog');
  const { toast } = useToast();
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: t('copyLink'), variant: 'success' });
    } catch {}
  };
  return (
    <div className="flex items-center gap-2 no-print">
      <span className="text-sm text-muted-foreground me-1 inline-flex items-center">
        <Share2 className="h-4 w-4 me-1" />
        {t('share')}
      </span>
      <Button asChild variant="outline" size="icon">
        <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" aria-label="Twitter">
          <Twitter className="h-4 w-4" />
        </a>
      </Button>
      <Button asChild variant="outline" size="icon">
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <Linkedin className="h-4 w-4" />
        </a>
      </Button>
      <Button variant="outline" size="icon" onClick={onCopy} aria-label={t('copyLink')}>
        <LinkIcon className="h-4 w-4" />
      </Button>
    </div>
  );
}
