import { access, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { cleanupLeftoverWorkspaces, createJobWorkspace, WORKSPACE_PREFIX } from './jobWorkspace';

async function exists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

describe('jobWorkspace', () => {
  it('creates a temp directory with random file names and removes it on cleanup', async () => {
    const workspace = await createJobWorkspace();
    expect(await exists(workspace.dir)).toBe(true);

    const filePath = workspace.createFilePath('.pdf');
    expect(filePath.startsWith(workspace.dir)).toBe(true);
    expect(filePath.endsWith('.pdf')).toBe(true);

    await workspace.cleanup();
    expect(await exists(workspace.dir)).toBe(false);

    // Calling cleanup again is safe.
    await expect(workspace.cleanup()).resolves.toBeUndefined();
  });

  it('removes leftover workspaces matching prefix', async () => {
    const sandbox = await mkdtemp(join(tmpdir(), 'docify-test-parent-'));
    try {
      const leftover = await createJobWorkspace(sandbox);
      const unrelated = await mkdtemp(join(sandbox, 'other-dir-'));
      expect(leftover.dir.includes(WORKSPACE_PREFIX)).toBe(true);

      const removedCount = await cleanupLeftoverWorkspaces(sandbox);
      expect(removedCount).toBe(1);
      expect(await exists(leftover.dir)).toBe(false);
      expect(await exists(unrelated)).toBe(true);
    } finally {
      await rm(sandbox, { recursive: true, force: true });
    }
  });
});
