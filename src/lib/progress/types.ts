import type { Language } from '@/lib/problems/types';

export interface ProblemProgress {
  status: 'attempted' | 'solved';
  attempts: number;
  solvedAt?: string;
  lastVisitedAt: string;
}

export interface LabSettings {
  fontSize: number;
  defaultSpeed: number;
  wordWrap: boolean;
}

export interface SolutionRun {
  problemId: string;
  language: Language;
  durationMs: number;
  passed: number;
  total: number;
  success: boolean;
  completedAt: string;
}

export interface LabState {
  version: 1;
  bookmarks: string[];
  progress: Record<string, ProblemProgress>;
  /** ISO dates (YYYY-MM-DD), oldest first, unique. */
  activity: string[];
  code: Record<string, Partial<Record<Language, string>>>;
  settings: LabSettings;
  /** Revision days (from REVISION_STEPS) marked done, per problem id. */
  reviews?: Record<string, number[]>;
  /** Mastery checklist ticks, per pattern id -> skill ids. */
  mastery?: Record<string, string[]>;
  /** Recent execution measurements, newest last. */
  runs?: SolutionRun[];
  jsLearning?: {
    statuses: Record<string, 'in-progress' | 'completed'>;
    drafts: Record<string, string>;
    revision: string;
    missed: string[];
    skills?: Record<string, string[]>;
    weak?: Record<string, string>;
    routine?: Record<string, string[]>;
  };
}

export const DEFAULT_STATE: LabState = {
  version: 1,
  bookmarks: [],
  progress: {},
  activity: [],
  code: {},
  settings: { fontSize: 13, defaultSpeed: 1, wordWrap: false },
  reviews: {},
  mastery: {},
  runs: [],
  jsLearning: { statuses: {}, drafts: {}, revision: '', missed: [], skills: {}, weak: {}, routine: {} },
};

export const STORAGE_KEY = 'dsa-lab:state:v1';

export function todayISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Counts consecutive study days ending today (or yesterday, so a streak is not
 * lost before the day's first visit).
 */
export function computeStreak(activity: string[], today = todayISO()): number {
  const days = new Set(activity);
  if (days.size === 0) return 0;

  const cursor = new Date(`${today}T12:00:00`);
  if (!days.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (days.has(todayISO(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function isLanguageRecord(value: unknown): value is Partial<Record<Language, string>> {
  if (!value || typeof value !== 'object') return false;
  return Object.values(value as Record<string, unknown>).every((v) => typeof v === 'string');
}

/** Defensive load: unknown or corrupt stored data falls back to defaults. */
export function sanitizeState(raw: unknown): LabState {
  if (!raw || typeof raw !== 'object') return DEFAULT_STATE;
  const input = raw as Partial<LabState>;
  const progress: Record<string, ProblemProgress> = {};
  if (input.progress && typeof input.progress === 'object') {
    for (const [id, value] of Object.entries(input.progress)) {
      if (!value || typeof value !== 'object') continue;
      const p = value as Partial<ProblemProgress>;
      if (p.status !== 'attempted' && p.status !== 'solved') continue;
      progress[id] = {
        status: p.status,
        attempts: typeof p.attempts === 'number' ? p.attempts : 0,
        solvedAt: typeof p.solvedAt === 'string' ? p.solvedAt : undefined,
        lastVisitedAt: typeof p.lastVisitedAt === 'string' ? p.lastVisitedAt : new Date().toISOString(),
      };
    }
  }
  const code: Record<string, Partial<Record<Language, string>>> = {};
  if (input.code && typeof input.code === 'object') {
    for (const [id, value] of Object.entries(input.code)) {
      if (isLanguageRecord(value)) code[id] = value;
    }
  }
  const reviews: Record<string, number[]> = {};
  if (input.reviews && typeof input.reviews === 'object') {
    for (const [id, value] of Object.entries(input.reviews)) {
      if (!Array.isArray(value)) continue;
      reviews[id] = value.filter((day): day is number => typeof day === 'number' && Number.isFinite(day));
    }
  }
  const mastery: Record<string, string[]> = {};
  if (input.mastery && typeof input.mastery === 'object') {
    for (const [id, value] of Object.entries(input.mastery)) {
      if (!Array.isArray(value)) continue;
      mastery[id] = value.filter((skill): skill is string => typeof skill === 'string');
    }
  }
  const runs = Array.isArray(input.runs)
    ? input.runs.filter((run): run is SolutionRun => Boolean(run && typeof run.problemId === 'string' && (run.language === 'javascript' || run.language === 'java') && typeof run.durationMs === 'number' && typeof run.passed === 'number' && typeof run.total === 'number' && typeof run.success === 'boolean' && typeof run.completedAt === 'string')).slice(-500)
    : [];
  const js = input.jsLearning;
  const statuses: Record<string, 'in-progress' | 'completed'> = {};
  const drafts: Record<string, string> = {};
  const stringLists = (value: unknown): Record<string, string[]> => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).slice(0, 200).filter(([, list]) => Array.isArray(list))
      .map(([key, list]) => [key, (list as unknown[]).filter((v): v is string => typeof v === 'string').slice(0, 20)]));
  };
  const weak: Record<string, string> = {};
  if (js?.weak && typeof js.weak === 'object') {
    for (const [key, value] of Object.entries(js.weak).slice(0, 100)) {
      if (typeof value === 'string') weak[key] = value.slice(0, 1000);
    }
  }
  if (js && typeof js === 'object') {
    for (const [key, value] of Object.entries(js.statuses ?? {})) {
      if (value === 'in-progress' || value === 'completed') statuses[key] = value;
    }
    for (const [key, value] of Object.entries(js.drafts ?? {})) {
      if (typeof value === 'string' && value.length <= 20000) drafts[key] = value;
    }
  }
  return {
    version: 1,
    bookmarks: Array.isArray(input.bookmarks)
      ? input.bookmarks.filter((b): b is string => typeof b === 'string')
      : [],
    progress,
    activity: Array.isArray(input.activity)
      ? Array.from(new Set(input.activity.filter((d): d is string => typeof d === 'string'))).sort()
      : [],
    code,
    settings: {
      fontSize:
        typeof input.settings?.fontSize === 'number' && input.settings.fontSize >= 11
          ? input.settings.fontSize
          : DEFAULT_STATE.settings.fontSize,
      defaultSpeed:
        typeof input.settings?.defaultSpeed === 'number' &&
        [0.5, 1, 1.5, 2].includes(input.settings.defaultSpeed)
          ? input.settings.defaultSpeed
          : DEFAULT_STATE.settings.defaultSpeed,
      wordWrap: Boolean(input.settings?.wordWrap),
    },
    reviews,
    mastery,
    runs,
    jsLearning: {
      statuses,
      drafts,
      revision: typeof js?.revision === 'string' ? js.revision.slice(0, 20000) : '',
      missed: Array.isArray(js?.missed) ? js.missed.filter((v): v is string => typeof v === 'string').slice(-100) : [],
      skills: stringLists(js?.skills),
      weak,
      routine: stringLists(js?.routine),
    },
  };
}

/** ISO date `days` after the given ISO date. */
export function addDaysISO(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  date.setDate(date.getDate() + days);
  return todayISO(date);
}

/** Whole days from `fromISO` to `toISO` (negative when `toISO` is earlier). */
export function daysBetweenISO(fromISO: string, toISO: string): number {
  const from = new Date(`${fromISO}T12:00:00`).getTime();
  const to = new Date(`${toISO}T12:00:00`).getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.round((to - from) / 86_400_000);
}
