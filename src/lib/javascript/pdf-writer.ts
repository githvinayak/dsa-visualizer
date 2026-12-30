/** Minimal PDF writer for locally rendered A4 lesson pages. */
export interface PdfTextLine { text: string; x: number; y: number; size: number; mono: boolean }
export interface PdfImagePage { jpeg: Uint8Array; width: number; height: number; lines: PdfTextLine[] }

const encoder = new TextEncoder();
export const A4_WIDTH = 595.28;
export const A4_HEIGHT = 841.89;

function unicodeHex(text: string): string {
  let hex = 'FEFF';
  for (let i = 0; i < text.length; i++) hex += text.charCodeAt(i).toString(16).padStart(4, '0');
  return hex;
}

function displayHex(text: string): string {
  // ActualText carries the original Unicode for copying and accessibility.
  return Array.from(text, (c) => {
    const n = c.codePointAt(0)!;
    return (n >= 32 && n <= 126 ? n : 63).toString(16).padStart(2, '0');
  }).join('');
}

export function writePdf(pages: PdfImagePage[]): Blob {
  if (!pages.length) throw new Error('A PDF needs at least one page.');
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;
  function append(part: string | Uint8Array) {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part;
    chunks.push(bytes); length += bytes.byteLength;
  }
  function object(id: number, body: string) {
    offsets[id] = length;
    append(`${id} 0 obj\n${body}\nendobj\n`);
  }
  append('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  const fontId = 3 + pages.length * 3;
  pages.forEach((page, i) => {
    const id = 3 + i * 3;
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4_WIDTH} ${A4_HEIGHT}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> /Font << /F1 ${fontId} 0 R /F2 ${fontId + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
    offsets[id + 1] = length;
    append(`${id + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.byteLength} >>\nstream\n`);
    append(page.jpeg);
    append('\nendstream\nendobj\n');
    // Invisible text keeps lesson text selectable in PDF readers that support ActualText.
    let content = `q\n${A4_WIDTH} 0 0 ${A4_HEIGHT} 0 0 cm\n/Im0 Do\nQ\n`;
    for (const line of page.lines) {
      if (!line.text) continue;
      content += `/Span << /ActualText <${unicodeHex(line.text)}> >> BDC\nBT /${line.mono ? 'F2' : 'F1'} ${line.size} Tf 3 Tr 1 0 0 1 ${line.x.toFixed(2)} ${(A4_HEIGHT - line.y).toFixed(2)} Tm <${displayHex(line.text)}> Tj ET\nEMC\n`;
    }
    const bytes = encoder.encode(content);
    offsets[id + 2] = length;
    append(`${id + 2} 0 obj\n<< /Length ${bytes.byteLength} >>\nstream\n`);
    append(bytes); append('endstream\nendobj\n');
  });
  object(fontId, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  object(fontId + 1, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
  const xref = length;
  append(`xref\n0 ${fontId + 2}\n0000000000 65535 f \n`);
  for (let id = 1; id <= fontId + 1; id++) append(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  append(`trailer\n<< /Size ${fontId + 2} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const result = new Uint8Array(length);
  let position = 0;
  for (const chunk of chunks) { result.set(chunk, position); position += chunk.length; }
  return new Blob([result.buffer], { type: 'application/pdf' });
}
