import type { Difficulty } from '@/lib/problems/types';

const STYLES: Record<Difficulty, string> = {
  easy: 'bg-mint text-ink',
  medium: 'bg-yellow text-ink',
  hard: 'bg-orange text-ink',
};

export function DifficultyBadge({ difficulty, size = 'md' }: { difficulty: Difficulty; size?: 'sm' | 'md' }) {
  return (
    <span
      className={`inline-flex items-center border-2 border-ink font-mono font-bold uppercase tracking-wide ${STYLES[difficulty]} ${
        size === 'sm' ? 'px-1.5 py-0 text-[9px]' : 'px-2 py-0.5 text-2xs'
      }`}
    >
      {difficulty}
    </span>
  );
}
