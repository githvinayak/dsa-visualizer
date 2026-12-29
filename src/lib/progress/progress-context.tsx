'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Language } from '@/lib/problems/types';
import { useSession } from 'next-auth/react';
import {
  DEFAULT_STATE,
  STORAGE_KEY,
  computeStreak,
  sanitizeState,
  todayISO,
  type LabSettings,
  type LabState,
  type SolutionRun,
} from '@/lib/progress/types';

interface ProgressContextValue {
  state: LabState;
  ready: boolean;
  solvedCount: number;
  attemptedCount: number;
  streak: number;
  isBookmarked: (id: string) => boolean;
  statusOf: (id: string) => 'new' | 'attempted' | 'solved';
  toggleBookmark: (id: string) => void;
  recordVisit: (id: string) => void;
  recordAttempt: (id: string) => void;
  recordSolved: (id: string) => void;
  recordRun: (run: SolutionRun) => void;
  getCode: (id: string, language: Language) => string | undefined;
  setCode: (id: string, language: Language, code: string) => void;
  isReviewed: (id: string, day: number) => boolean;
  toggleReview: (id: string, day: number) => void;
  isMasteryChecked: (patternId: string, skillId: string) => boolean;
  toggleMastery: (patternId: string, skillId: string) => void;
  saveSettings: (patch: Partial<LabSettings>) => void;
  syncStatus: 'idle' | 'saving' | 'saved' | 'error';
  retrySync: () => void;
  importState: (raw: unknown) => boolean;
  resetProgress: () => void;
  updateJsLearning: (update: (current: NonNullable<LabState['jsLearning']>) => NonNullable<LabState['jsLearning']>) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

/**
 * Account-backed progress store with a per-account local cache for offline use.
 * Actions remain stable callbacks so components can depend on them safely.
 */
export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status: authStatus } = useSession();
  const userId = session?.user?.id;
  const localKey = userId ? `${STORAGE_KEY}:${userId}` : STORAGE_KEY;
  const [state, setState] = useState<LabState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  const syncQueue = useRef<Promise<void>>(Promise.resolve());
  const syncVersion = useRef(0);
  const [syncStatus, setSyncStatus] = useState<ProgressContextValue['syncStatus']>('idle');
  const [syncAttempt, setSyncAttempt] = useState(0);

  useEffect(() => {
    if (authStatus !== 'authenticated' || !userId) return;
    let cancelled = false;
    const load = async () => {
      let local = DEFAULT_STATE;
      try {
        const stored = window.localStorage.getItem(localKey) ?? window.localStorage.getItem(STORAGE_KEY);
        if (stored) local = sanitizeState(JSON.parse(stored));
      } catch { /* Keep defaults when local storage is corrupt or blocked. */ }
      let initial = local;
      try {
        const response = await fetch('/api/state');
        if (response.ok) {
          const data = (await response.json()) as { state?: unknown };
          if (data.state) initial = sanitizeState(data.state);
          else if (JSON.stringify(local) !== JSON.stringify(DEFAULT_STATE)) {
            await fetch('/api/state', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ state: local }) });
          }
        }
      } catch { /* Local state remains usable while MongoDB is offline. */ }
      if (cancelled) return;
      setState(initial);
      readyRef.current = true;
      setReady(true);
    };
    void load();
    return () => { cancelled = true; };
  }, [authStatus, userId, localKey]);

  useEffect(() => {
    if (!readyRef.current || !userId) return;
    try {
      window.localStorage.setItem(localKey, JSON.stringify(state));
    } catch {
      // Storage full or blocked: the session still works in memory.
    }
    const version = ++syncVersion.current;
    setSyncStatus('saving');
    const timer = window.setTimeout(() => {
      syncQueue.current = syncQueue.current.then(async () => {
        if (version !== syncVersion.current) return;
        try {
          const response = await fetch('/api/state', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ state }),
          });
          if (!response.ok) throw new Error('Save failed');
          if (version === syncVersion.current) setSyncStatus('saved');
        } catch {
          if (version === syncVersion.current) setSyncStatus('error');
        }
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [state, localKey, userId, syncAttempt]);

  const retrySync = useCallback(() => setSyncAttempt((attempt) => attempt + 1), []);

  // Keep several open tabs from overwriting each other's progress.
  useEffect(() => {
    if (!userId) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== localKey || !event.newValue) return;
      try {
        setState(sanitizeState(JSON.parse(event.newValue)));
      } catch {
        // Ignore malformed writes from other tabs.
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [localKey, userId]);

  const patchProgress = useCallback(
    (id: string, status: 'attempted' | 'solved', incrementAttempt: boolean, markVisited: boolean) => {
      setState((prev) => {
        const current = prev.progress[id];
        const day = todayISO();
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [id]: {
              status: status === 'solved' ? 'solved' : current?.status ?? 'attempted',
              attempts: (current?.attempts ?? 0) + (incrementAttempt ? 1 : 0),
              solvedAt: status === 'solved' ? current?.solvedAt ?? new Date().toISOString() : current?.solvedAt,
              lastVisitedAt: markVisited ? new Date().toISOString() : current?.lastVisitedAt ?? new Date().toISOString(),
            },
          },
          activity: prev.activity.includes(day) ? prev.activity : [...prev.activity, day].sort(),
        };
      });
    },
    [],
  );

  const toggleBookmark = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(id) ? prev.bookmarks.filter((b) => b !== id) : [...prev.bookmarks, id],
    }));
  }, []);

  const recordVisit = useCallback(
    (id: string) => patchProgress(id, 'attempted', false, true),
    [patchProgress],
  );

  const recordAttempt = useCallback(
    (id: string) => patchProgress(id, 'attempted', true, true),
    [patchProgress],
  );

  const recordSolved = useCallback(
    (id: string) => patchProgress(id, 'solved', true, true),
    [patchProgress],
  );

  const recordRun = useCallback((run: SolutionRun) => {
    setState((prev) => ({ ...prev, runs: [...(prev.runs ?? []), run].slice(-500) }));
    void fetch('/api/runs', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ run }),
    }).catch(() => { /* Run summary remains in local state for the next state sync. */ });
  }, []);

  const setCode = useCallback((id: string, language: Language, code: string) => {
    setState((prev) => ({
      ...prev,
      code: { ...prev.code, [id]: { ...prev.code[id], [language]: code } },
    }));
  }, []);

  const getCode = useCallback(
    (id: string, language: Language) => state.code[id]?.[language],
    [state.code],
  );

  const toggleReview = useCallback((id: string, day: number) => {
    setState((prev) => {
      const current = prev.reviews?.[id] ?? [];
      const next = current.includes(day) ? current.filter((item) => item !== day) : [...current, day].sort((a, b) => a - b);
      return { ...prev, reviews: { ...(prev.reviews ?? {}), [id]: next } };
    });
  }, []);

  const toggleMastery = useCallback((patternId: string, skillId: string) => {
    setState((prev) => {
      const current = prev.mastery?.[patternId] ?? [];
      const next = current.includes(skillId) ? current.filter((item) => item !== skillId) : [...current, skillId];
      return { ...prev, mastery: { ...(prev.mastery ?? {}), [patternId]: next } };
    });
  }, []);

  const saveSettings = useCallback((patch: Partial<LabSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const updateJsLearning = useCallback<ProgressContextValue['updateJsLearning']>((update) => {
    setState((prev) => ({
      ...prev,
      jsLearning: update(prev.jsLearning ?? { statuses: {}, drafts: {}, revision: '', missed: [] }),
    }));
  }, []);

  const importState = useCallback((raw: unknown) => {
    setState(sanitizeState(raw));
    return true;
  }, []);

  const resetProgress = useCallback(() => {
    setState({ ...DEFAULT_STATE, code: {}, reviews: {}, mastery: {} });
    void fetch('/api/runs', { method: 'DELETE' }).catch(() => { /* State reset still works locally. */ });
  }, []);

  const value = useMemo<ProgressContextValue>(() => {
    const solvedCount = Object.values(state.progress).filter((p) => p.status === 'solved').length;
    const attemptedCount = Object.values(state.progress).filter((p) => p.status === 'attempted').length;
    const bookmarkSet = new Set(state.bookmarks);

    return {
      state,
      ready,
      solvedCount,
      attemptedCount,
      streak: computeStreak(state.activity),
      isBookmarked: (id) => bookmarkSet.has(id),
      statusOf: (id) => state.progress[id]?.status ?? 'new',
      toggleBookmark,
      recordVisit,
      recordAttempt,
      recordSolved,
      recordRun,
      getCode,
      setCode,
      isReviewed: (id, day) => (state.reviews?.[id] ?? []).includes(day),
      toggleReview,
      isMasteryChecked: (patternId, skillId) => (state.mastery?.[patternId] ?? []).includes(skillId),
      toggleMastery,
      saveSettings,
      syncStatus,
      retrySync,
      importState,
      resetProgress,
      updateJsLearning,
    };
  }, [
    state,
    ready,
    toggleBookmark,
    recordVisit,
    recordAttempt,
    recordSolved,
    recordRun,
    getCode,
    setCode,
    toggleReview,
    toggleMastery,
    saveSettings,
    syncStatus,
    retrySync,
    importState,
    resetProgress,
    updateJsLearning,
  ]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
