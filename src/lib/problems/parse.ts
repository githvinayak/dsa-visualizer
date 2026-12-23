import type { ParseResult } from '@/lib/trace/types';

export interface ParseFailure {
  ok: false;
  error: string;
}

export function fail(error: string): ParseFailure {
  return { ok: false, error };
}

/** Accepts `[1,2,3]`, `1, 2, 3` or `1 2 3`. */
export function splitList(input: string): string[] | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const inner = trimmed.startsWith('[') && trimmed.endsWith(']') ? trimmed.slice(1, -1) : trimmed;
  if (!inner.trim()) return [];
  const parts = inner
    .split(inner.includes(',') ? ',' : /\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return parts;
}

export function parseNumberList(input: string): { ok: true; value: number[] } | { ok: false; error: string } {
  const parts = splitList(input);
  if (parts === null) return { ok: false, error: 'Enter one or more numbers, for example [3, 1, 4].' };
  const value: number[] = [];
  for (const part of parts) {
    if (!/^-?\d+(\.\d+)?$/.test(part)) {
      return { ok: false, error: `"${part}" is not a number. Use whole numbers separated by commas.` };
    }
    value.push(Number(part));
  }
  return { ok: true, value };
}

export function parseIntList(
  input: string,
  options: { minLength?: number; maxLength?: number; min?: number; max?: number } = {},
): { ok: true; value: number[] } | { ok: false; error: string } {
  const { minLength = 0, maxLength = 500, min = -100000, max = 100000 } = options;
  const parsed = parseNumberList(input);
  if (!parsed.ok) return parsed;
  const value = parsed.value;
  if (value.length < minLength) {
    return { ok: false, error: `Enter at least ${minLength} number${minLength === 1 ? '' : 's'}.` };
  }
  if (value.length > maxLength) {
    return { ok: false, error: `Keep the input to ${maxLength} numbers or fewer.` };
  }
  if (value.some((n) => !Number.isInteger(n))) {
    return { ok: false, error: 'This problem needs whole numbers.' };
  }
  if (value.some((n) => n < min || n > max)) {
    return {
      ok: false,
      error: `Each value must be between ${min} and ${max}.`,
    };
  }
  return { ok: true, value };
}

export function previewOf(value: unknown): string {
  const json = JSON.stringify(value);
  return json.length > 80 ? `${json.slice(0, 77)}…` : json;
}

export function formatValue(value: unknown): string {
  if (typeof value === 'string') return `"${value}"`;
  if (value === undefined) return 'undefined';
  return JSON.stringify(value) ?? String(value);
}
