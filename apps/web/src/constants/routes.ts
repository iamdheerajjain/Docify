import type { ToolSlug } from '@repo/shared';

export const ROUTES = {
  home: '/',
  privacy: '/privacy',
} as const;

export function getToolRoute(slug: ToolSlug): string {
  return `/${slug}`;
}
