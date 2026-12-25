import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/layout/site-header';
import { Footer } from '@/components/layout/footer';
import { AuthShell } from '@/components/auth/auth-shell';
import { curriculum, getCatalogStats } from '@/lib/problems/registry';

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700'],
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'DSA Lab — see algorithms run',
    template: '%s · DSA Lab',
  },
  description:
    'An interactive algorithm laboratory. Step through DSA problems, watch data structures change, and run your own JavaScript and Java.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { total, visualized } = getCatalogStats();
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-paper font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:border-[3px] focus:border-ink focus:bg-yellow focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:font-bold"
        >
          Skip to content
        </a>
        <AuthShell homeStats={{ total, visualized, patternTitles: curriculum.map((pattern) => pattern.title) }}>
          <SiteHeader />
          <main id="main" className="mx-auto w-full max-w-[1600px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <Footer />
        </AuthShell>
      </body>
    </html>
  );
}
