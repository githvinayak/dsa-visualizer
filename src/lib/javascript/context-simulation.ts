export type ContextScenario = 'nested' | 'recursive' | 'closure' | 'bindings';
export type Binding = { state: 'uninitialized' | 'value'; value?: string };
export interface Environment {
  id: number;
  name: string;
  outer: number | null;
  bindings: Record<string, Binding>;
}
export interface ContextSnapshot {
  action: string;
  stack: number[];
  environments: Environment[];
}

/** A teaching model of these specific programs, not engine memory inspection. */
export function contextTrace(scenario: ContextScenario, n = 3): ContextSnapshot[] {
  const environments: Environment[] = [{ id: 0, name: 'global', outer: null, bindings: {} }];
  const stack = [0];
  const steps: ContextSnapshot[] = [];
  function record(action: string) {
    steps.push({
      action, stack: [...stack],
      environments: environments.map((e) => ({
        ...e, bindings: Object.fromEntries(Object.entries(e.bindings).map(([key, binding]) => [key, { ...binding }])),
      })),
    });
  }
  function enter(name: string, outer: number, bindings: Record<string, Binding>) {
    const id = environments.length;
    environments.push({ id, name, outer, bindings });
    stack.push(id);
    record(`Create ${name} context and push frame.`);
    return id;
  }
  function exit(value: string) {
    const id = stack.pop()!;
    record(`${environments[id].name} returns ${value}; resume caller.`);
  }
  const value = (v: string | number): Binding => ({ state: 'value', value: String(v) });
  record('Create the global context.');
  if (scenario === 'nested') {
    const outer = enter('outer', 0, { n: value(n) });
    enter('inner', outer, { x: value(3) });
    record('Read x locally and n through the outer environment link.');
    exit(String(3 + n)); exit(String(3 + n));
  } else if (scenario === 'recursive') {
    const limit = Math.max(1, Math.min(5, Math.floor(n)));
    for (let k = limit; k >= 1; k--) enter(`factorial(${k})`, 0, { n: value(k) });
    let result = 1;
    for (let k = 1; k <= limit; k++) { result *= k; exit(String(result)); }
  } else if (scenario === 'closure') {
    const factory = enter('makeCounter', 0, { n: value(n) });
    record('Create a closure that retains the factory environment.');
    exit('a function');
    for (let k = 1; k <= 2; k++) {
      enter('counter', factory, {});
      environments[factory].bindings.n = value(n + k);
      record('Update n through the captured environment link.');
      exit(String(n + k));
    }
  } else {
    const frame = enter('inspect', 0, { v: value('undefined'), x: { state: 'uninitialized' } });
    record('Declaration instantiation has initialized var v but not let x.');
    environments[frame].bindings.v = value(1);
    record('Evaluate the var initializer.');
    environments[frame].bindings.x = value(2);
    record('Initialize the lexical binding x.');
    exit('2');
  }
  return steps;
}

export function lookupContext(snapshot: ContextSnapshot, name: string): string[] {
  const path: string[] = [];
  let id: number | null = snapshot.stack[snapshot.stack.length - 1] ?? null;
  while (id !== null) {
    const env: Environment | undefined = snapshot.environments.find((e) => e.id === id);
    if (!env) break;
    const binding: Binding | undefined = Object.hasOwn(env.bindings, name) ? env.bindings[name] : undefined;
    path.push(`${env.name} #${env.id}: ${binding ? binding.state === 'uninitialized' ? 'uninitialized (TDZ)' : binding.value : 'not found'}`);
    if (binding) return path;
    id = env.outer;
  }
  return [...path, 'Unresolved identifier'];
}
