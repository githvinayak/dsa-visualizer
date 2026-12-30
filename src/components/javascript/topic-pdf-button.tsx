'use client';

import { useState } from 'react';
import type { DeepUnit } from '@/data/javascript/deep/types';
import type { JsTopic } from '@/data/javascript/topics';
import { Icon } from '@/components/ui/icon';
import { overviewDocument, unitDocument } from '@/lib/javascript/topic-pdf-data';

export function TopicPdfButton(props: { unit: DeepUnit } | { topic: JsTopic }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function download() {
    setBusy(true); setError('');
    try {
      const { downloadTopicPdf } = await import('@/lib/javascript/topic-pdf');
      await downloadTopicPdf('unit' in props ? unitDocument(props.unit) : overviewDocument(props.topic));
    } catch {
      setError('Could not create the PDF. Please try again.');
    } finally { setBusy(false); }
  }
  return <div className="shrink-0">
    <button type="button" disabled={busy} onClick={download} className="flex items-center gap-2 border-2 border-ink bg-paper px-3 py-2 text-sm font-bold shadow-brutal disabled:opacity-60">
      <Icon name="download" />{busy ? 'Preparing PDF…' : 'Download PDF'}
    </button>
    {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
  </div>;
}
