import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ExtraToolView } from '../components/ExtraToolView';

type SignMode = 'type' | 'draw' | 'image';
type SignPosition =
  'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right' | 'top-left' | 'center';
type SignPageTarget = 'first' | 'last' | 'all' | 'custom';

export default function SignPdfPage() {
  const [mode, setMode] = useState<SignMode>('type');
  const [text, setText] = useState('Jane Doe');
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [position, setPosition] = useState<SignPosition>('bottom-right');
  const [page, setPage] = useState<SignPageTarget>('last');
  const [customPage, setCustomPage] = useState(1);
  const [width, setWidth] = useState(160);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const startDraw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(
      ((event.clientX - rect.left) / rect.width) * canvas.width,
      ((event.clientY - rect.top) / rect.height) * canvas.height,
    );
    drawingRef.current = true;
    canvas.setPointerCapture(event.pointerId);
  };

  const moveDraw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(
      ((event.clientX - rect.left) / rect.width) * canvas.width,
      ((event.clientY - rect.top) / rect.height) * canvas.height,
    );
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      setSignatureDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureDataUrl('');
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSignatureDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const hasSignature =
    (mode === 'type' && text.trim().length > 0) ||
    ((mode === 'draw' || mode === 'image') && signatureDataUrl.length > 0);

  return (
    <ExtraToolView
      slug="sign-pdf"
      fallbackFileName="signed.pdf"
      submitDisabled={!hasSignature}
      options={{
        mode,
        text: mode === 'type' ? text.trim() : '',
        signatureDataUrl: mode === 'type' ? '' : signatureDataUrl,
        position,
        page,
        ...(page === 'custom' ? { customPage: Math.max(1, customPage || 1) } : {}),
        width: Math.min(320, Math.max(60, Number.isFinite(width) ? width : 160)),
      }}
    >
      <div className="space-y-4">
        <Field>
          <FieldLabel>Signature method</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {(['type', 'draw', 'image'] as const).map((item) => (
              <Button
                key={item}
                type="button"
                variant={mode === item ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMode(item)}
              >
                {item === 'type' ? 'Type' : item === 'draw' ? 'Draw' : 'Upload image'}
              </Button>
            ))}
          </div>
        </Field>

        {mode === 'type' ? (
          <Field>
            <FieldLabel htmlFor="sign-text">Signature text</FieldLabel>
            <Input
              id="sign-text"
              type="text"
              placeholder="Your name"
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </Field>
        ) : null}

        {mode === 'draw' ? (
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel>Draw your signature</FieldLabel>
              <Button type="button" variant="ghost" size="sm" onClick={clearCanvas}>
                Clear
              </Button>
            </div>
            <canvas
              ref={canvasRef}
              width={480}
              height={160}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={endDraw}
              onPointerLeave={endDraw}
              className="bg-background h-36 w-full cursor-crosshair touch-none rounded-2xl border"
            />
          </Field>
        ) : null}

        {mode === 'image' ? (
          <Field>
            <FieldLabel htmlFor="sign-img">Upload PNG or JPG signature</FieldLabel>
            <Input
              id="sign-img"
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleImageUpload}
            />
            {signatureDataUrl ? (
              <img
                src={signatureDataUrl}
                alt="Uploaded signature preview"
                className="bg-background mt-2 max-h-24 rounded-xl border p-2"
              />
            ) : null}
          </Field>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="sign-pos">Position</FieldLabel>
            <select
              id="sign-pos"
              value={position}
              onChange={(event) => setPosition(event.target.value as SignPosition)}
              className="border-input bg-background flex h-9 w-full rounded-full border px-4 text-sm"
            >
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
              <option value="bottom-center">Bottom center</option>
              <option value="top-right">Top right</option>
              <option value="top-left">Top left</option>
              <option value="center">Center</option>
            </select>
          </Field>
          <Field>
            <FieldLabel htmlFor="sign-page">Page</FieldLabel>
            <select
              id="sign-page"
              value={page}
              onChange={(event) => setPage(event.target.value as SignPageTarget)}
              className="border-input bg-background flex h-9 w-full rounded-full border px-4 text-sm"
            >
              <option value="last">Last page</option>
              <option value="first">First page</option>
              <option value="all">All pages</option>
              <option value="custom">Specific page</option>
            </select>
          </Field>
          <Field>
            <FieldLabel htmlFor="sign-width">Width (pt)</FieldLabel>
            <Input
              id="sign-width"
              type="number"
              min={60}
              max={320}
              value={width}
              onChange={(event) => setWidth(Number(event.target.value))}
            />
          </Field>
        </div>

        {page === 'custom' ? (
          <Field className="max-w-xs">
            <FieldLabel htmlFor="sign-custom-page">Page number</FieldLabel>
            <Input
              id="sign-custom-page"
              type="number"
              min={1}
              value={customPage}
              onChange={(event) => setCustomPage(Number(event.target.value))}
            />
          </Field>
        ) : null}

        <FieldDescription>
          Visual signature overlay stamped locally with pdfkit and qpdf (not a cryptographic PKCS#7
          certificate).
        </FieldDescription>
      </div>
    </ExtraToolView>
  );
}
