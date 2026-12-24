'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useProgress } from '@/lib/progress/progress-context';

const TABS = [
  { href: '/profile', label: 'Overview' },
  { href: '/profile/progress', label: 'Progress' },
  { href: '/profile/saved', label: 'Saved' },
  { href: '/profile/settings', label: 'Settings' },
];

export function ProfileNavigation() {
  const pathname = usePathname();
  const { state } = useProgress();
  return (
    <nav aria-label="Profile" className="mx-auto mb-4 flex max-w-5xl flex-wrap gap-1.5 border-b-[3px] border-ink pb-2">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link key={tab.href} href={tab.href} aria-current={active ? 'page' : undefined}
            className={`border-[3px] border-ink px-3 py-1.5 font-display text-sm font-bold ${active ? 'bg-yellow shadow-brutal-xs' : 'bg-card hover:bg-yellow/40'}`}>
            {tab.label}{tab.label === 'Saved' && state.bookmarks.length > 0 ? ` (${state.bookmarks.length})` : ''}
          </Link>
        );
      })}
    </nav>
  );
}
