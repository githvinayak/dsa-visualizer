import type { Metadata } from 'next';
import { JavaScriptLab } from '@/components/javascript/javascript-lab';

export const metadata: Metadata = { title: 'JavaScript learning lab' };

export default function JavaScriptPage() {
  return <JavaScriptLab />;
}
