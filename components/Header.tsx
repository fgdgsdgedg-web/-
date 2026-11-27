'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const links = [
  { href: '/', label: 'Каталог' },
  { href: '/top', label: 'Топ' },
  { href: '/profile', label: 'Профиль' }
];

export function Header({ nick, isAdmin }: { nick?: string; isAdmin?: boolean }) {
  const path = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400 shadow-glow-sm">
            <span className="text-sm font-bold">NW</span>
          </div>
          <span className="hidden text-sm font-semibold tracking-wide sm:inline">NightWave</span>
        </Link>

        <nav className="flex items-center gap-1">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                path === l.href
                  ? 'bg-purple-500/15 text-purple-300'
                  : 'text-muted hover:text-text'
              )}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className="ml-1 rounded-lg bg-purple-600/20 px-3 py-1.5 text-xs font-medium text-purple-300 transition hover:bg-purple-600/30"
            >
              Админ
            </Link>
          )}
        </nav>

        <div className="text-xs text-muted">
          {nick ? (
            <span className="text-purple-300">{nick}</span>
          ) : (
            <Link href="/login" className="hover:text-purple-300">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
