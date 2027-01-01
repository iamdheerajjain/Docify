import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import type { Response } from 'express';

import { AppError } from '../errors/AppError';
import type { JobWorkspace } from '../storage/jobWorkspace';
import { buildContentDisposition } from './contentDisposition';

export interface SendFileOptions {
  readonly filePath: string;
  readonly fileName: string;
  readonly contentType: string;
  readonly workspace: JobWorkspace;
}

export async function sendFileAndCleanup(res: Response, options: SendFileOptions): Promise<void> {
  const fileInfo = await stat(options.filePath);
  if (fileInfo.size === 0) {
    throw new AppError('CONVERSION_FAILED');
  }

  res.setHeader('Content-Type', options.contentType);
  res.setHeader('Content-Length', String(fileInfo.size));
  res.setHeader('Content-Disposition', buildContentDisposition(options.fileName));

  await new Promise<void>((resolve, reject) => {
    const stream = createReadStream(options.filePath);

    const finalize = (error?: Error): void => {
      void options.workspace.cleanup().finally(() => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    };

    stream.once('error', (error) => {
      if (!res.headersSent) {
        finalize(error);
      } else {
        res.destroy(error);
        finalize();
      }
    });

    res.once('close', () => {
      stream.destroy();
      finalize();
    });

    stream.pipe(res);
  });
}
