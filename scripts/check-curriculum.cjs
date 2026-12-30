const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(
  fs.readFileSync(filename, 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, filename);
const { curriculumUnits } = require('../src/data/javascript/curriculum/index.ts');
const specs = ['runtime','objects','async','functions','events','lifecycle','language']
  .flatMap((file) => Object.values(require('../src/data/javascript/curriculum/' + file + '.ts'))[0]);
const { exercises } = require('../src/data/javascript/exercises.ts');
const { assignmentDetails } = require('../src/data/javascript/deep/assignment-details.ts');
const { curriculumSolutions, curriculumChecks } = require('../src/lib/javascript/curriculum-answers.ts');

async function output(code) {
  const lines = [];
  vm.runInNewContext(code, {
    console: { log: (...args) => lines.push(args.map(String).join(' ')) },
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, AbortController, structuredClone,
  }, { timeout: 1000 });
  await new Promise((resolve) => setTimeout(resolve, 35));
  return lines.join('\n');
}

async function moduleOutput(code) {
  const files = {};
  let current;
  for (const line of code.split('\n')) {
    const match = line.match(/^\/\/ ([\w.-]+\.(?:mjs|cjs))\s*$/);
    if (match) { current = match[1]; files[current] = ''; }
    else if (current) files[current] += line + '\n';
  }
  const lines = [];
  const context = vm.createContext({ console: { log: (...args) => lines.push(args.map(String).join(' ')) } });
  const cjs = new Map();
  function requireFile(name) {
    name = name.replace(/^\.\//, '');
    if (cjs.has(name)) return cjs.get(name).exports;
    const module = { exports: {} };
    cjs.set(name, module);
    vm.runInContext('(function(module,exports,require){' + files[name] + '\n})', context)(module, module.exports, requireFile);
    return module.exports;
  }
  if (files['main.cjs']) requireFile('main.cjs');
  else {
    const modules = new Map();
    function getModule(name) {
      name = name.replace(/^\.\//, '');
      if (!modules.has(name)) modules.set(name, new vm.SourceTextModule(files[name], {
        context, identifier: name,
        importModuleDynamically: async (specifier) => {
          const mod = getModule(specifier);
          if (mod.status === 'unlinked') await mod.link((s) => getModule(s));
          if (mod.status === 'linked') await mod.evaluate();
          return mod;
        },
      }));
      return modules.get(name);
    }
    const main = getModule('main.mjs');
    await main.link((s) => getModule(s));
    await main.evaluate();
  }
  return lines.join('\n');
}

async function main() {
  assert.equal(curriculumUnits.length, 28);
  assert.equal(new Set(specs.map((s) => s.index)).size, 24);
  for (const [i, unit] of curriculumUnits.entries()) {
    assert.ok(unit.foundation.length && unit.diagram && unit.examples.length >= 13, 'lesson ' + i);
    assert.ok(unit.predictions.length >= 12 && unit.bugs.length >= 5, 'practice ' + i);
    assert.equal(unit.assignments.length, 5, 'assignments ' + i);
    assert.equal(unit.assessment.length, 15, 'assessment ' + i);
    for (const id of unit.assignments) {
      assert.ok(exercises.some((exercise) => exercise.id === id), 'exercise ' + id);
      assert.ok(assignmentDetails[id], 'contract ' + id);
    }
    for (const link of [...unit.dependencies, ...unit.related]) assert.ok(link >= 0 && link < 28 && link !== i, 'link ' + i + ':' + link);
  }

  // Assignment relevance is part of correctness: a valid exercise ID alone is not enough.
  const requiredAssignmentSets = {
    1: ['context-trace', 'lesson-8', 'lesson-9', 'lesson-3'],
    2: ['context-bindings', 'context-resolve', 'lesson-4', 'lesson-5'],
    3: ['context-counter', 'lesson-5', 'store', 'lesson-20'],
    4: ['context-resolve', 'context-bindings', 'lesson-5', 'lesson-3'],
    5: ['context-resolve', 'lesson-4', 'context-trace', 'context-counter'],
    6: ['lesson-27', 'lesson-18', 'debounce', 'throttle'],
    7: ['lesson-17', 'store', 'lesson-24', 'module-cache'],
    8: ['lesson-9', 'lesson-10', 'lesson-11', 'retry'],
    9: ['lesson-10', 'lesson-11', 'lesson-8', 'lesson-26'],
    10: ['lesson-11', 'lesson-8', 'retry', 'lesson-26'],
    11: ['lesson-8', 'lesson-10', 'retry', 'lesson-26'],
    12: ['lesson-13', 'lesson-8', 'debounce', 'throttle'],
    13: ['lesson-12', 'compose', 'curry', 'lesson-19'],
    14: ['lesson-15', 'lesson-6', 'lesson-12', 'lesson-16'],
    15: ['lesson-14', 'lesson-6', 'lesson-16', 'debounce'],
    16: ['debounce', 'throttle', 'lesson-18', 'retry'],
    18: ['lesson-6', 'lesson-27', 'debounce', 'throttle'],
    19: ['curry', 'sum', 'compose', 'lesson-13'],
    20: ['ttl', 'module-cache', 'lesson-22', 'lesson-23'],
    21: ['lesson-22', 'store', 'clone', 'lesson-24'],
    22: ['lesson-21', 'module-cycle', 'store', 'clone'],
    25: ['flatten', 'lesson-24', 'lesson-12', 'lesson-9'],
    26: ['retry', 'lesson-10', 'lesson-11', 'lesson-27'],
    27: ['lesson-26', 'lesson-18', 'lesson-6', 'lesson-2'],
  };
  for (const [topic, linked] of Object.entries(requiredAssignmentSets)) {
    const unit = curriculumUnits[Number(topic)];
    assert.deepEqual(unit.assignments.slice(1), linked, 'topic relevance ' + topic);
    assert.equal(new Set(unit.assignments).size, 5, 'duplicate assignments ' + topic);
  }
  assert.match(exercises.find((exercise) => exercise.id === 'lesson-27').task, /strict mode/i);

  const failures = [];
  for (const [i, unit] of curriculumUnits.entries()) {
    if (i === 0) continue;
    await Promise.all(unit.examples.map(async ([name, source, expected]) => {
      try {
        const actual = await (i === 23 ? moduleOutput(source) : output(source));
        if (actual !== expected) failures.push('Worked topic ' + i + ' ' + name + ': ' + JSON.stringify(actual) + ' != ' + JSON.stringify(expected));
      } catch (error) { failures.push('Worked topic ' + i + ' ' + name + ': ' + error.message); }
    }));
  }
  for (const spec of specs) {
    await Promise.all(spec.experiments.flatMap(([name, code, expected, , c2, o2, , c3, o3]) =>
      [[code, expected], [c2, o2], [c3, o3]].map(async ([source, wanted]) => {
        try {
          const actual = await output(source);
          if (actual !== wanted) failures.push('Topic ' + spec.index + ' ' + name + ': ' + JSON.stringify(actual) + ' != ' + JSON.stringify(wanted));
        } catch (error) { failures.push('Topic ' + spec.index + ' ' + name + ': ' + error.message); }
      })));
  }
  for (const i of [17, 23, 24]) {
    for (const [source, expected] of curriculumUnits[i].predictions.slice(-4)) {
      try {
        const actual = await (i === 23 ? moduleOutput(source) : output(source));
        if (actual !== expected) failures.push('Prediction ' + i + ': ' + JSON.stringify(actual) + ' != ' + JSON.stringify(expected));
      } catch (error) { failures.push('Prediction ' + i + ': ' + error.message); }
    }
  }
  for (const [id, checks] of Object.entries(curriculumChecks)) {
    for (const check of checks) {
      try { assert.equal(await vm.runInNewContext(curriculumSolutions[id] + '\n(' + check + ')', {}, { timeout: 1000 }), true); }
      catch (error) { failures.push(id + ': ' + check + ': ' + error.message); }
    }
  }
  const asyncTasks = vm.runInNewContext(curriculumSolutions['lesson-8'] + '\nrunInOrder');
  assert.equal((await asyncTasks([async () => 1, async () => 2])).join(), '1,2');
  await assert.rejects(() => asyncTasks([async () => { throw Error('failed'); }]), /failed/);
  const outcomes = vm.runInNewContext(curriculumSolutions['lesson-10'] + '\noutcomes');
  assert.equal((await outcomes([Promise.resolve(1), Promise.reject('x')])).map((x) => x.status).join(), 'fulfilled,rejected');
  const together = vm.runInNewContext(curriculumSolutions['lesson-11'] + '\nloadTogether');
  assert.equal((await together([async () => 1, async () => 2])).join(), '1,2');
  await assert.rejects(() => together([async () => { throw Error('failed'); }]), /failed/);
  assert.deepEqual(failures, []);
  console.log('28 lessons, ' + specs.length + ' authored topic packs, example outputs and implementation checks passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
