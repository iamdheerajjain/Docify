import type { JobWorkspace } from '@/shared/storage/jobWorkspace';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      workspace?: JobWorkspace;
      validatedOptions?: unknown;
    }
  }
}

export {};
