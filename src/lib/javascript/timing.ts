/** Deterministic browser-clock model. Timers run before events at the same timestamp. */
export function timingTrace(times: number[], wait: number, mode: 'debounce' | 'throttle', leading: boolean, trailing: boolean): number[] {
  const calls: number[] = [];
  if (!times.length || wait <= 0 || (!leading && !trailing)) return calls;
  if (mode === 'debounce') {
    let due: number | null = null;
    let pending = false;
    for (const t of times) {
      if (due !== null && due <= t) {
        if (trailing && pending) calls.push(due);
        due = null; pending = false;
      }
      if (due === null && leading) calls.push(t);
      else pending = true;
      due = t + wait;
    }
    if (due !== null && trailing && pending) calls.push(due);
    return calls;
  }
  let nextAllowed = -Infinity;
  let pendingAt: number | null = null;
  for (const t of times) {
    if (pendingAt !== null && pendingAt <= t) {
      calls.push(pendingAt);
      nextAllowed = pendingAt + wait;
      pendingAt = null;
    }
    if (t >= nextAllowed) {
      if (leading) {
        calls.push(t);
        nextAllowed = t + wait;
      } else {
        nextAllowed = t + wait;
        if (trailing) pendingAt = nextAllowed;
      }
    } else if (trailing) pendingAt = nextAllowed;
  }
  if (pendingAt !== null && trailing) calls.push(pendingAt);
  return calls;
}

export function matchesPrediction(answer: string, expected: string): boolean {
  const normalize = (value: string) => value.trim().replace(/\s+/g, ' ');
  return normalize(answer) === normalize(expected);
}
