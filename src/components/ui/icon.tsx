import type { SVGProps } from 'react';

const paths = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
  moon: <path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11z" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  shuffle: <><path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-6m3-5c1-1 2-1 4-1h3m-4-4 4 4-4 4" /></>,
  play: <path d="m8 5 11 7-11 7z" />,
  bug: <><rect x="8" y="8" width="8" height="12" rx="4" /><path d="m9 8-2-3m8 3 2-3M4 11h4m8 0h4M4 16h4m8 0h4M12 9v10" /></>,
  pause: <><path d="M8 5v14m8-14v14" /></>,
  previous: <><path d="m15 6-6 6 6 6" /></>,
  next: <><path d="m9 6 6 6-6 6" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
  logout: <><path d="M10 17v3H5V4h5v3m4 10 5-5-5-5m-5 5h10" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3" /></>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5M4 17v3h16v-3" /></>,
  trash: <><path d="M4 7h16m-11 0V4h6v3M7 7l1 13h8l1-13M10 10v7m4-7v7" /></>,
} satisfies Record<string, React.ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
