import { PDFServices, ServicePrincipalCredentials } from '@adobe/pdfservices-node-sdk';

import { AppError } from '@/shared/errors/AppError';

export interface AdobeCredentials {
  readonly clientId: string;
  readonly clientSecret: string;
}

export function createAdobeClientProvider(credentials: AdobeCredentials): () => PDFServices {
  let instance: PDFServices | null = null;

  return (): PDFServices => {
    if (instance) {
      return instance;
    }
    if (!credentials.clientId.trim() || !credentials.clientSecret.trim()) {
      throw new AppError('INTERNAL');
    }

    const sdkCredentials = new ServicePrincipalCredentials({
      clientId: credentials.clientId,
      clientSecret: credentials.clientSecret,
    });
    instance = new PDFServices({ credentials: sdkCredentials });
    return instance;
  };
}
