# JavaScript curriculum authoring

The roadmap has 28 topics. The first lesson is the execution-context benchmark.
The remaining lessons combine authored topic packs with the existing copying,
modules and collections material. The roadmap and PDF export use
curriculumUnits as their shared source.

For each topic, maintain the following material.

- Explain the language rules, implementation-dependent behavior and host
  differences accurately. Label conceptual models and environment-specific
  examples explicitly.
- Include at least three beginner, three intermediate, three advanced,
  two practical and two interview-trap worked examples.
- Include at least 12 output predictions with explanations, five debugging
  challenges, five implementation assignments and 15 assessment questions.
- Progress from foundational understanding through application, reasoning,
  advanced mechanisms, interview traps and practical implementation.
- Require predictions and reasoning separately. For implementations, include
  tests, edge cases, complexity where relevant and trade-offs.
- Link prerequisites and related topics. Include cross-topic revision and
  record assumptions, terminology gaps and recurring mistakes.
- Use distinct scenarios and avoid padding counts with minor renamings.

Run `npm run check:curriculum`, `npm run check:js-learning` and
`npm run typecheck` after changes. Add browser, Node.js, React or Express
examples where their runtime behavior matters. Module examples use named
file sections such as `// main.mjs` and `// a.mjs`.
