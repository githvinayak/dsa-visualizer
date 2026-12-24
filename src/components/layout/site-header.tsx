'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { ProfileAvatar } from '@/components/profile/profile-avatar';
import { Icon } from '@/components/ui/icon';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/problems', label: 'Plan' },
  { href: '/guide', label: 'Study plan' },
];

export function SiteHeader() {
  const pathname = usePathname();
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
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <Icon name={dark ? 'sun' : 'moon'} />
          </button>
          <Link
            href="/profile"
            aria-current={pathname === '/profile' || pathname.startsWith('/profile/') ? 'page' : undefined}
            className={`flex items-center gap-2 border-[3px] border-ink px-2 py-1 font-mono text-[10px] font-bold hover:bg-yellow ${pathname === '/profile' || pathname.startsWith('/profile/') ? 'bg-yellow' : 'bg-card'}`}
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
