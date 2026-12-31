import pino, { type Logger } from 'pino';

export function createLogger(nodeEnv: 'development' | 'test' | 'production'): Logger {
  return pino({
    level: nodeEnv === 'test' ? 'silent' : 'info',
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'PDF_SERVICES_CLIENT_ID',
        'PDF_SERVICES_CLIENT_SECRET',
      ],
      censor: '[REDACTED]',
    },
  });
}

export type AppLogger = Logger;
