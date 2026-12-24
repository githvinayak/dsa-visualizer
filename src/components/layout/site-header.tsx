'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useProgress } from '@/lib/progress/progress-context';
import { getCatalogStats } from '@/lib/problems/registry';
import { useSession } from 'next-auth/react';
import { ProfileAvatar } from '@/components/profile/profile-avatar';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/problems', label: 'Plan' },
  { href: '/guide', label: 'Study plan' },
  { href: '/progress', label: 'Progress' },
  { href: '/bookmarks', label: 'Saved' },
  { href: '/settings', label: 'Settings' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { state, ready, solvedCount } = useProgress();
  const stats = getCatalogStats();
  const { data: session } = useSession();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem('theme');
    const isDark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);
  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    window.localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-paper/95 backdrop-blur-[2px]">
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="DSA Lab home"
          className="group flex items-center gap-2 border-[3px] border-ink bg-ink px-3 py-1.5 text-paper shadow-brutal-yellow transition-transform hover:-translate-y-0.5"
        >
          <span className="font-mono text-lg font-bold leading-none tracking-tight">
            DSA<span className="text-yellow">/</span>LAB
          </span>
        </Link>

        <span className="hidden font-mono text-2xs font-bold uppercase tracking-[0.18em] text-ink-faint lg:inline">
          8-week pattern-wise DSA plan
        </span>

        <nav aria-label="Main" className="order-3 w-full md:order-none md:w-auto md:flex-1">
          <ul className="flex flex-wrap items-center gap-1.5">
            {NAV.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-[38px] items-center border-[3px] border-ink px-3 font-display text-sm font-bold transition-transform hover:-translate-y-0.5 ${
                      active
                        ? 'bg-yellow shadow-brutal-xs'
                        : 'bg-card hover:bg-yellow/40'
                    }`}
                  >
                    {item.label}
                    {item.href === '/bookmarks' && state.bookmarks.length > 0 ? (
                      <span className="ml-2 border-2 border-ink bg-pink px-1 font-mono text-2xs">
                        {state.bookmarks.length}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={dark}
            className="border-[3px] border-ink bg-card px-2.5 py-1 font-mono text-[10px] font-bold hover:bg-yellow"
            title="Toggle dark theme"
          >
            {dark ? 'Light' : 'Dark'}
          </button>
          <div className="hidden items-center gap-2 border-[3px] border-ink bg-card px-2.5 py-1 sm:flex">
            <span className="label-mono">Solved</span>
            <span className="font-mono text-sm font-bold">
              {ready ? `${solvedCount}/${stats.total}` : `—/${stats.total}`}
            </span>
          </div>
          <Link href="/problems" className="btn btn-dark hidden text-sm sm:inline-flex">
            Open the plan
            <span aria-hidden>→</span>
          </Link>
          <Link
            href="/profile"
            aria-current={pathname === '/profile' ? 'page' : undefined}
            className={`flex items-center gap-2 border-[3px] border-ink px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow ${pathname === '/profile' ? 'bg-yellow' : 'bg-card'}`}
            title={session?.user?.email ?? 'Your profile'}
          >
            <ProfileAvatar name={session?.user?.name ?? session?.user?.email} image={session?.user?.image} />
            <span className="max-w-[140px] truncate">{session?.user?.name ?? session?.user?.email ?? 'Profile'}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
