import type { Metadata } from 'next';
import './globals.css';
import { Tracker } from '@/components/Tracker';

export const metadata: Metadata = {
  title: 'Furry Market',
  description: 'Digital market — secure, modern, crypto-ready',
  robots: 'noindex, nofollow'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-grid antialiased">
        <Tracker />
        {children}
      </body>
    </html>
  );
}
