# DSA Lab — an interactive algorithm laboratory

A neo-brutalist DSA learning platform. Problems become experiments: watch a real
algorithm trace, step through every state, edit the input, and run your own code
against tests.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 3 with hand-built design tokens (no UI kit)
- Monaco Editor, served locally from `/public/monaco/vs` (no CDN)
- SVG/HTML visualizers, CSS transitions, no animation library
- Server route for code execution with a V8 context sandbox (`node:vm`)
- MongoDB-backed learner progress, saved code and solution-run measurements,
  stored per Google account, with a local browser copy for offline use

## Run it

```bash
npm install
npm run dev          # http://127.0.0.1:3000
npm run build && npm run start
npm run typecheck
bun scripts/check-data.ts   # algorithm, test and trace integrity checks
bun scripts/check-debug.ts  # JavaScript debugger integration checks
```

## JavaScript interview preparation

Open `/javascript` for the JavaScript interview-preparation workspace. It is
separate from the DSA problem catalogue and follows a 28-topic roadmap grouped
by interview priority:

- **Priority 1:** runtime and language mechanisms commonly tested in screening
  and technical interviews.
- **Priority 2:** supporting JavaScript, browser and Node.js topics used in
  follow-up questions and practical debugging.
- **Priority 3:** memory and runtime engineering context; useful for diagnosing
  real systems, but not a substitute for core interview practice.

Each topic is organized around a concept foundation, worked examples, output
prediction, debugging, meaningful implementation work where code demonstrates
the actual concept, and a six-competency interview assessment. Conceptual
runtime mechanisms are not turned into fake coding simulators. Destructuring
and spread/rest are integrated into the lessons where they matter instead of
being treated as oversized standalone topics.

The interview bank includes prediction, debugging, explanation, comparison,
implementation and scenario questions. Free-text and code answers are saved as
drafts; they are not falsely reported as automatically graded. Competency
checklists are learner self-reviews, not mastery scores. Topic completion is a
study-status indicator only.

Validate the curriculum and learning flows with:

```bash
npm run check:curriculum
npm run check:js-learning
npm run typecheck
npm run build
```

## Google sign-in setup

Copy `.env.example` to `.env`. Generate `AUTH_SECRET` with
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`,
then set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` from a Google OAuth web
application. Add
`http://localhost:8080/api/auth/callback/google` as an authorized redirect URI.
For a hosted deployment, set `AUTH_URL` to its public origin and register the
matching `/api/auth/callback/google` URI with Google.

## Run with Docker

```bash
docker compose up --build
```

The app is available at `http://localhost:8080`. Compose starts MongoDB and
keeps its data in the `mongodb-data` volume. Progress and run history are saved
per Google account, so they follow the learner between browsers. A local cache
is also kept for offline use.

Monaco's `min/vs` folder is copied to `public/monaco/vs`. After changing the
Monaco version, copy it again:

```bash
cp -r node_modules/monaco-editor/min/vs public/monaco/vs
```

## Structure

```
app/                        routes (home, problems, playground, progress, bookmarks, settings)
app/api/run/route.ts        test execution endpoint (JavaScript; Java returns "unsupported")
app/api/execution/route.ts  language availability reported to the UI
src/data/problems/          problem definitions (metadata, code, tests, traces)
src/data/practice/          the rest of the 8-week plan as practice problems
src/lib/problems/           types, registry, parsers, JSON/CSV import + validation
src/lib/trace/              shared trace types and reference line mapping
src/lib/execution/          sandbox, contracts, client
src/lib/debug/              JS source instrumentation, sandbox trace, debug session types
src/lib/progress/           typed local progress store + context
src/components/visualizers/ algorithm-specific visualizers + registry
src/components/playground/  3-panel workspace (problem, visualize/debug, code)
scripts/import-problems.ts  import a JSON/CSV metadata list
scripts/check-data.ts       data/trace QA
scripts/check-debug.ts      debugger QA (loops, branches, recursion, errors, limits)
```

## How visualization and code stay in sync

Each visualized problem has an instrumented reference implementation written as
annotated lines. Trace steps point at line keys, not line numbers, so the
highlighted line is resolved for the active language:

```ts
type TraceStep<S> = {
  lineKey: string;          // resolved to a real line per language
  operation: 'compare' | 'move' | 'compute' | 'push' | 'pop' | ...;
  explanation: string;      // generated from the real state
  variables: Record<string, string | number | boolean | null>;
  state: S;                 // data-structure snapshot for the visualizer
};
```

The visualizer only renders `state`. Playback (run, pause, step, seek, speed) is
shared, so stepping backward always shows the exact earlier state.

**What is real:** the animation is a deterministic trace of the reference
algorithm, and the code line highlight comes from that trace. **What is not:**
the reference animation does not show your submitted code. Your own JavaScript
can be followed in the separate Debugger panel (below), but a normal Run only
reports pass/fail and does not animate your code.

## The JavaScript debugger

Click **Debug** under the editor. The server instruments your own JavaScript
with acorn, adds a recording call at every real statement, loop test, branch,
call and return, and runs it once in the same restricted V8 context used by Run.

- Every step is a real execution point: source line, call stack, local and
global variables, loop counters, condition result, branch taken and console
length. Nothing is replayed from the reference solution.
- Controls: Restart, Step Back, Step Over, Step Into, Step Out, Continue, Play
  and speed. Step Back restores a recorded snapshot; it does not rewind side
  effects.
- Click the editor gutter to add or remove a breakpoint. Continue stops at the
  next recorded step on a breakpoint line.
- The current line is highlighted in your own code, not in the reference tab.
- Loop tracking is built from the recorded events, so the iteration count comes
  from the run. Nested loops are shown separately.
- Limits: 2 s wall clock and 4000 recorded steps. A run that hits a limit
  reports it and keeps the steps it already recorded.
- Only functions with a block body are traced. An arrow function written as a
  single expression is executed but has no internal steps, and the UI does not
  pretend otherwise.
- Java is not debugged. Source-level Java stepping needs an isolated JVM with
  JPDA/JDI, and no JDK or debug service is configured here. The Debugger panel
  says this in Java mode and the Debug button is disabled.

## Adding a problem

1. Add `src/data/problems/<slug>.ts` exporting a `Problem` (see `two-sum.ts`).
2. Include metadata, examples, learning notes, starter and reference code for
   JavaScript and Java, runtime parser, samples and tests.
3. Add a `visualization` with a trace generator if the problem needs one, and
   register the visualizer kind in `src/components/visualizers/index.tsx`.
4. Import it in `src/lib/problems/registry.ts`.

Practice problems are added as compact `CatalogEntry` objects in
`src/data/practice/*.ts`, one file per group of patterns. Each entry includes
example arguments and expected output; the builder turns that example into an
automated test. `src/data/practice/index.ts` numbers the questions.

For a large metadata list, use the import script. CSV needs `title`,
`description`, `difficulty`; optional `topics` and `constraints` use `|` as the
separator.

```bash
bun scripts/import-problems.ts problems.csv
bun scripts/import-problems.ts problems.json --replace
```

Imported problems are metadata only: the playground marks visualization and the
test runner as unavailable instead of faking either.

## Execution safety and limits

- JavaScript runs in a fresh V8 context per test, with no host objects, no
  `require`, no filesystem, no network and no dynamic code generation. Arguments
  and results cross the boundary as JSON. Each test has a 1.5 s wall-clock limit.
- This is a practical guard for local, single-user use. V8 contexts share the
  process, so it is **not** a hardened multi-tenant sandbox. For a public
  deployment, put code execution in a separate container or a sandbox service
  such as Judge0, keep credentials in server-only environment variables, and
  call it from `app/api/run/route.ts`.
- Java is deliberately not executed on the app server. This machine has no Java
  runtime and no sandbox service, so the Run and Debug buttons are disabled for
  Java and the reason is shown in the UI and in Settings.
- The debugger uses the same sandbox plus a 2 s limit and a 4000-step cap. It is
  a development aid, not a hardened multi-tenant debug service.
- The sandbox reports failures, errors and timeouts per test; hidden tests do not
  reveal their values.
- Each practice problem has a visible example test. Passing it marks the
  question solved; imported metadata-only problems still need test cases added.

## Product scope in this build

- 150 problems from the 8-week pattern plan: 22 with authored tests (8 of them
  also with algorithm-specific visualization: trapping rain water, two-sum hash
  scan, binary search, bracket stack, Kadane, linked-list reversal, BFS, DP
  table), and 128 practice problems with example-based tests.
- Home dashboard with a live featured trace, problem explorer with search and
  filters, progress view, bookmarks, settings, local data export/import.
- Playground workspace with a Visualize / Debugger switch in the middle panel,
  a collapsible brief, and a real JavaScript debugger for your own code.
- Google sign-in with per-account MongoDB progress and solution run history. No leaderboards.
