import { MAX_FILE_SIZE_BYTES, type ToolDefinition } from '@repo/shared';

export interface FileValidationResult {
  readonly accepted: readonly File[];
  readonly errorMessage: string | null;
}

function getExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex === -1 || dotIndex === fileName.length - 1) {
    return '';
  }
  return fileName.slice(dotIndex + 1).toLowerCase();
}

export function validateFiles(
  incoming: readonly File[],
  existingCount: number,
  tool: ToolDefinition,
): FileValidationResult {
  const allowed = new Set(tool.acceptedExtensions.map((ext) => ext.toLowerCase()));
  const accepted: File[] = [];
  let errorMessage: string | null = null;

  for (const file of incoming) {
    const ext = getExtension(file.name);
    if (!allowed.has(ext)) {
      errorMessage = `This file type is not supported here. Accepted: ${tool.acceptedExtensions.join(', ').toUpperCase()}.`;
      continue;
    }

    if (file.size === 0) {
      errorMessage = 'This file is empty. Choose a valid file.';
      continue;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      errorMessage = 'Each file must be 25 MB or smaller.';
      continue;
    }

    if (existingCount + accepted.length >= tool.maxFiles) {
      errorMessage =
        tool.maxFiles === 1
          ? 'Choose only one file for this tool.'
          : `Choose no more than ${tool.maxFiles} files.`;
      break;
    }

    accepted.push(file);
  }

  return { accepted, errorMessage };
}

export function formatAcceptedTypesLabel(tool: ToolDefinition): string {
  const extensions = tool.acceptedExtensions.map((ext) => ext.toUpperCase()).join(', ');
  return `${extensions}, up to 25 MB`;
}

export function buildAcceptAttribute(tool: ToolDefinition): string {
  return tool.acceptedExtensions.map((ext) => `.${ext.toLowerCase()}`).join(',');
}
