import type { ReactNode } from 'react';
import '@/styles/globals.css';

// suppressHydrationWarning lets [locale]/layout.tsx set lang/dir client-side
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
