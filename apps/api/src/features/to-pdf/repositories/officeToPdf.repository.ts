import type { OfficeToPdfEngine } from '@/shared/engines/engine.types';
import type {
  OfficeExtension,
  OfficeToPdfRepository,
  ToPdfOutputProvider,
} from '../types/toPdf.types';

export interface OfficeToPdfRepositoryDeps {
  readonly officeToPdf: OfficeToPdfEngine;
}

export function createOfficeToPdfRepository(
  deps: OfficeToPdfRepositoryDeps,
): OfficeToPdfRepository {
  return {
    async convert(
      inputPath: string,
      inputExtension: OfficeExtension,
      outputPaths: ToPdfOutputProvider,
      signal: AbortSignal,
    ): Promise<string> {
      const outputPath = outputPaths.createFilePath('pdf');
      await deps.officeToPdf.convert({ inputPath, inputExtension, outputPath, signal });
      return outputPath;
    },
  };
}
