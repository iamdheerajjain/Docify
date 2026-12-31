import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { createQpdfInspectEngine, createQpdfMergeEngine } from './qpdfEngine';

function hasQpdf(): boolean {
  try {
    execFileSync('qpdf', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function buildOnePagePdf(label: string): Buffer {
  const content = `BT /F1 12 Tf 72 720 Td (${label}) Tj ET`;
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    const offset = offsets[i] ?? 0;
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
}

describe.skipIf(!hasQpdf())('qpdfEngine integration', () => {
  it('merges two 1-page PDFs into a 2-page unencrypted PDF', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'docify-qpdf-test-'));
    const signal = new AbortController().signal;
    const inspect = createQpdfInspectEngine();
    const merge = createQpdfMergeEngine();

    try {
      const first = join(dir, 'first.pdf');
      const second = join(dir, 'second.pdf');
      const output = join(dir, 'merged.pdf');

      await writeFile(first, buildOnePagePdf('Page One'));
      await writeFile(second, buildOnePagePdf('Page Two'));

      await merge.merge({ inputPaths: [first, second], outputPath: output, signal });

      expect(await inspect.isEncrypted({ inputPath: output, signal })).toBe(false);
      expect(await inspect.getPageCount({ inputPath: output, signal })).toBe(2);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
