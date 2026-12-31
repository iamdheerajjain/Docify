import { createWriteStream } from 'node:fs';
import { basename } from 'node:path';
import { ZipArchive, type ArchiverError } from 'archiver';

export interface ZipEntry {
  readonly filePath: string;
  readonly name?: string;
}

export async function createZipArchive(
  entries: readonly ZipEntry[],
  outputPath: string,
  signal?: AbortSignal,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const output = createWriteStream(outputPath);
    const archive = new ZipArchive({ zlib: { level: 6 } });
    let settled = false;

    const fail = (error: unknown): void => {
      if (settled) {
        return;
      }
      settled = true;
      archive.abort();
      output.destroy();
      reject(error);
    };

    const onAbort = (): void => {
      fail(new DOMException('Archive creation aborted', 'AbortError'));
    };

    const cleanupSignal = (): void => {
      signal?.removeEventListener('abort', onAbort);
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }

    signal?.addEventListener('abort', onAbort, { once: true });

    output.once('close', () => {
      cleanupSignal();
      if (!settled) {
        settled = true;
        resolve();
      }
    });

    output.once('error', (error: Error) => {
      cleanupSignal();
      fail(error);
    });

    archive.once('error', (error: ArchiverError) => {
      cleanupSignal();
      fail(error);
    });

    archive.pipe(output);

    for (const entry of entries) {
      archive.file(entry.filePath, { name: entry.name ?? basename(entry.filePath) });
    }

    void archive.finalize();
  });
}
