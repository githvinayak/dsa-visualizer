'use client';

import { SessionProvider, signIn, useSession } from 'next-auth/react';
import { ProgressProvider } from '@/lib/progress/progress-context';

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
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <p className="label-mono mb-2">DSA / LAB</p>
        <h1 className="font-display text-3xl font-bold">Sign in to save your progress</h1>
        <p className="mb-5 mt-2 text-sm text-ink-soft">Use your Google account to continue your solutions from any browser.</p>
        <GoogleSignIn />
      </main>
    );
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
