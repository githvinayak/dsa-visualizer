'use client';

import { useProgress } from '@/lib/progress/progress-context';

export function BookmarkButton({ problemId, compact = false }: { problemId: string; compact?: boolean }) {
  const { isBookmarked, toggleBookmark } = useProgress();
  const saved = isBookmarked(problemId);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved problems' : 'Save this problem'}
      title={saved ? 'Remove from saved' : 'Save problem'}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleBookmark(problemId);
      }}
      className={`inline-flex items-center justify-center border-2 border-ink transition-colors ${
        saved ? 'bg-yellow' : 'bg-card hover:bg-yellow/40'
      } ${compact ? 'h-8 w-8 text-sm' : 'h-9 gap-1.5 px-2 font-mono text-2xs font-bold uppercase'}`}
    >
      <span aria-hidden>{saved ? '★' : '☆'}</span>
      {!compact ? <span>{saved ? 'Saved' : 'Save'}</span> : null}
    </button>
  );
}
