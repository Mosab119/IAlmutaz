'use client';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  subject: z.string().min(2).max(200),
  message: z.string().min(10).max(5000),
});
type FormValues = z.infer<typeof schema>;

export function ContactForm() {
  const t = useTranslations('contact.form');
  const { toast } = useToast();
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });
  const [submitting, setSubmitting] = React.useState(false);

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error();
      toast({ title: t('success'), variant: 'success' });
      form.reset();
    } catch {
      toast({ title: t('error'), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">{t('name')}</Label>
          <Input id="name" {...form.register('name')} aria-invalid={!!form.formState.errors.name} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t('email')}</Label>
          <Input id="email" type="email" {...form.register('email')} aria-invalid={!!form.formState.errors.email} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="subject">{t('subject')}</Label>
        <Input id="subject" {...form.register('subject')} aria-invalid={!!form.formState.errors.subject} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="message">{t('message')}</Label>
        <Textarea id="message" rows={6} {...form.register('message')} aria-invalid={!!form.formState.errors.message} />
      </div>
      <Button type="submit" disabled={submitting}>
        {submitting ? t('sending') : t('submit')}
      </Button>
    </form>
  );
}
