import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://rogerhunter00-afk.github.io'),
  title: 'Pipewise — Heat Loss Learning',
  description: 'Minimal flashcards and quick tests for learning pipe heat loss.',
  alternates: { canonical: '/pipewise-flashcards/' },
  openGraph: {
    title: 'Pipewise — Watts per metre',
    description: 'Heat loss, made clear.',
    url: '/pipewise-flashcards/',
    siteName: 'Pipewise',
    type: 'website',
    images: [{ url: '/pipewise-flashcards/og.png', width: 1200, height: 630, alt: 'Pipewise — Watts per metre. Heat loss, made clear.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pipewise — Watts per metre',
    description: 'Heat loss, made clear.',
    images: ['/pipewise-flashcards/og.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f5f5f7',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
