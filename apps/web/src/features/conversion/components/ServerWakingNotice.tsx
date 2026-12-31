import { Clock } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { CONVERSION_MESSAGES } from '../constants/messages';

export function ServerWakingNotice() {
  return (
    <Alert role="status">
      <Clock className="size-4" aria-hidden="true" />
      <AlertDescription>{CONVERSION_MESSAGES.serverWaking}</AlertDescription>
    </Alert>
  );
}
