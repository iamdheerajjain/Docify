import { getToolDefinition } from '@repo/shared';
import { AlertCircle, Download } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ToolPageShell } from '@/features/conversion';
import { encodeCode128B } from '@/lib/code128';
import { buildSingleJpegPdfBlob } from '@/lib/singleImagePdf';

type CodeKind = 'qr' | 'barcode';

export default function QrGeneratorPage() {
  const tool = getToolDefinition('qr-generator');
  const [kind, setKind] = useState<CodeKind>('qr');
  const [value, setValue] = useState('https://docify.app');
  const [label, setLabel] = useState('');
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }

    let cancelled = false;
    let nextPngUrl: string | null = null;
    let nextPdfUrl: string | null = null;

    const render = async () => {
      try {
        const canvas = document.createElement('canvas');
        const captionHeight = label.trim() ? 36 : 0;

        if (kind === 'qr') {
          const qrCanvas = document.createElement('canvas');
          await QRCode.toCanvas(qrCanvas, trimmed, {
            width: 360,
            margin: 2,
            color: { dark: '#000000', light: '#ffffff' },
          });
          canvas.width = qrCanvas.width;
          canvas.height = qrCanvas.height + captionHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(qrCanvas, 0, 0);
          if (label.trim()) {
            ctx.fillStyle = '#111827';
            ctx.font = '18px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(label.trim(), canvas.width / 2, qrCanvas.height + 20);
          }
        } else {
          const pattern = encodeCode128B(trimmed);
          const barWidth = 3;
          const quiet = 24;
          const barHeight = 110;
          canvas.width = Math.max(240, pattern.length * barWidth + quiet * 2);
          canvas.height = barHeight + quiet * 2 + 24 + captionHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#000000';
          const startX = Math.floor((canvas.width - pattern.length * barWidth) / 2);
          for (let i = 0; i < pattern.length; i++) {
            if (pattern[i] === '1') {
              ctx.fillRect(startX + i * barWidth, quiet, barWidth, barHeight);
            }
          }
          ctx.font = '16px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(trimmed, canvas.width / 2, quiet + barHeight + 20);
          if (label.trim()) {
            ctx.font = '16px sans-serif';
            ctx.fillText(label.trim(), canvas.width / 2, quiet + barHeight + 48);
          }
        }

        if (cancelled) return;

        const pngBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/png'),
        );
        const jpegBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', 0.95),
        );
        if (cancelled || !pngBlob || !jpegBlob) return;

        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        const pdfBlob = buildSingleJpegPdfBlob(jpegBytes, canvas.width, canvas.height);

        nextPngUrl = URL.createObjectURL(pngBlob);
        nextPdfUrl = URL.createObjectURL(pdfBlob);
        setError(null);
        setPngUrl(nextPngUrl);
        setPdfUrl(nextPdfUrl);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not generate code.');
        }
      }
    };

    const timer = window.setTimeout(() => {
      void render();
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (nextPngUrl) URL.revokeObjectURL(nextPngUrl);
      if (nextPdfUrl) URL.revokeObjectURL(nextPdfUrl);
    };
  }, [kind, value, label]);

  return (
    <ToolPageShell tool={tool} statusMessage={pngUrl ? 'Code generated' : ''}>
      {error ? (
        <Alert className="border-foreground/40">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-4">
        <Field>
          <FieldLabel>Code type</FieldLabel>
          <ToggleGroup
            value={[kind]}
            onValueChange={(values) => {
              const next = values[0];
              if (next === 'qr' || next === 'barcode') setKind(next);
            }}
            variant="outline"
            spacing={1}
            className="w-full"
          >
            <ToggleGroupItem value="qr" className="flex-1">
              QR Code
            </ToggleGroupItem>
            <ToggleGroupItem value="barcode" className="flex-1">
              Barcode (Code 128)
            </ToggleGroupItem>
          </ToggleGroup>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="qr-value">Text or URL</FieldLabel>
            <Input
              id="qr-value"
              type="text"
              placeholder={kind === 'qr' ? 'https://example.com' : 'DOC-12345'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="qr-label">Label caption (optional)</FieldLabel>
            <Input
              id="qr-label"
              type="text"
              placeholder="Printable label below code"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </Field>
        </div>

        {pngUrl && pdfUrl && value.trim() ? (
          <div className="space-y-4 rounded-2xl border p-4">
            <div className="mx-auto flex w-fit max-w-full justify-center rounded-2xl bg-white p-5">
              <img
                src={pngUrl}
                alt={kind === 'qr' ? 'Generated QR code' : 'Generated barcode'}
                className="max-h-64 max-w-full object-contain"
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <a
                href={pngUrl}
                download={`${kind}-code.png`}
                className="bg-foreground text-background hover:bg-foreground/90 inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors"
              >
                <Download className="size-4" />
                Download PNG
              </a>
              <a
                href={pdfUrl}
                download={`${kind}-code.pdf`}
                className="border-input bg-background hover:bg-accent inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors"
              >
                <Download className="size-4" />
                Download PDF
              </a>
            </div>
          </div>
        ) : (
          <Button type="button" disabled className="w-full">
            {value.trim() ? 'Generating…' : 'Enter text to generate'}
          </Button>
        )}

        <FieldDescription>
          Generated completely in your browser — nothing is sent to a server.
        </FieldDescription>
      </div>
    </ToolPageShell>
  );
}
