'use client';

import { SessionProvider, signIn, useSession } from 'next-auth/react';
import { ProgressProvider } from '@/lib/progress/progress-context';
import { PublicLanding } from '@/components/auth/public-landing';

function GoogleSignIn() {
  return (
    <button
      type="button"
      onClick={() => void signIn('google', { redirectTo: window.location.href })}
      className="btn btn-dark min-h-[48px] px-5 text-sm"
    >
      Continue with Google
    </button>
  );
}

function AuthenticatedApp({ children }: { children: React.ReactNode }) {
  const { status } = useSession();

  if (status === 'loading') {
    return <main className="mx-auto flex min-h-[55vh] max-w-xl items-center justify-center font-mono text-sm">Loading your account…</main>;
  }

  if (status !== 'authenticated') {
    return <PublicLanding action={<GoogleSignIn />} />;
  }

  return <ProgressProvider>{children}</ProgressProvider>;
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </SessionProvider>
  );
}
