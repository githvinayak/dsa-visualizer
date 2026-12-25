import { parse } from 'acorn';

/**
 * Source instrumentation for the real JavaScript debugger.
 *
 * The user's code is parsed with acorn and small recording calls are inserted
 * at real statement boundaries, loop tests, branches, calls and returns. No
 * newline is added or removed, so every recorded line number is the line number
 * in the editor. Variable values are captured through closures, so a snapshot
 * shows the actual binding, not a copy guessed from the source.
 */

/* acorn nodes are plain objects. A narrow local alias keeps this file readable. */
type Node = Record<string, any>;

interface Edit {
  pos: number;
  text: string;
  order: number;
  late: boolean;
}

export type InstrumentResult =
  | { ok: true; code: string }
  | { ok: false; message: string; line: number | null };

const DBG = '__dsaDbg';

export function instrumentJavaScript(source: string): InstrumentResult {
  let ast: Node;
  try {
    ast = parse(source, {
      ecmaVersion: 'latest',
      locations: true,
      sourceType: 'script',
      allowAwaitOutsideFunction: true,
    }) as unknown as Node;
  } catch (error) {
    const err = error as { message?: string; loc?: { line: number } };
    const message = (err.message ?? 'The code could not be parsed.').replace(/\s*\(\d+:\d+\)\s*$/, '');
    return { ok: false, message, line: err.loc?.line ?? null };
  }

  const edits: Edit[] = [];
  let order = 0;
  let loops = 0;

  const insert = (pos: number, text: string, late = false) => {
    edits.push({ pos, text, order: order++, late });
  };
  const lineOf = (node: Node): number => node.loc.start.line;
  const sourceOf = (node: Node): string => source.slice(node.start, node.end).replace(/\s+/g, ' ').trim();
  const isNode = (value: unknown): value is Node =>
    Boolean(value) && typeof value === 'object' && typeof (value as Node).type === 'string';

  const eachChild = (node: Node, fn: (child: Node) => void) => {
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'start' || key === 'end') continue;
      const value = node[key];
      if (Array.isArray(value)) {
        for (const item of value) if (isNode(item)) fn(item);
      } else if (isNode(value)) {
        fn(value);
      }
    }
  };

  const patternNames = (pattern: Node | null | undefined, out: string[] = []): string[] => {
    if (!pattern) return out;
    switch (pattern.type) {
      case 'Identifier':
        out.push(pattern.name);
        break;
      case 'ObjectPattern':
        for (const prop of pattern.properties) {
          patternNames(prop.type === 'RestElement' ? prop.argument : prop.value, out);
        }
        break;
      case 'ArrayPattern':
        for (const element of pattern.elements) if (element) patternNames(element, out);
        break;
      case 'AssignmentPattern':
        patternNames(pattern.left, out);
        break;
      case 'RestElement':
        patternNames(pattern.argument, out);
        break;
      default:
        break;
    }
    return out;
  };

  const registers = (names: string[]): string =>
    names.map((name) => `${DBG}.reg(${JSON.stringify(name)}, () => ${name}); `).join('');

  const wrapCondition = (test: Node, loopId: string | null) => {
    const text = sourceOf(test);
    insert(test.start, `${DBG}.cond(${loopId ? JSON.stringify(loopId) : 'null'}, ${lineOf(test)}, ${JSON.stringify(text)}, (`);
    insert(test.end, '))');
  };

  const visitFunction = (node: Node, name: string) => {
    const body = node.body as Node;
    if (!body || body.type !== 'BlockStatement') {
      // An arrow body without braces cannot hold statements. Its calls are not
      // traced, which is honest: no fake steps are produced for it.
      if (body) visit(body);
      return;
    }
    const at = body.start + 1;
    insert(at, `${DBG}.enter(${JSON.stringify(name)}); `);
    for (const param of node.params as Node[]) {
      if (param.type === 'Identifier') {
        insert(at, `${DBG}.reg(${JSON.stringify(param.name)}, () => ${param.name}); `);
      }
    }
    insert(at, `${DBG}.callStep(${lineOf(node)}); `);
    processStatements(body.body as Node[]);
    insert(body.end - 1, ` ${DBG}.endStep(${node.loc.end.line}); ${DBG}.exit(); `, true);
  };

  const visitLoopBody = (body: Node, loopId: string, extra: string) => {
    // Bindings are registered before the iteration step, so the loop variable
    // already has its value in that snapshot.
    const prologue = `${extra}${DBG}.loopIter(${JSON.stringify(loopId)}, ${lineOf(body)}); `;
    if (body.type === 'BlockStatement') {
      insert(body.start + 1, prologue);
      processStatements(body.body as Node[]);
    } else {
      insert(body.start, `{ ${prologue}`);
      insert(body.end, ' }', true);
      processStatements([body]);
    }
  };

  const instrumentBranch = (body: Node, which: 'then' | 'else') => {
    const marker = `${DBG}.branch(${JSON.stringify(which)}, ${lineOf(body)}); `;
    if (body.type === 'BlockStatement') {
      insert(body.start + 1, marker);
      processStatements(body.body as Node[]);
    } else {
      insert(body.start, `{ ${marker}`);
      insert(body.end, ' }', true);
      processStatements([body]);
    }
  };

  const visitDeclaration = (decl: Node) => {
    for (const declarator of decl.declarations as Node[]) {
      const init = declarator.init as Node | null;
      if (!init) continue;
      if (init.type === 'FunctionExpression' || init.type === 'ArrowFunctionExpression') {
        const name = declarator.id?.type === 'Identifier' ? declarator.id.name : 'anonymous';
        visitFunction(init, name);
      } else {
        visit(init);
      }
    }
  };

  const visitLoop = (node: Node) => {
    const loopId = `L${++loops}`;
    const header = source
      .slice(node.start, node.body.start)
      .replace(/\s+/g, ' ')
      .replace(/\{\s*$/, '')
      .trim();
    const label = header.slice(0, 80);
    insert(node.start, `${DBG}.loop(${JSON.stringify(loopId)}, ${lineOf(node)}, ${JSON.stringify(label)}); `);

    if (node.type === 'ForStatement') {
      if (node.init) {
        if (node.init.type === 'VariableDeclaration') {
          const names = patternNames((node.init as Node).declarations[0]?.id);
          visitDeclaration(node.init);
          visitLoopBody(node.body, loopId, registers(names));
        } else {
          visit(node.init);
          visitLoopBody(node.body, loopId, '');
        }
      } else {
        visitLoopBody(node.body, loopId, '');
      }
      if (node.test) wrapCondition(node.test, loopId);
      if (node.update) visit(node.update);
    } else if (node.type === 'WhileStatement' || node.type === 'DoWhileStatement') {
      visitLoopBody(node.body, loopId, '');
      wrapCondition(node.test, loopId);
    } else {
      // ForOfStatement | ForInStatement
      visit(node.right);
      const left = node.left as Node;
      let extra = '';
      if (left && left.type === 'VariableDeclaration') {
        extra = registers(patternNames(left.declarations[0]?.id));
      } else if (left && left.type === 'Identifier') {
        extra = registers([left.name]);
      }
      visitLoopBody(node.body, loopId, extra);
    }

    insert(node.end, ` ${DBG}.loopDone(${JSON.stringify(loopId)}, ${node.loc.end.line}); `);
  };

  const visit = (node: Node) => {
    switch (node.type) {
      case 'Program':
        processStatements(node.body as Node[]);
        return;
      case 'BlockStatement':
        processStatements(node.body as Node[]);
        return;
      case 'FunctionDeclaration':
        visitFunction(node, node.id?.name ?? 'anonymous');
        return;
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        visitFunction(node, node.id?.name ?? 'anonymous');
        return;
      case 'VariableDeclaration':
        visitDeclaration(node);
        return;
      case 'IfStatement':
        wrapCondition(node.test, null);
        instrumentBranch(node.consequent, 'then');
        if (node.alternate) instrumentBranch(node.alternate, 'else');
        return;
      case 'ForStatement':
      case 'WhileStatement':
      case 'DoWhileStatement':
      case 'ForOfStatement':
      case 'ForInStatement':
        visitLoop(node);
        return;
      case 'SwitchStatement':
        visit(node.discriminant);
        for (const branch of node.cases as Node[]) {
          if (branch.test) visit(branch.test);
          processStatements(branch.consequent as Node[]);
        }
        return;
      case 'ReturnStatement':
        if (node.argument) {
          insert(node.argument.start, `${DBG}.ret(${lineOf(node)}, (`);
          insert(node.argument.end, '))');
          visit(node.argument);
        } else {
          insert(node.start, `${DBG}.step(${lineOf(node)}); ${DBG}.exit(); `);
        }
        return;
      case 'BreakStatement':
      case 'ContinueStatement':
      case 'EmptyStatement':
      case 'Literal':
      case 'Identifier':
      case 'ThisExpression':
        return;
      default:
        eachChild(node, visit);
    }
  };

  function processStatements(list: Node[]) {
    for (const statement of list) {
      if (!statement) continue;
      if (statement.type === 'FunctionDeclaration') {
        visitFunction(statement, statement.id?.name ?? 'anonymous');
        continue;
      }
      if (statement.type === 'EmptyStatement') continue;
      if (statement.type === 'VariableDeclaration') {
        insert(statement.start, `${DBG}.step(${lineOf(statement)}); `);
        visitDeclaration(statement);
        const names = (statement.declarations as Node[]).flatMap((decl) => patternNames(decl.id));
        // Acorn's end position excludes an automatically inserted semicolon.
        // Separate the generated call even when the source omits one.
        if (names.length > 0) insert(statement.end, `; ${registers(names)}`);
        continue;
      }
      if (statement.type === 'ReturnStatement') {
        visit(statement);
        continue;
      }
      insert(statement.start, `${DBG}.step(${lineOf(statement)}); `);
      visit(statement);
    }
  }

  visit(ast);

  edits.sort((a, b) => a.pos - b.pos || Number(a.late) - Number(b.late) || a.order - b.order);
  let output = '';
  let cursor = 0;
  for (const edit of edits) {
    if (edit.pos < cursor) continue;
    output += source.slice(cursor, edit.pos) + edit.text;
    cursor = edit.pos;
  }
  output += source.slice(cursor);
  return { ok: true, code: output };
}
