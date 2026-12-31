import { randomUUID } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const WORKSPACE_PREFIX = 'docify-job-';

export interface JobWorkspace {
  readonly dir: string;
  createFilePath(extension?: string): string;
  cleanup(): Promise<void>;
}

function normalizeExtension(extension?: string): string {
  if (!extension) {
    return '';
  }
  const cleaned = extension.toLowerCase().replace(/[^a-z0-9]/g, '');
  return cleaned ? `.${cleaned}` : '';
}

export async function createJobWorkspace(baseDir: string = tmpdir()): Promise<JobWorkspace> {
  const dir = await mkdtemp(join(baseDir, WORKSPACE_PREFIX));
  let cleaned = false;

  return {
    dir,
    createFilePath(extension?: string): string {
      return join(dir, `${randomUUID()}${normalizeExtension(extension)}`);
    },
    async cleanup(): Promise<void> {
      if (cleaned) {
        return;
      }
      cleaned = true;
      await rm(dir, { recursive: true, force: true });
    },
  };
}

export async function cleanupLeftoverWorkspaces(baseDir: string = tmpdir()): Promise<number> {
  const entries = await readdir(baseDir, { withFileTypes: true });
  const targets = entries.filter(
    (entry) => entry.isDirectory() && entry.name.startsWith(WORKSPACE_PREFIX),
  );
  await Promise.all(
    targets.map((entry) => rm(join(baseDir, entry.name), { recursive: true, force: true })),
  );
  return targets.length;
}
