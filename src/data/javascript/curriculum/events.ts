import type { TopicSpec } from './types';
import { e, b } from './helpers';

export const eventTopics: TopicSpec[] = [
  {
    index: 14, dependencies: [12, 15], related: [16, 3, 22],
    foundation: [
      'Event delegation attaches a listener to an ancestor and uses the event target to identify a descendant. It works for newly inserted descendants when the event reaches the ancestor.',
      'In browser DOM code, target can be a descendant or a retargeted node, while currentTarget is the listener’s element. Check that a closest match belongs to the intended container.',
      'Delegation reduces the number of listeners. Some events do not bubble, and shadow DOM retargeting can affect what a listener sees. Choose capture or a bubbling alternative where appropriate.'
    ], diagram: 'click on span → li → ul listener\nclosest("li") → containment check → handle item',
    experiments: [
      e('Target and listener model', 'const e={target:\"span\",currentTarget:\"ul\"}; console.log(e.target,e.currentTarget);', 'span ul', 'This simplified event model distinguishes the origin from the listener.', 'const e={target:\"li\",currentTarget:\"ul\"}; console.log(e.target===e.currentTarget);', 'false', 'The listener is on a different node.', 'const e={target:\"ul\",currentTarget:\"ul\"}; console.log(e.target===e.currentTarget);', 'true', 'A direct click can target the container itself.'),
      e('Match ancestor', 'const path=[\"span\",\"li\",\"ul\"]; console.log(path.find(x=>x===\"li\"));', 'li', 'This path model selects the first matching ancestor.', 'const path=[\"button\",\"li\",\"ul\"]; console.log(path.find(x=>x===\"button\"||x===\"li\"));', 'button', 'Closest selects the nearest matching node.', 'const path=[\"span\",\"ul\"]; console.log(path.find(x=>x===\"li\"));', 'undefined', 'No matching item is found.'),
      e('Containment boundary', 'const children=new Set([\"a\",\"b\"]); console.log(children.has(\"b\"));', 'true', 'This model checks membership in the intended container.', 'const children=new Set([\"a\"]); console.log(children.has(\"outside\"));', 'false', 'An outside match is rejected.', 'const children=new Set([\"a\"]); children.add(\"b\"); console.log(children.has(\"b\"));', 'true', 'A newly added item can be handled.'),
      e('Filtering events', 'function match(tag){return tag===\"li\"} console.log(match(\"li\"),match(\"ul\"));', 'true false', 'The handler filters non-item events.', 'function match(tags){return tags.includes(\"li\")} console.log(match([\"span\",\"li\",\"ul\"]));', 'true', 'An ancestor path can contain a match.', 'const seen=[]; for(const t of [\"ul\",\"li\"])if(t===\"li\")seen.push(t); console.log(seen.join());', 'li', 'Only matching targets are processed.'),
      e('Shared handler', 'let n=0; const handle=()=>++n; handle();handle();console.log(n);', '2', 'The same handler processes multiple events.', 'function make(){let n=0;return ()=>++n} const a=make(),b=make(); console.log(a(),b());', '1 1', 'Separate handlers can retain separate state.', 'const f=x=>x.toUpperCase(); console.log(f(\"item\"));', 'ITEM', 'The handler can transform a selected value.'),
      e('Propagation model', 'const path=[\"root\",\"list\",\"item\"]; console.log(path.slice().reverse().join(\",\"));', 'item,list,root', 'A bubbling path runs from target toward root.', 'const path=[\"root\",\"list\",\"item\"]; console.log(path.join(\",\"));', 'root,list,item', 'Capture follows the path toward the target.', 'const path=[\"root\",\"list\",\"item\"]; console.log(path.slice(0,2).join());', 'root,list', 'The ancestor portion excludes the target.')
    ],
    diagnoses: [
      b('const target={tag:\"span\",parent:\"li\"}; console.log(target.tag===\"li\");', 'false', 'The immediate target can be a child of the item.', 'Find the closest matching ancestor in DOM code.'),
      b('const match={id:\"outside\"}; const allowed=new Set([\"a\"]); console.log(allowed.has(match.id));', 'false', 'The match is outside the intended container.', 'Check containment before handling.'),
      b('const e={target:\"span\",currentTarget:\"ul\"}; console.log(e.currentTarget);', 'ul', 'CurrentTarget identifies the listener node.', 'Inspect target when identifying the originating descendant.'),
      b('let count=0; const handle=()=>count++; handle();handle(); console.log(count);', '2', 'Registering duplicate wrappers can invoke multiple handlers.', 'Keep a stable listener reference and remove it during cleanup.'),
      b('const matches=[]; const item=matches[0]; console.log(item.id);', 'TypeError', 'A match may be absent.', 'Check the closest result before reading properties.')
    ],
    questions: [
      ['Why delegate events?', 'One ancestor listener can handle current and future descendants.'],
      ['What is currentTarget?', 'The element whose listener is currently running.'],
      ['Why use closest?', 'A nested element may be the actual target.'],
      ['Why check containment?', 'Closest may match outside the delegated container.'],
      ['What can limit delegation?', 'Non-bubbling events and shadow DOM retargeting.']
    ]
  },
  {
    index: 15, dependencies: [14, 12], related: [8, 16, 22],
    foundation: [
      'DOM event dispatch follows a path through capture, target and, when enabled, bubble phases. Capture listeners run on ancestors before target listeners. Bubble listeners run on ancestors afterward.',
      'StopPropagation stops further traversal. PreventDefault requests cancellation of a cancelable default action. These operations have different effects. StopImmediatePropagation also prevents later listeners on the same node.',
      'The DOM defines these rules in browsers. Passive listeners cannot cancel default actions. React event handling adds a framework layer, so inspect its documented behavior when mixing native and React listeners.'
    ], diagram: 'window → ancestor → target (capture)\ntarget listeners → ancestor → window (bubble, if enabled)',
    experiments: [
      e('Capture order model', 'const path=[\"root\",\"list\",\"item\"]; console.log(path.join(\" → \"));', 'root → list → item', 'The model traverses ancestors toward the target.', 'const path=[\"root\",\"list\",\"item\"]; console.log(path.slice().reverse().join(\" → \"));', 'item → list → root', 'The model reverses for bubbling.', 'const path=[\"root\",\"item\"]; console.log(path.length);', '2', 'The path includes the target.'),
      e('Propagation flag model', 'const visited=[]; for(const n of [\"item\",\"list\",\"root\"]){visited.push(n);if(n===\"list\")break} console.log(visited.join());', 'item,list', 'Stopping at list prevents traversal to root.', 'const visited=[]; for(const n of [\"item\",\"list\",\"root\"]){visited.push(n);if(n===\"item\")break} console.log(visited.join());', 'item', 'The target stops traversal immediately in this model.', 'console.log([\"item\",\"list\",\"root\"].slice(0,2).join());', 'item,list', 'Only the first two nodes are visited.'),
      e('Default action model', 'const e={cancelable:true,defaultPrevented:false}; if(e.cancelable)e.defaultPrevented=true; console.log(e.defaultPrevented);', 'true', 'A cancelable action can be prevented.', 'const e={cancelable:false,defaultPrevented:false}; if(e.cancelable)e.defaultPrevented=true; console.log(e.defaultPrevented);', 'false', 'A noncancelable action stays active.', 'const e={stopped:true,defaultPrevented:false}; console.log(e.defaultPrevented);', 'false', 'Stopping propagation does not cancel the default.'),
      e('Listener ordering model', 'const log=[]; const capture=()=>log.push(\"capture\"),bubble=()=>log.push(\"bubble\"); capture();bubble();console.log(log.join());', 'capture,bubble', 'Capture precedes bubbling in the simplified path.', 'const log=[]; for(const f of [()=>log.push(1),()=>log.push(2)])f(); console.log(log.join());', '1,2', 'Same-phase listeners can run in registration order.', 'const log=[]; const listeners=[()=>log.push(1),()=>log.push(2)]; listeners.forEach(f=>f()); console.log(log.join());', '1,2', 'Both listeners run without an immediate stop.'),
      e('Bubbles flag model', 'const e={bubbles:false}; console.log(e.bubbles?\"ancestor\":\"target only\");', 'target only', 'A non-bubbling event does not bubble to ancestors.', 'const e={bubbles:true}; console.log(e.bubbles?\"ancestor\":\"target only\");', 'ancestor', 'A bubbling event can reach ancestors.', 'const path=[\"root\",\"target\"]; const bubbles=false; console.log(bubbles?path.length:1);', '1', 'The model counts only the target in the bubble stage.'),
      e('Separate flags', 'const e={stop:false,cancel:false}; e.stop=true; console.log(e.cancel);', 'false', 'Propagation and cancellation are independent flags.', 'const e={stop:false,cancel:false}; e.cancel=true; console.log(e.stop);', 'false', 'Cancellation does not stop traversal.', 'const e={stop:false,cancel:false}; e.stop=e.cancel=true; console.log(e.stop,e.cancel);', 'true true', 'Both operations can be requested independently.')
    ],
    diagnoses: [
      b('const e={stopped:true,defaultPrevented:false}; console.log(e.defaultPrevented);', 'false', 'Stopping propagation does not cancel the default.', 'Call preventDefault on a cancelable event.'),
      b('const e={cancelable:false,defaultPrevented:false}; if(e.cancelable)e.defaultPrevented=true;', 'Default remains active', 'The event is not cancelable.', 'Choose an appropriate cancelable event or handle the default behavior.'),
      b('const path=[\"root\",\"item\"]; console.log(path.join());', 'root,item', 'This is capture order, not bubbling order.', 'Reverse the path for a bubbling trace.'),
      b('const e={stopped:true}; const listeners=[1,2]; console.log(listeners.length);', '2', 'Stopping propagation alone does not stop same-node listeners.', 'Use stopImmediatePropagation when that behavior is intended.'),
      b('const listener={passive:true}; console.log(listener.passive);', 'true', 'Passive listeners cannot cancel defaults.', 'Remove passive when cancellation is required and supported.')
    ],
    questions: [
      ['What is capture?', 'The ancestor-to-target phase of dispatch.'],
      ['What does bubbles control?', 'Whether the event bubbles after reaching its target.'],
      ['What does preventDefault do?', 'Requests cancellation of a cancelable default action.'],
      ['Does stopPropagation cancel navigation?', 'No. Use preventDefault for a cancelable navigation event.'],
      ['What does passive mean?', 'The listener promises not to cancel the default action.']
    ]
  },
  {
    index: 16, dependencies: [3, 8, 12], related: [20, 22, 11],
    foundation: [
      'Debouncing postpones a call until activity has been quiet for a delay. Throttling limits invocation frequency during continuing activity. Leading and trailing policies determine which calls run.',
      'A wrapper usually retains timer state, the latest arguments and sometimes the receiver. Clear pending timers when the owner is disposed. Timer delays are thresholds and can be exceeded by busy work.',
      'A search input often benefits from debouncing requests. Scroll position updates may need throttling. Cancellation or request sequencing is still needed when older responses can arrive later.'
    ], diagram: 'calls at 0, 40, 80 ms; delay 100 ms\ntrailing debounce → 180 ms\nleading throttle → 0 ms, later eligible calls according to policy',
    experiments: [
      e('Debounce schedule model', 'const calls=[0,40,80],delay=100; console.log(calls.at(-1)+delay);', '180', 'The final call sets the trailing deadline.', 'const calls=[0,30],delay=50; console.log(calls.at(-1)+delay);', '80', 'The quiet period starts at 30.', 'const calls=[0],delay=10; console.log(calls[0]+delay);', '10', 'A single call schedules one trailing invocation.'),
      e('Throttle schedule model', 'const calls=[0,40,120],wait=100; let last=-Infinity; console.log(calls.filter(t=>t-last>=wait&&(last=t,true)).join());', '0,120', 'A leading-only throttle admits calls after the interval.', 'const calls=[0,20,40],wait=50; let last=-Infinity; console.log(calls.filter(t=>t-last>=wait&&(last=t,true)).join());', '0', 'Calls inside the window are skipped.', 'const calls=[0,100],wait=100; let last=-Infinity; console.log(calls.filter(t=>t-last>=wait&&(last=t,true)).join());', '0,100', 'A call at the boundary is eligible.'),
      e('Closure state', 'function make(){let n=0;return ()=>++n} const f=make(); console.log(f(),f());', '1 2', 'A wrapper retains state across calls.', 'function make(){let n=0;return ()=>++n} console.log(make()(),make()());', '1 1', 'Independent wrappers have independent state.', 'function make(){let id;return ()=>{const old=id;id=1;return old}} const f=make(); console.log(f(),f());', 'undefined 1', 'The second call sees the saved timer ID.'),
      e('Latest arguments', 'let latest; const save=x=>latest=x; save(\"a\");save(\"ab\");console.log(latest);', 'ab', 'The latest value replaces the earlier one.', 'let latest; const save=(...x)=>latest=x; save(1,2);save(3);console.log(latest.join());', '3', 'The latest argument list is retained.', 'const state={n:1}; const f=()=>state.n; state.n=2;console.log(f());', '2', 'A captured object can change.'),
      e('Receiver forwarding', 'const o={n:2}; function f(x){return this.n+x} console.log(f.apply(o,[3]));', '5', 'Apply forwards receiver and arguments.', 'const o={n:4}; function f(x){return this.n+x} console.log(f.call(o,2));', '6', 'Call forwards one argument.', 'const o={n:1}; function f(){return this.n} console.log(f.bind(o)());', '1', 'Bind retains a receiver.'),
      e('Response ordering model', 'const responses=[2,1]; let latest=0; const accepted=responses.filter(id=>id>latest&&(latest=id,true)); console.log(accepted.join());', '2', 'A sequence check rejects stale responses.', 'let current=2; console.log([1,2].filter(id=>id===current).join());', '2', 'Only the current request result is accepted.', 'const c=new AbortController(); c.abort(); console.log(c.signal.aborted);', 'true', 'A cancellation signal can mark old work obsolete.')
    ],
    diagnoses: [
      b('function wrap(fn){return (...a)=>setTimeout(()=>fn(...a),100)}', 'Every call schedules work', 'No previous timer is cleared.', 'Store and clear the previous timer for a debounce.'),
      b('function wrap(fn){let t;return (...a)=>{clearTimeout(t);setTimeout(()=>fn(...a),100)}}', 'Multiple calls still run', 'The new timer ID is never assigned to t.', 'Assign the result of setTimeout to t.'),
      b('function wrap(fn){return (...a)=>fn(a)}', 'Array passed as one argument', 'The arguments are not spread.', 'Use fn(...a).'),
      b('const responses=[2,1]; let displayed; for(const id of responses)displayed=id; console.log(displayed);', '1', 'An older response overwrites the newer result.', 'Accept only the current request ID or cancel obsolete work.'),
      b('function make(fn){let last=0;return t=>{if(t-last>=100){last=t;fn()}}}', 'First call at time 0 is skipped', 'Zero is used as an initial timestamp.', 'Initialize last to negative infinity for a leading-only policy.')
    ],
    questions: [
      ['What is a trailing debounce?', 'Invoke after the quiet period following the latest call.'],
      ['What does throttling limit?', 'The frequency of invocations.'],
      ['Why preserve this?', 'The wrapped function may depend on its receiver.'],
      ['Does debounce prevent stale responses?', 'No. Requests can complete out of order.'],
      ['What should cleanup do?', 'Cancel pending timers and obsolete cooperating operations.']
    ]
  }
];
