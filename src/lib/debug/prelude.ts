/**
 * Runtime that lives inside the sandbox and records real execution steps.
 *
 * It runs in the same V8 context as the user's code, so no host function is
 * exposed to that code. The host reads the finished trace as JSON afterwards.
 */

export const MAX_DEBUG_STEPS = 4000;
const MAX_LOGS = 200;
const MAX_ARRAY_ITEMS = 24;
const MAX_OBJECT_KEYS = 24;

function preludeSource(functionName: string): string {
  return `(function () {
  var D = {
    steps: [],
    logs: [],
    frames: [{ name: 'script', vars: Object.create(null) }],
    loops: Object.create(null),
    active: [],
    truncated: false
  };

  function serialize(value, depth) {
    if (value === null) return 'null';
    var t = typeof value;
    if (t === 'undefined') return 'undefined';
    if (t === 'number') return Object.is(value, -0) ? '-0' : String(value);
    if (t === 'boolean') return value ? 'true' : 'false';
    if (t === 'bigint') return String(value) + 'n';
    if (t === 'string') return JSON.stringify(value.length > 60 ? value.slice(0, 57) + '…' : value);
    if (t === 'symbol') return String(value);
    if (t === 'function') return 'ƒ ' + (value.name || 'anonymous') + '()';
    var tag = Object.prototype.toString.call(value);
    if (depth <= 0) return tag === '[object Array]' ? '[…]' : '{…}';
    if (tag === '[object Map]') {
      var parts = [];
      var iterator = value.entries();
      var next = iterator.next();
      var guard = 0;
      while (!next.done && guard < ${MAX_ARRAY_ITEMS}) {
        var pair = next.value;
        parts.push(serialize(pair[0], depth - 1) + ' → ' + serialize(pair[1], depth - 1));
        next = iterator.next();
        guard += 1;
      }
      if (!next.done) parts.push('…');
      return 'Map{' + parts.join(', ') + '}';
    }
    if (tag === '[object Set]') {
      var items = [];
      var it = value.values();
      var step = it.next();
      var n = 0;
      while (!step.done && n < ${MAX_ARRAY_ITEMS}) {
        items.push(serialize(step.value, depth - 1));
        step = it.next();
        n += 1;
      }
      if (!step.done) items.push('…');
      return 'Set{' + items.join(', ') + '}';
    }
    if (tag === '[object Array]') {
      var out = [];
      var max = Math.min(value.length, ${MAX_ARRAY_ITEMS});
      for (var i = 0; i < max; i += 1) out.push(serialize(value[i], depth - 1));
      if (value.length > max) out.push('… ' + (value.length - max) + ' more');
      return '[' + out.join(', ') + ']';
    }
    var keys;
    try {
      keys = Object.keys(value);
    } catch (error) {
      return '[object]';
    }
    var shown = keys.slice(0, ${MAX_OBJECT_KEYS});
    var pairs = [];
    for (var k = 0; k < shown.length; k += 1) {
      var key = shown[k];
      var inner;
      try {
        inner = serialize(value[key], depth - 1);
      } catch (error) {
        inner = '‹error›';
      }
      pairs.push(key + ': ' + inner);
    }
    if (keys.length > shown.length) pairs.push('…');
    return '{' + pairs.join(', ') + '}';
  }

  function readVars(frame) {
    var names = Object.keys(frame.vars).sort();
    var out = [];
    for (var i = 0; i < names.length; i += 1) {
      var name = names[i];
      try {
        var value = frame.vars[name]();
        out.push([name, serialize(value, 3), Array.isArray(value) ? value.length : null]);
      } catch (error) {
        /* A binding that left its block cannot be read. Skip it. */
      }
    }
    return out;
  }

  function loopSnapshot() {
    var out = [];
    for (var i = 0; i < D.active.length; i += 1) {
      var loop = D.loops[D.active[i]];
      if (!loop) continue;
      out.push({
        id: loop.id,
        label: loop.label,
        iteration: loop.iteration,
        condition: loop.condition,
        result: loop.result,
        done: loop.done
      });
    }
    return out;
  }

  function record(line, kind, extra) {
    if (D.steps.length >= ${MAX_DEBUG_STEPS}) {
      D.truncated = true;
      var limit = new Error('__DSA_STEP_LIMIT__');
      limit.__dsaLimit = true;
      throw limit;
    }
    var frame = D.frames[D.frames.length - 1];
    var step = {
      line: line,
      kind: kind,
      stack: D.frames.map(function (entry) { return entry.name; }),
      vars: readVars(frame),
      globals: D.frames.length > 1 ? readVars(D.frames[0]) : [],
      loops: loopSnapshot(),
      logCount: D.logs.length
    };
    if (extra) {
      for (var key in extra) step[key] = extra[key];
    }
    D.steps.push(step);
  }

  function formatLog(args) {
    var parts = [];
    for (var i = 0; i < args.length; i += 1) {
      var arg = args[i];
      parts.push(typeof arg === 'string' ? arg : serialize(arg, 2));
    }
    return parts.join(' ');
  }

  globalThis.console = {
    log: function () {
      if (D.logs.length < ${MAX_LOGS}) D.logs.push(formatLog(arguments));
    }
  };
  globalThis.console.info = globalThis.console.log;
  globalThis.console.warn = globalThis.console.log;
  globalThis.console.error = globalThis.console.log;
  globalThis.console.debug = globalThis.console.log;

  globalThis.__dsaDbg = {
    enter: function (name) {
      D.frames.push({ name: name, vars: Object.create(null) });
    },
    exit: function () {
      if (D.frames.length > 1) D.frames.pop();
    },
    reg: function (name, getter) {
      D.frames[D.frames.length - 1].vars[name] = getter;
    },
    step: function (line) {
      record(line, 'statement');
    },
    tag: function (line, kind, extra) {
      record(line, kind, extra);
    },
    cond: function (id, line, text, value) {
      var result = Boolean(value);
      if (id && D.loops[id]) {
        D.loops[id].condition = text;
        D.loops[id].result = result;
      }
      record(line, 'condition', {
        condition: { id: id || null, text: text, result: result },
        loopId: id || undefined
      });
      return value;
    },
    loop: function (id, line, label) {
      D.loops[id] = {
        id: id,
        label: label,
        iteration: 0,
        condition: null,
        result: null,
        done: false
      };
      if (D.active.indexOf(id) < 0) D.active.push(id);
    },
    loopIter: function (id, line) {
      var loop = D.loops[id];
      if (loop) loop.iteration += 1;
      record(line, 'iteration', { loopId: id });
    },
    loopDone: function (id, line) {
      var loop = D.loops[id];
      if (loop) {
        loop.done = true;
        loop.result = false;
      }
      var at = D.active.indexOf(id);
      if (at >= 0) D.active.splice(at, 1);
      record(line, 'loop-end', { loopId: id });
    },
    branch: function (which, line) {
      record(line, 'branch', { branch: which });
    },
    callStep: function (line) {
      record(line, 'call');
    },
    endStep: function (line) {
      record(line, 'end');
    },
    ret: function (line, value) {
      record(line, 'return', { returned: serialize(value, 3) });
      if (D.frames.length > 1) D.frames.pop();
      return value;
    },
    invoke: function (jsonArgs) {
      var fn = globalThis[${JSON.stringify(functionName)}];
      if (typeof fn !== 'function') {
        throw new Error('No function named ' + ${JSON.stringify(functionName)} + ' was found. Define it before you debug.');
      }
      return fn.apply(undefined, JSON.parse(jsonArgs));
    }
  };

  globalThis.__dsaTrace = D;
})();`;
}

export function buildPrelude(functionName: string): string {
  return preludeSource(functionName);
}
