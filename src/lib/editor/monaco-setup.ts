import { loader } from '@monaco-editor/react';

let configured = false;

/**
 * Monaco is served from /monaco/vs (copied from node_modules at setup time), so
 * the editor works without a CDN and without network access at runtime.
 */
export function configureMonaco() {
  if (configured || typeof window === 'undefined') return;
  configured = true;
  loader.config({ paths: { vs: '/monaco/vs' } });
  const base = '/monaco/vs';
  (window as unknown as { MonacoEnvironment?: unknown }).MonacoEnvironment = {
    getWorkerUrl: () => `${base}/base/worker/workerMain.js`,
  };
}
