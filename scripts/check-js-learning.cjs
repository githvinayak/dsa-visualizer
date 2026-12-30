// Run with npm run check:js-learning.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(
  fs.readFileSync(filename, 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, filename);

const { deepUnits } = require('../src/data/javascript/deep/index.ts');
const { assignmentDetails } = require('../src/data/javascript/deep/assignment-details.ts');
const { exerciseChecks } = require('../src/lib/javascript/exercise-checks.ts');
const { solutions } = require('../src/lib/javascript/solutions.ts');
const { topicBank } = require('../src/data/javascript/topic-bank.ts');
const { jsTopics } = require('../src/data/javascript/topics.ts');
const { sanitizeState } = require('../src/lib/progress/types.ts');
const { timingTrace, matchesPrediction } = require('../src/lib/javascript/timing.ts');
const { emptyLearning, setLearningStatus, toggleLearningItem } = require('../src/lib/javascript/learning-state.ts');
const { executionContext } = require('../src/data/javascript/deep/execution-context.ts');
const { contextNotes } = require('../src/data/javascript/deep/context-notes.ts');
const { contextTrace, lookupContext } = require('../src/lib/javascript/context-simulation.ts');
let checks = 0;
function check(actual, expected, label) { assert.deepEqual(actual, expected, label); checks++; }

function runScript(code) {
  const lines = [];
  vm.runInNewContext(code, { console: { log: (...args) => lines.push(args.map(String).join(' ')) }, structuredClone, queueMicrotask }, { timeout: 1000 });
  return lines.join('\n');
}

async function runModules(code) {
  const files = {};
  let current;
  for (const line of code.split('\n')) {
    const match = line.match(/^\/\/ ([\w.-]+\.(?:mjs|cjs))\s*$/);
    if (match) { current = match[1]; files[current] = ''; }
    else if (current) files[current] += line + '\n';
  }
  const lines = [];
  const context = vm.createContext({ console: { log: (...args) => lines.push(args.map(String).join(' ')) } });
  const cache = new Map();
  function requireFile(name) {
    name = name.replace(/^\.\//, '');
    if (cache.has(name)) return cache.get(name).exports;
    const module = { exports: {} };
    cache.set(name, module);
    vm.runInContext('(function(module,exports,require){' + files[name] + '\n})', context)(module, module.exports, requireFile);
    return module.exports;
  }
  if (files['main.cjs']) requireFile('main.cjs');
  else {
    function getModule(name) {
      name = name.replace(/^\.\//, '');
      if (!cache.has(name)) cache.set(name, new vm.SourceTextModule(files[name], {
        context, identifier: name,
        importModuleDynamically: async (specifier) => {
          const module = getModule(specifier);
          if (module.status === 'unlinked') await module.link((s) => getModule(s));
          if (module.status === 'linked') await module.evaluate();
          return module;
        },
      }));
      return cache.get(name);
    }
    const main = getModule('main.mjs');
    await main.link((s) => getModule(s));
    await main.evaluate();
    await new Promise((resolve) => setImmediate(resolve));
  }
  return lines.join('\n');
}

async function main() {
  check(deepUnits.length, 3, 'extended interview module count');
  check(topicBank.length, jsTopics.length, 'bank coverage');
  check(deepUnits.map((unit) => unit.title), ['Copying and references', 'Map, Set and weak collections', 'ES Modules and CommonJS'], 'only extended core-topic workspaces remain');
  const interviewSource = fs.readFileSync(require.resolve('../src/components/javascript/interview-bank.tsx'), 'utf8');
  const deepModuleSource = fs.readFileSync(require.resolve('../src/components/javascript/deep-module.tsx'), 'utf8');
  check(interviewSource.includes('interview-draft:'), true, 'interview responses persist as drafts');
  check(interviewSource.includes('not an executed or automatically tested solution'), true, 'implementation responses are not falsely graded');
  check(interviewSource.includes('interview-review:'), true, 'question-specific self-review keys');
  check(deepModuleSource.includes('assessment-answer:'), true, 'assessment answers persist as drafts');
  check(deepModuleSource.includes('prediction-answer:'), true, 'prediction answers persist as drafts');
  check(deepModuleSource.includes('debug-notes:'), true, 'debugging notes persist as drafts');
  check(deepModuleSource.includes('ContextSimulator'), false, 'no synthetic execution-context simulator in lesson UI');
  check(topicBank.every((bank) => bank.questions.some((question) => question.type === 'Predict output') && bank.questions.some((question) => question.type === 'Find the bug')), true, 'every topic has prediction and debugging practice');
  check(topicBank.every((bank) => bank.questions.some((question) => question.type === 'Write implementation') || [0,1,2,4,5,8,9,21,22].includes(jsTopics.findIndex((topic) => topic.title === bank.topic))), true, 'implementation is optional only for conceptual topics');
  check(jsTopics.every((topic) => [1, 2, 3].includes(topic.priority) && topic.interviewFocus.length > 20), true, 'every topic has an interview priority and objective');
  check(jsTopics.filter((topic) => topic.priority === 1).length, 16, 'core interview topic count');
  check(jsTopics.filter((topic) => topic.priority === 2).length, 10, 'supporting topic count');
  check(jsTopics.filter((topic) => topic.priority === 3).length, 2, 'engineering context topic count');
  check(executionContext.examples.length, 13, 'context worked examples');
  check(executionContext.predictions.length, 12, 'context predictions');
  check(executionContext.bugs.length, 5, 'context debugging tasks');
  check(executionContext.assignments.length, 0, 'no synthetic context implementation task');
  check(executionContext.assessment.length, 6, 'six context competency assessments');
  check(executionContext.predictionLevels.filter((level) => level === 'Beginner').length, 3, 'beginner predictions');
  check(executionContext.predictionLevels.filter((level) => level === 'Intermediate').length, 4, 'intermediate predictions');
  check(executionContext.predictionLevels.filter((level) => level === 'Advanced').length, 5, 'advanced predictions');
  for (const [kind, code, output] of executionContext.examples) check(runScript(code), output, 'context example ' + kind);
  for (const [code, output] of executionContext.predictions) check(runScript(code), output, 'context prediction ' + code);
  for (const id of executionContext.assignments) {
    assert.ok(assignmentDetails[id] && solutions[id] && exerciseChecks[id], id + ' missing context assignment');
    checks++;
  }
  const nested = contextTrace('nested', 4);
  const inner = nested.find((s) => s.action.startsWith('Read x locally'));
  check(inner.stack.length, 3, 'nested context stack');
  check(lookupContext(inner, 'n'), ['inner #2: not found', 'outer #1: 4'], 'lexical lookup');
  const recursive = contextTrace('recursive', 4);
  check(Math.max(...recursive.map((s) => s.stack.length)), 5, 'recursive frames');
  check(recursive[recursive.length - 1].stack, [0], 'recursive unwind');
  const closure = contextTrace('closure', 2).find((s) => s.action.startsWith('Update n'));
  check(lookupContext(closure, 'n'), ['counter #2: not found', 'makeCounter #1: 3'], 'retained closure');
  const bindings = contextTrace('bindings').find((s) => s.action.startsWith('Declaration instantiation'));
  check(lookupContext(bindings, 'x'), ['inspect #1: uninitialized (TDZ)'], 'lexical TDZ');
  for (const note of contextNotes.filter((n) => n.code && !n.code.includes('example.cjs'))) {
    check(runScript(note.code), note.output, 'context note ' + note.title);
  }
  for (let i = 0; i < topicBank.length; i++) {
    const bank = topicBank[i];
    check(bank.topic, jsTopics[i].title, 'bank topic order');
    check(bank.questions.length >= 6 && bank.questions.length <= 7, true, 'topic-specific question count');
    check(bank.questions.some((question) => question.type === 'MCQ'), false, 'no explanation-only MCQ');
    if (bank.topic === 'Execution Context' || bank.topic === 'Call Stack' || bank.topic === 'Hoisting' || bank.topic === 'Event Loop' || bank.topic === 'Microtasks and Macrotasks' || bank.topic === 'Garbage Collection' || bank.topic === 'Memory Management') {
      check(bank.questions.some((question) => question.type === 'Write implementation'), false, bank.topic + ' has no artificial runtime implementation');
    }
    const prediction = bank.questions.find((question) => question.type === 'Predict output');
    assert.ok(prediction, bank.topic + ' missing output prediction');
    checks++;
    const lines = [];
    if (i === 23) {
      check(await runModules(prediction.prompt), prediction.model.split(' · ')[0], bank.topic + ' prediction');
    } else {
      vm.runInNewContext(prediction.prompt, {
        console: { log: (...args) => lines.push(args.map(String).join(' ')) },
        queueMicrotask, setTimeout,
      }, { timeout: 1000 });
      await new Promise((resolve) => setTimeout(resolve, 10));
      check(lines.join(' '), prediction.model.split(' · ')[0], bank.topic + ' prediction');
    }
  }
  for (const unit of deepUnits) {
    check(unit.examples.length >= 5, true, unit.id + ' examples');
    check(unit.predictions.length, 12, unit.id + ' predictions');
    check(unit.bugs.length >= 3, true, unit.id + ' bugs');
    check(unit.assignments.length, 3, unit.id + ' assignments');
    check(unit.assessment.length, 6, unit.id + ' six competency assessments');
    check(unit.assessment.map((item) => item[3]), ['Conceptual understanding', 'Technical terminology', 'Output prediction', 'Implementation', 'Debugging', 'Interview communication'], unit.id + ' competency labels');
    for (const id of unit.assignments) {
      assert.ok(assignmentDetails[id] && solutions[id] && (exerciseChecks[id] || id === 'modules'), id + ' missing assignment data');
      checks++;
    }
    for (const [code, output] of unit.predictions) {
      const actual = unit.id === 'modules' ? await runModules(code) : runScript(code);
      check(actual, output, unit.id + ': ' + code);
    }
    if (unit.id !== 'modules') for (const [, code, output] of unit.examples) check(runScript(code), output, unit.id + ' example');
  }
  for (const [id, expressions] of Object.entries(exerciseChecks)) {
    if (!solutions[id]) continue;
    // The module adapter is plain JavaScript; actual imports are checked above.
    for (const expression of expressions) {
      const result = vm.runInNewContext(solutions[id] + '\n(' + expression + ')', { structuredClone, queueMicrotask }, { timeout: 1000 });
      check(await result, true, id + ' reference');
    }
  }
  check(await runModules(solutions.modules), '5\nHello, Ada', 'module reference');
  const state = sanitizeState({ jsLearning: { statuses: { 0: 'completed', 1: 'invalid' }, skills: { test: ['Recall'] }, weak: { test: 'scope' }, routine: { today: ['Learn'] } } });
  check(state.jsLearning.statuses, { 0: 'completed' }, 'manual status sanitization');
  check(state.jsLearning.skills, { test: ['Recall'] }, 'skill persistence');
  check(state.jsLearning.weak, { test: 'scope' }, 'weak areas persistence');
  check(state.jsLearning.routine, { today: ['Learn'] }, 'routine persistence');
  const initial = emptyLearning();
  const marked = setLearningStatus(initial, '0', 'completed');
  check(initial.statuses, {}, 'status update is immutable');
  check(marked.statuses, { 0: 'completed' }, 'manual completion');
  const skill = toggleLearningItem(marked, 'skills', 'topic:0', 'Recall');
  check(skill.statuses, marked.statuses, 'skill does not change status');
  check(toggleLearningItem(skill, 'skills', 'topic:0', 'Recall').skills['topic:0'], [], 'uncheck skill');
  check(setLearningStatus(marked, '0', 'not-started').statuses, {}, 'reset topic');
  check(emptyLearning(), initial, 'reset lab');
  check(matchesPrediction('  1   2  ', '1 2'), true, 'prediction normalization');
  check(matchesPrediction('2', '3'), false, 'incorrect prediction');
  check(timingTrace([0,40,80,200],100,'debounce',false,true), [180,300], 'debounce trailing');
  check(timingTrace([0,40,80,200],100,'debounce',true,true), [0,180,200], 'debounce edges');
  check(timingTrace([0,40,80,200],100,'throttle',true,false), [0,200], 'throttle leading');
  check(timingTrace([0,40,80],100,'throttle',false,true), [100], 'throttle trailing');
  check(timingTrace([0,40],100,'throttle',false,false), [], 'disabled timing');
  console.log(checks + ' JavaScript learning checks passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
