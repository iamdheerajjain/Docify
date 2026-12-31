import type { ErrorCode } from '../constants/errorCodes';

export interface HealthResponse {
  readonly status: 'ok';
}

export interface ApiErrorDetail {
  readonly code: ErrorCode;
  readonly message: string;
  readonly requestId: string;
}

export interface ApiErrorBody {
  readonly error: ApiErrorDetail;
}
