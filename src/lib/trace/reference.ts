import type { CodeLine } from '@/lib/problems/types';

export interface ReferenceCode {
  source: string;
  /** 1-based line numbers, keyed by trace line key. */
  lineMap: Record<string, number>;
}

/**
 * Build the reference source and a key -> line-number map from an annotated
 * code block. Trace steps reference keys, so the highlighted line never drifts
 * when the reference implementation changes.
 */
export function buildReference(lines: CodeLine[]): ReferenceCode {
  const lineMap: Record<string, number> = {};
  const sourceLines = lines.map((line, i) => {
    if (line.key) lineMap[line.key] = i + 1;
    return line.text;
  });
  return { source: sourceLines.join('\n'), lineMap };
}
