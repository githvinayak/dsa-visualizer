'use client';

import { useEffect, useRef, useState } from 'react';
import { panelButton } from './exercise-panel';

/** Native DOM listeners demonstrate capture, bubbling and delegation. */
export function EventFlowLab() {
  const root = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState(2);
  const [stop, setStop] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  useEffect(() => {
    const outer = root.current;
    const list = outer?.querySelector('ul');
    if (!outer || !list) return;
    const cleanups: (() => void)[] = [];
    function listen(node: Element, name: string, capture: boolean, handle?: (event: Event) => void) {
      const listener = (event: Event) => {
        const target = event.target instanceof Element ? event.target.tagName.toLowerCase() : 'unknown';
        setLog((old) => [...old.slice(-39), name + ' · target ' + target + ' · phase ' + event.eventPhase]);
        handle?.(event);
      };
      node.addEventListener('click', listener, capture);
      cleanups.push(() => node.removeEventListener('click', listener, capture));
    }
    listen(outer, 'Root capture', true);
    listen(list, 'List capture', true);
    for (const input of list.querySelectorAll('input[data-item]')) listen(input, 'Target', false);
    listen(list, 'List bubble', false, (event) => {
      const match = event.target instanceof Element ? event.target.closest('[data-item]') : null;
      if (match && list.contains(match)) {
        setLog((old) => [...old.slice(-39), 'Delegated item ' + match.getAttribute('data-item')]);
      }
      if (cancel) event.preventDefault();
      if (stop) event.stopPropagation();
    });
    listen(outer, 'Root bubble', false);
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [items, stop, cancel]);
  return <section className="space-y-3 border-[3px] border-ink bg-card p-4">
    <h4 className="text-xl font-bold">DOM event lab</h4>
    <p className="text-sm">Click a checkbox to trace the native event. Phase 1 is capture, 2 is target and 3 is bubbling.</p>
    <div className="flex flex-wrap gap-3">
      <label className="flex items-center gap-2"><input type="checkbox" checked={stop} onChange={(e) => setStop(e.target.checked)} />Stop at list</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={cancel} onChange={(e) => setCancel(e.target.checked)} />Cancel default toggle</label>
    </div>
    <div ref={root} className="border-2 border-ink p-3">
      <p className="font-mono text-xs">Root</p>
      <ul className="mt-2 space-y-2 border-2 border-ink p-3">
        {Array.from({ length: items }, (_, i) => <li key={i}><label className="flex items-center gap-2">
          <input type="checkbox" data-item={i + 1} />Item {i + 1}
        </label></li>)}
      </ul>
    </div>
    <div className="flex gap-2">
      <button className={panelButton} disabled={items >= 8} onClick={() => setItems(items + 1)}>Add item</button>
      <button className={panelButton} onClick={() => setLog([])}>Clear trace</button>
    </div>
    <pre aria-live="polite" className="max-h-48 overflow-auto whitespace-pre-wrap bg-paper p-2 text-xs">{log.join('\n') || 'Waiting for a click.'}</pre>
  </section>;
}
