'use client';

import { SessionProvider, signIn, useSession } from 'next-auth/react';
import { ProgressProvider } from '@/lib/progress/progress-context';
import { PublicHome } from '@/components/auth/public-home';

function GoogleSignIn() {
  return (
    <button
      type="button"
      onClick={() => void signIn('google', { redirectTo: window.location.href })}
      className="btn btn-dark min-h-[40px] px-3 text-sm"
    >
      <span aria-hidden className="font-display text-base font-bold">G</span> Sign in with Google
    </button>
  );
}

type HomeStats = { total: number; patternTitles: string[]; visualized: number };

function AuthenticatedApp({ children, homeStats }: { children: React.ReactNode; homeStats: HomeStats }) {
  const { status } = useSession();

  if (status === 'loading') {
    return <main className="mx-auto flex min-h-[55vh] max-w-xl items-center justify-center font-mono text-sm">Loading your account…</main>;
  }

  if (status !== 'authenticated') {
    return <PublicHome {...homeStats} action={<GoogleSignIn />} />;
  }

  return <ProgressProvider>{children}</ProgressProvider>;
}

export function AuthShell({ children, homeStats }: { children: React.ReactNode; homeStats: HomeStats }) {
  return (
    <SessionProvider>
      <AuthenticatedApp homeStats={homeStats}>{children}</AuthenticatedApp>
    </SessionProvider>
  );
}
