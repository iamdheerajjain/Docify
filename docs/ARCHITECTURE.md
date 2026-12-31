# Architecture

Docify is a monorepo with npm workspaces designed for precise, stateless document conversion. There are no accounts, no database, no history, and no persistent file storage.

## Workspaces

- `packages/shared`: Single source of truth for all 13 tool definitions, accepted extensions/MIME types, limits, error codes, and Zod option schemas. Contains no React, Express, or Node-specific imports.
- `apps/api`: Express 5 backend organized into feature modules (`health`, `to-pdf`, `from-pdf`, `merge-pdf`, `split-pdf`, `compress-pdf`) and `shared/` infrastructure (engines, middleware, storage, errors, logger, utils).
- `apps/web`: React 19 + Vite + Tailwind CSS v4 + shadcn/ui (Base UI) frontend organized into feature modules (`tool-catalog`, `conversion`, `to-pdf`, `from-pdf`, `merge-pdf`, `split-pdf`, `compress-pdf`).

## Dependency direction

Layer boundaries are enforced by ESLint (`eslint-plugin-boundaries`).

### Backend

`routes` -> `controllers` -> `services` -> `repositories` -> `shared/engines` & `shared/storage`

- `routes`: wire middleware and controller only.
- `controllers`: validate request data, call one service, stream the result and clean up.
- `services`: business rules (encryption checks, page count limits, output naming).
- `repositories`: only feature layer calling engines or job workspace storage.
- `shared/engines`: thin adapters behind interfaces (`EngineRegistry`), injected into `createApp({ engines, config, logger })`.

### Frontend

- `app` -> `layouts`, `features` (via `index.ts`), and shared folders.
- Router lazy-loads page components directly from `@/features/<name>/pages/...`.
- Only `conversion` and `tool-catalog` are imported by other features or layouts.
- Components do not call `fetch`, `XMLHttpRequest`, `localStorage`, or `import.meta.env`.

## Engines and modes

`ENGINE_MODE` defaults to `mock` so development, CI, and automated tests never spend Adobe quota or require local binaries.

In `ENGINE_MODE=live`:

| Engine                               | Tooling                                                               |
| ------------------------------------ | --------------------------------------------------------------------- |
| `pdfMerge`, `pdfSplit`, `pdfInspect` | `qpdf` via `runBinary` (`execFile`, `shell: false`)                   |
| `pdfToJpg`                           | Poppler `pdftoppm` via `runBinary`                                    |
| `pdfToPdfa`                          | Ghostscript (`-dSAFER`, `-dPDFA=2`, sRGB ICC profile) via `runBinary` |
| `imageToPdf`                         | `sharp` (`concurrency(1)`, cache off) + `pdfkit`                      |
| `officeToPdf`                        | Adobe PDF Services `CreatePDFJob`                                     |
| `htmlToPdf`                          | Adobe PDF Services `HTMLToPDFJob` (with `yauzl` zip safety check)     |
| `pdfExport`                          | Adobe PDF Services `ExportPDFJob` (with OCR locale)                   |
| `pdfCompress`                        | Adobe PDF Services `CompressPDFJob`                                   |

## Request pipeline

1. Request ID, `helmet`, `cors` (restricted to `WEB_ORIGIN`, exposing `Content-Disposition` and `X-Request-Id`), and `pino-http` logging without filenames or bodies.
2. Per-IP rate limit (30 conversions per 15 minutes, `trust proxy` = 1).
3. Concurrency limit (1 active job, up to 3 waiting; otherwise `503 SERVER_BUSY`).
4. Random per-job workspace directory created in OS temp storage.
5. Multer disk storage with random names, file size (25 MB) and count (20) limits.
6. Signature verification via `file-type` (plus UTF-8 check for HTML and `cfb` + extension check for legacy Office).
7. Options validated via Zod `strictObject` schemas from `@repo/shared`.
8. Service executed with an `AbortSignal` tied to timeout (120 s) and client disconnect.
9. Response streamed to the client; workspace deleted in `finally` / stream close.
10. Leftover workspaces deleted on API startup.
