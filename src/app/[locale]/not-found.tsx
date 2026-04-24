import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container py-24 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-muted-foreground mt-2">Page not found.</p>
      <Link href="/" className="text-secondary underline mt-6 inline-block">Go home</Link>
    </div>
  );
}
