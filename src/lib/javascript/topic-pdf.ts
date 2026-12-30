import type { TopicDocument } from './topic-pdf-data';
import { A4_HEIGHT as H, A4_WIDTH as W, writePdf, type PdfTextLine } from './pdf-writer';

type Page = { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; lines: PdfTextLine[] };
const M = 42;
const SCALE = 2;

/** Render the lesson with browser fonts, keeping code indentation and page breaks. */
export async function downloadTopicPdf(doc: TopicDocument) {
  const pages: Page[] = [];
  let page: Page;
  let y = 0;

  function draw(value: string, x: number, baseline: number, size: number, mono = false, bold = false, color = '#222222') {
    const ctx = page.ctx;
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${mono ? 'monospace' : 'Arial, sans-serif'}`;
    ctx.fillStyle = color;
    ctx.fillText(value, x, baseline);
    page.lines.push({ text: value, x, y: baseline, size, mono });
  }

  function newPage() {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * SCALE); canvas.height = Math.round(H * SCALE);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('PDF rendering is unavailable in this browser.');
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    page = { canvas, ctx, lines: [] }; pages.push(page);
    draw('DSA/LAB  ·  JavaScript Lab', M, 31, 10, true, true);
    ctx.fillStyle = '#b49b60'; ctx.fillRect(M, 41, W - M * 2, 2);
    y = 65;
  }

  function wrap(value: string, width: number, size: number, mono: boolean, bold: boolean): string[] {
    page.ctx.font = `${bold ? 'bold ' : ''}${size}px ${mono ? 'monospace' : 'Arial, sans-serif'}`;
    const fits = (s: string) => page.ctx.measureText(s).width <= width;
    const out: string[] = [];
    for (const raw of value.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')) {
      if (!raw) { out.push(''); continue; }
      let line = '';
      const pieces = mono ? Array.from(raw) : raw.match(/\S+\s*|\s+/g) ?? [];
      for (const piece of pieces) {
        if (line && !fits(line + piece)) { out.push(mono ? line : line.trimEnd()); line = ''; }
        if (fits(piece)) { line += piece; continue; }
        for (const char of Array.from(piece)) {
          if (line && !fits(line + char)) { out.push(line); line = ''; }
          line += char;
        }
      }
      if (line) out.push(mono ? line : line.trimEnd());
    }
    return out;
  }

  newPage();
  function write(value: string, kind: 'title' | 'heading' | 'text' | 'code') {
    const mono = kind === 'code';
    const bold = kind === 'title' || kind === 'heading';
    const size = kind === 'title' ? 24 : kind === 'heading' ? 15 : mono ? 9 : 11;
    const leading = size * 1.42;
    const inset = mono ? 9 : 0;
    const lines = wrap(value, W - 2 * M - 2 * inset, size, mono, bold);
    // Leave room for the next paragraph when placing a heading.
    if (bold && y + Math.min(lines.length * leading + 30, 110) > H - 48) newPage();
    for (const line of lines) {
      if (y + leading > H - 48) newPage();
      if (mono) {
        page.ctx.fillStyle = '#f1f0ec';
        page.ctx.fillRect(M, y, W - 2 * M, leading);
      }
      draw(line, M + inset, y + size, size, mono, bold, '#222222');
      y += leading;
    }
    y += kind === 'heading' ? 5 : 11;
  }
  write(doc.title, 'title');
  for (const block of doc.blocks) write(block.text, block.kind);
  pages.forEach((p, i) => {
    page = p;
    p.ctx.fillStyle = '#b49b60'; p.ctx.fillRect(M, H - 36, W - 2 * M, 1);
    draw(`${i + 1} / ${pages.length}`, M, H - 20, 9, true);
  });
  try {
    const images = [];
    for (const p of pages) {
      const blob = await new Promise<Blob>((resolve, reject) => p.canvas.toBlob(
        (b) => b ? resolve(b) : reject(new Error('Could not render the PDF page.')), 'image/jpeg', 0.93,
      ));
      images.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width: p.canvas.width, height: p.canvas.height, lines: p.lines });
      p.canvas.width = 0; p.canvas.height = 0;
    }
    const url = URL.createObjectURL(writePdf(images));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'topic'}.pdf`;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  } finally {
    for (const p of pages) { p.canvas.width = 0; p.canvas.height = 0; }
  }
}
