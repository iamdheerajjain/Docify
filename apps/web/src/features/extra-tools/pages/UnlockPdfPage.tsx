import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

export default function UnlockPdfPage() {
  const [password, setPassword] = useState('');

  return (
    <ExtraToolView
      slug="unlock-pdf"
      fallbackFileName="unlocked.pdf"
      options={{ password }}
      submitDisabled={password.length === 0}
    >
      <Field>
        <FieldLabel htmlFor="unlock-pw">Current PDF password</FieldLabel>
        <Input
          id="unlock-pw"
          type="password"
          autoComplete="off"
          placeholder="Enter password to unlock PDF"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <FieldDescription>
          Your password is only used to decrypt this file in memory and is never stored.
        </FieldDescription>
      </Field>
    </ExtraToolView>
  );
}
