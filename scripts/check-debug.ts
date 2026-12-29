/**
 * Focused checks for the JavaScript debugger.
 *
 * Run with: bun scripts/check-debug.ts
 *
 * Each case runs the user's own code through the real instrumentation sandbox
 * and asserts facts about the recorded trace.
 */
import { debugJavaScript } from '../src/lib/debug/run';
import { instrumentJavaScript } from '../src/lib/debug/instrument';

let checks = 0;
let failures = 0;

function check(label: string, condition: boolean, detail?: string) {
  checks += 1;
  if (!condition) {
    failures += 1;
    console.error(`FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

const semicolonFree = `function threeSum(nums) {
  let triplets = []
  let i = 1
  let j = 2
  let k = 0
  while (i < j && j < nums.length - 1) {
    const sum = nums[i] + nums[j] + nums[k]
    if (sum === 0) triplets.push([nums[k], nums[i], nums[j]])
    k++
    i++
  }
  return triplets
}`;
const semicolonFreeRun = debugJavaScript(semicolonFree, 'threeSum', [[-1, 0, 1, 2, -1, -4]]);
check('semicolon-free declarations debug successfully', semicolonFreeRun.status === 'ok', semicolonFreeRun.error);
check('semicolon-free declarations produce steps', semicolonFreeRun.steps.length > 0);

const forLoop = `function count(n) {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    console.log(i);
    sum += i;
  }
  return sum;
}`;

const forRun = debugJavaScript(forLoop, 'count', [5]);
check('for loop status', forRun.status === 'ok', forRun.error);
const iterations = forRun.steps.filter((step) => step.kind === 'iteration');
check('for loop has 5 iterations', iterations.length === 5, String(iterations.length));
check('for loop logs', forRun.logs.join(',') === '0,1,2,3,4', forRun.logs.join(','));
const endCondition = [...forRun.steps].reverse().find((step) => step.kind === 'condition');
check('final condition is false', endCondition?.condition?.result === false, JSON.stringify(endCondition?.condition));
const lastReturned = [...forRun.steps].reverse().find((step) => step.kind === 'return');
check('return value recorded', lastReturned?.returned === '10', lastReturned?.returned);
check(
  'loop variable is visible at the iteration step',
  iterations[0]?.vars.some((v) => v.name === 'i' && v.value === '0'),
  JSON.stringify(iterations[0]?.vars),
);
check(
  'loop label is compact',
  iterations[0]?.loops[0]?.label === 'for (let i = 0; i < n; i++)',
  iterations[0]?.loops[0]?.label,
);
check(
  'loop line has one statement step, not two',
  forRun.steps.filter((step) => step.line === 3 && step.kind === 'statement').length === 1,
  String(forRun.steps.filter((step) => step.line === 3 && step.kind === 'statement').length),
);
check(
  'loop variable reaches n',
  forRun.steps.some((step) => step.vars.some((v) => v.name === 'i' && v.value === '4')),
  'no i = 4',
);
check('line numbers in range', forRun.steps.every((step) => step.line >= 1 && step.line <= forLoop.split('\n').length));

const whileCode = `function shrink(n) {
  let total = 0;
  while (n > 0) {
    total += n;
    n--;
  }
  return total;
}`;
const whileRun = debugJavaScript(whileCode, 'shrink', [4]);
check('while loop iterations', whileRun.steps.filter((s) => s.kind === 'iteration').length === 4);
check('while loop return', [...whileRun.steps].reverse().find((s) => s.kind === 'return')?.returned === '10');

const nested = `function pairs(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out.push(i + '' + j);
    }
  }
  return out;
}`;
const nestedRun = debugJavaScript(nested, 'pairs', [3]);
check(
  'nested loops produce 9 inner iterations',
  nestedRun.steps.filter((s) => s.kind === 'iteration' && s.loops.length === 2).length === 9,
);
const innerStep = nestedRun.steps.find((s) => s.kind === 'iteration' && s.loops.length === 2);
check('nested loops expose both loops', Boolean(innerStep), 'no step with 2 active loops');
check(
  'inner loop counts 1..3',
  innerStep?.loops[1]?.iteration === 1 && innerStep?.loops[0]?.iteration === 1,
  JSON.stringify(innerStep?.loops),
);

const branching = `function sign(n) {
  if (n > 0) {
    return 'positive';
  } else {
    return 'not positive';
  }
}`;
const branchRun = debugJavaScript(branching, 'sign', [-2]);
const branchStep = branchRun.steps.find((s) => s.kind === 'branch');
check('else branch is recorded', branchStep?.branch === 'else', JSON.stringify(branchStep?.branch));
check('condition result is false', branchRun.steps.find((s) => s.kind === 'condition')?.condition?.result === false);

const swapCode = `function reverse(nums) {
  let left = 0;
  let right = nums.length - 1;
  while (left < right) {
    const temp = nums[left];
    nums[left] = nums[right];
    nums[right] = temp;
    left++;
    right--;
  }
  return nums;
}`;
const swapRun = debugJavaScript(swapCode, 'reverse', [[1, 2, 3]]);
check('swap return', [...swapRun.steps].reverse().find((s) => s.kind === 'return')?.returned === '[3, 2, 1]');
check(
  'array mutation is visible',
  swapRun.steps.some((s) => s.vars.some((v) => v.name === 'nums' && v.value === '[3, 2, 1]')),
  'no mutated snapshot',
);

const recursion = `function fact(n) {
  if (n <= 1) return 1;
  return n * fact(n - 1);
}`;
const recursionRun = debugJavaScript(recursion, 'fact', [4]);
check('recursion result', [...recursionRun.steps].reverse().find((s) => s.kind === 'return')?.returned === '24');
const deepest = Math.max(...recursionRun.steps.map((s) => s.stack.length));
check('recursion records a deep call stack', deepest === 5, String(deepest));
check(
  'base case reached',
  recursionRun.steps.some((s) => s.condition?.text.includes('n <= 1') && s.condition?.result === true),
  'base case not shown',
);

const mapCode = `function track(nums) {
  const seen = new Map();
  for (const n of nums) {
    seen.set(n, (seen.get(n) || 0) + 1);
  }
  return seen.size;
}`;
const mapRun = debugJavaScript(mapCode, 'track', [[1, 1, 2]]);
check(
  'map contents are recorded',
  mapRun.steps.some((s) => s.vars.some((v) => v.name === 'seen' && v.value.includes('Map{'))),
  'no Map snapshot',
);

const broken = `function f( {
  return 1;
}`;
const brokenRun = debugJavaScript(broken, 'f', []);
check('syntax error status', brokenRun.status === 'syntax', brokenRun.status);
check('syntax error line', typeof brokenRun.errorLine === 'number', String(brokenRun.errorLine));

const throws = `function boom(n) {
  const value = n * 2;
  throw new Error('bad ' + value);
}`;
const throwsRun = debugJavaScript(throws, 'boom', [3]);
check('runtime error status', throwsRun.status === 'error', throwsRun.status);
check('runtime error message', Boolean(throwsRun.error?.includes('bad 6')), throwsRun.error);
check('runtime error line', throwsRun.errorLine === 3, String(throwsRun.errorLine));
check('steps before the error are kept', throwsRun.steps.length > 0);

const endless = `function spin() {
  let i = 0;
  while (true) {
    i++;
  }
}`;
const endlessRun = debugJavaScript(endless, 'spin', []);
check(
  'infinite loop is stopped',
  endlessRun.status === 'timeout' || endlessRun.status === 'limit',
  endlessRun.status,
);
check('a stopped run still returns steps', endlessRun.steps.length > 0);

const missing = `function other() { return 1; }`;
const missingRun = debugJavaScript(missing, 'twoSum', []);
check('missing function is reported', missingRun.status === 'error', missingRun.status);

const arrow = `const double = (x) => x * 2;
function useIt(x) {
  return double(x);
}`;
const arrowRun = debugJavaScript(arrow, 'useIt', [4]);
check('expression arrow function still runs', arrowRun.status === 'ok', arrowRun.error);
check(
  'expression arrow return is recorded',
  arrowRun.steps.some((s) => s.kind === 'return' && s.returned === '8'),
  JSON.stringify(arrowRun.steps.filter((s) => s.kind === 'return')),
);

const edited = instrumentJavaScript('function a() { return 1; }');
check('instrumentation keeps one line', edited.ok && edited.code.split('\n').length === 1);

const rightPointer = `function moveZeroes(nums) {
  let i = 0;
  let j = nums.length - 1;
  while (i < j) { break; }
}`;
for (const nums of [[0, 1, 0, 3, 12], [0, 1, 0, 3, 1, 2], []]) {
  const run = debugJavaScript(rightPointer, 'moveZeroes', [nums]);
  const firstCondition = run.steps.find((s) => s.kind === 'condition');
  check(`array length recorded for ${JSON.stringify(nums)}`,
    firstCondition?.vars.some((v) => v.name === 'nums' && v.arrayLength === nums.length) ?? false);
  check(`right pointer matches last index for length ${nums.length}`,
    firstCondition?.vars.some((v) => v.name === 'j' && v.value === String(nums.length - 1)) ?? false);
}

// Line numbers must not drift: each recorded statement line must exist in the source.
const sourceLines = forLoop.split('\n');
for (const step of forRun.steps) {
  check(`line ${step.line} exists`, Boolean(sourceLines[step.line - 1]), `step ${step.index}`);
}

console.log(`${checks - failures}/${checks} checks passed`);
if (failures > 0) process.exit(1);
