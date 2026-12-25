'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/icon';

export function ThemeToggle() {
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
    <button type="button" onClick={toggleTheme} aria-pressed={dark}
      className="border-[3px] border-ink bg-card px-2.5 py-1 hover:bg-yellow"
      title="Toggle dark theme" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
}
