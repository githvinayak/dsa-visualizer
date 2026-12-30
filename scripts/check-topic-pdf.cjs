const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(
  fs.readFileSync(filename, 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText, filename);

const { unitDocument, overviewDocument } = require('../src/lib/javascript/topic-pdf-data.ts');
const { writePdf } = require('../src/lib/javascript/pdf-writer.ts');
const { executionContext } = require('../src/data/javascript/deep/execution-context.ts');
const { jsTopics } = require('../src/data/javascript/topics.ts');

async function main() {
  const lesson = unitDocument(executionContext);
  assert.equal(lesson.title, executionContext.title);
  for (const [kind, source, output, explanation] of executionContext.examples) {
    for (const value of [kind, source, output, explanation]) {
      assert.ok(lesson.blocks.some((block) => block.text.includes(value)));
    }
  }
  for (const [source, expected] of executionContext.predictions) {
    assert.ok(lesson.blocks.some((block) => block.kind === 'code' && block.text === source));
    assert.ok(!lesson.blocks.some((block) => block.text === expected));
  }
  for (const topic of jsTopics) assert.equal(overviewDocument(topic).title, topic.title);
  assert.throws(() => writePdf([]));
  const page = { jpeg: new Uint8Array([255, 216, 255, 217]), width: 1, height: 1,
    lines: [{ text: 'Hello → world', x: 42, y: 65, size: 11, mono: false }] };
  const blob = writePdf([page, page]);
  assert.equal(blob.type, 'application/pdf');
  const pdf = Buffer.from(await blob.arrayBuffer()).toString('latin1');
  assert.ok(pdf.startsWith('%PDF-1.4'));
  assert.ok(pdf.includes('/Count 2'));
  assert.ok(pdf.includes('2192'));
  const xref = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(pdf.slice(xref, xref + 4), 'xref');
  const entries = pdf.slice(xref).split('\n').slice(3, 13);
  entries.forEach((entry, i) => assert.ok(pdf.slice(Number(entry.slice(0, 10))).startsWith(`${i + 1} 0 obj`)));
  console.log('Topic PDF checks passed.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
