import { describe, expect, it } from 'vitest';

import {
  getToolDefinition,
  isToolSlug,
  TOOL_DEFINITION_BY_SLUG,
  TOOL_DEFINITIONS,
} from './toolDefinitions';

describe('toolDefinitions', () => {
  it('defines all 43 tools with unique slugs', () => {
    expect(TOOL_DEFINITIONS).toHaveLength(43);
    const slugs = TOOL_DEFINITIONS.map((tool) => tool.slug);
    expect(new Set(slugs).size).toBe(43);
    expect(Object.keys(TOOL_DEFINITION_BY_SLUG)).toHaveLength(43);
  });

  it('has valid file count bounds and non-empty metadata for every tool', () => {
    for (const tool of TOOL_DEFINITIONS) {
      expect(tool.minFiles).toBeGreaterThanOrEqual(1);
      expect(tool.maxFiles).toBeGreaterThanOrEqual(tool.minFiles);
      expect(tool.acceptedExtensions.length).toBeGreaterThan(0);
      expect(tool.acceptedMimeTypes.length).toBeGreaterThan(0);
      expect(tool.title.length).toBeGreaterThan(0);
      expect(tool.description.length).toBeGreaterThan(0);
      expect(tool.actionLabel.length).toBeGreaterThan(0);
    }
  });

  it('groups tools into to-pdf, from-pdf, organize, edit, security, and images', () => {
    expect(TOOL_DEFINITIONS.filter((tool) => tool.group === 'to-pdf')).toHaveLength(7);
    expect(TOOL_DEFINITIONS.filter((tool) => tool.group === 'from-pdf')).toHaveLength(9);
    expect(TOOL_DEFINITIONS.filter((tool) => tool.group === 'organize')).toHaveLength(7);
    expect(TOOL_DEFINITIONS.filter((tool) => tool.group === 'edit')).toHaveLength(11);
    expect(TOOL_DEFINITIONS.filter((tool) => tool.group === 'security')).toHaveLength(4);
    expect(TOOL_DEFINITIONS.filter((tool) => tool.group === 'images')).toHaveLength(5);
  });

  it('matches Adobe and server assignments from the spec', () => {
    const adobeSlugs = TOOL_DEFINITIONS.filter((tool) => tool.processedBy === 'adobe').map(
      (tool) => tool.slug,
    );
    expect(adobeSlugs.sort()).toEqual(
      [
        'autotag-pdf',
        'excel-to-pdf',
        'html-to-pdf',
        'markdown-to-pdf',
        'more-to-pdf',
        'ocr-pdf',
        'pdf-to-excel',
        'pdf-to-powerpoint',
        'pdf-to-rtf',
        'pdf-to-word',
        'powerpoint-to-pdf',
        'word-to-pdf',
      ].sort(),
    );
  });

  it('resolves valid slugs and rejects invalid or inherited keys', () => {
    expect(isToolSlug('merge-pdf')).toBe(true);
    expect(isToolSlug('not-a-tool')).toBe(false);
    expect(isToolSlug('toString')).toBe(false);
    expect(getToolDefinition('merge-pdf').minFiles).toBe(2);
    expect(getToolDefinition('merge-pdf').maxFiles).toBe(20);
    expect(getToolDefinition('jpg-to-pdf').maxFiles).toBe(20);
  });
});
