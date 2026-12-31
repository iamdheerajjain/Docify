import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

const sharedEntry = resolve(import.meta.dirname, 'packages/shared/src/index.ts');

export default defineConfig({
  test: {
    globals: false,
    passWithNoTests: true,
    projects: [
      {
        resolve: {
          alias: {
            '@repo/shared': sharedEntry,
          },
        },
        test: {
          name: 'shared',
          include: ['packages/shared/src/**/*.{test,spec}.ts'],
        },
      },
      {
        resolve: {
          alias: {
            '@': resolve(import.meta.dirname, 'apps/api/src'),
            '@repo/shared': sharedEntry,
          },
        },
        test: {
          name: 'api',
          include: ['apps/api/src/**/*.{test,spec}.ts'],
        },
      },
      {
        resolve: {
          alias: {
            '@': resolve(import.meta.dirname, 'apps/web/src'),
            '@repo/shared': sharedEntry,
          },
        },
        test: {
          name: 'web',
          environment: 'jsdom',
          setupFiles: ['apps/web/src/test/setup.ts'],
          include: ['apps/web/src/**/*.{test,spec}.{ts,tsx}'],
        },
      },
    ],
  },
});
