import { useState } from 'react';

import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

export default function ProtectPdfPage() {
  const [userPassword, setUserPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(true);

  const options = {
    userPassword,
    ...(ownerPassword.trim() ? { ownerPassword: ownerPassword.trim() } : {}),
    allowPrint,
    allowCopy,
  };

  return (
    <ExtraToolView
      slug="protect-pdf"
      fallbackFileName="protected.pdf"
      options={options}
      submitDisabled={userPassword.length === 0}
    >
      <div className="space-y-4">
        <Field>
          <FieldLabel htmlFor="protect-user-pw">Open password</FieldLabel>
          <Input
            id="protect-user-pw"
            type="password"
            autoComplete="new-password"
            placeholder="Enter password to open PDF"
            value={userPassword}
            onChange={(event) => setUserPassword(event.target.value)}
          />
          <FieldDescription>Required to open the encrypted PDF (256-bit AES).</FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="protect-owner-pw">Owner password (optional)</FieldLabel>
          <Input
            id="protect-owner-pw"
            type="password"
            autoComplete="new-password"
            placeholder="Leave blank to reuse open password"
            value={ownerPassword}
            onChange={(event) => setOwnerPassword(event.target.value)}
          />
        </Field>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={allowPrint}
              onChange={(event) => setAllowPrint(event.target.checked)}
              className="accent-foreground size-4"
            />
            Allow printing
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={allowCopy}
              onChange={(event) => setAllowCopy(event.target.checked)}
              className="accent-foreground size-4"
            />
            Allow copying text &amp; images
          </label>
        </div>
      </div>
    </ExtraToolView>
  );
}
