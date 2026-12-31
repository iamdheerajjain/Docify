import type { NextFunction, Request, Response } from 'express';

import { createJobWorkspace } from '../storage/jobWorkspace';

export async function attachJobWorkspace(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const workspace = await createJobWorkspace();
    req.workspace = workspace;

    const cleanup = (): void => {
      void workspace.cleanup();
    };

    res.once('finish', cleanup);
    res.once('close', cleanup);
    next();
  } catch (error) {
    next(error);
  }
}
