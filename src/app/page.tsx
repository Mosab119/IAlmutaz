import { redirect } from 'next/navigation';

// Fallback: middleware handles this, but if it doesn't, redirect here.
export default function RootPage() {
  redirect('/en');
}
