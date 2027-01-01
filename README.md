# Docify

A quiet, privacy-first web app for converting, editing, and organizing documents and images. No accounts, no database, no history, and no ads. Uploaded and generated files are deleted as soon as the response finishes—and browser-side tools never upload your files at all.

## Highlights

- **43 document & image tools** grouped into 6 workflows: To PDF, From PDF, Organize, Edit & Optimize, Security, and Images & Utilities
- **Three execution modes:**
  - **Browser-local** — runs entirely on your device (Canvas / WebAssembly), zero upload
  - **Server-local** — processed inside the API container with `qpdf`, `poppler-utils`, `ghostscript`, `sharp`, and `pdfkit`
  - **Adobe PDF Services** — high-fidelity Office/HTML conversions, OCR, Auto-Tag, and optional cloud PDF compression
- **Zero persistence** — random ephemeral job workspaces cleaned up on response `finish`/`close` and on server startup
- **Command palette** (`Ctrl/Cmd + K`) for fast keyboard navigation across all tools
- **Strict monorepo boundaries** — shared Zod schemas, tool definitions, error codes, and limits in `@repo/shared`

## Tools

### To PDF

| Tool                     | Slug                | Accepts                       | Files | Processor                   |
| ------------------------ | ------------------- | ----------------------------- | ----- | --------------------------- |
| JPG to PDF               | `jpg-to-pdf`        | jpg, jpeg, png, webp          | 1–20  | Server (`sharp` + `pdfkit`) |
| Word to PDF              | `word-to-pdf`       | doc, docx                     | 1     | Adobe PDF Services          |
| PowerPoint to PDF        | `powerpoint-to-pdf` | ppt, pptx                     | 1     | Adobe PDF Services          |
| Excel to PDF             | `excel-to-pdf`      | xls, xlsx                     | 1     | Adobe PDF Services          |
| HTML to PDF              | `html-to-pdf`       | html, zip                     | 1     | Adobe PDF Services          |
| Markdown to PDF          | `markdown-to-pdf`   | md, markdown, txt             | 1     | Adobe PDF Services          |
| RTF / TXT / Image to PDF | `more-to-pdf`       | rtf, txt, bmp, gif, tiff, tif | 1     | Adobe PDF Services          |

### From PDF

| Tool              | Slug                | Accepts | Files | Processor            |
| ----------------- | ------------------- | ------- | ----- | -------------------- |
| PDF to Images     | `pdf-to-jpg`        | pdf     | 1     | Server (Poppler)     |
| PDF to Long Image | `pdf-to-long-image` | pdf     | 1     | Server               |
| PDF to Word       | `pdf-to-word`       | pdf     | 1     | Adobe PDF Services   |
| PDF to PowerPoint | `pdf-to-powerpoint` | pdf     | 1     | Adobe PDF Services   |
| PDF to Excel      | `pdf-to-excel`      | pdf     | 1     | Adobe PDF Services   |
| PDF to PDF/A      | `pdf-to-pdfa`       | pdf     | 1     | Server (Ghostscript) |
| PDF to Text       | `pdf-to-text`       | pdf     | 1     | Server (Poppler)     |
| PDF to RTF        | `pdf-to-rtf`        | pdf     | 1     | Adobe PDF Services   |
| Extract Images    | `extract-images`    | pdf     | 1     | Server (Poppler)     |

### Organize

| Tool             | Slug             | Accepts | Files | Processor       |
| ---------------- | ---------------- | ------- | ----- | --------------- |
| Merge PDF        | `merge-pdf`      | pdf     | 2–20  | Server (`qpdf`) |
| Split PDF        | `split-pdf`      | pdf     | 1     | Server (`qpdf`) |
| Rotate PDF       | `rotate-pdf`     | pdf     | 1     | Server (`qpdf`) |
| Organize Pages   | `organize-pages` | pdf     | 1     | Server (`qpdf`) |
| Crop PDF         | `crop-pdf`       | pdf     | 1     | Server          |
| N-up / Booklet   | `nup-pdf`        | pdf     | 1     | Server          |
| Resize PDF Pages | `resize-pdf`     | pdf     | 1     | Server          |

### Edit & Optimize

| Tool                     | Slug            | Accepts | Files | Processor                    |
| ------------------------ | --------------- | ------- | ----- | ---------------------------- |
| Compress PDF             | `compress-pdf`  | pdf     | 1     | Server (Ghostscript) / Adobe |
| Grayscale PDF            | `grayscale-pdf` | pdf     | 1     | Server (Ghostscript)         |
| Repair PDF               | `repair-pdf`    | pdf     | 1     | Server (`qpdf`)              |
| Linearize PDF            | `linearize-pdf` | pdf     | 1     | Server (`qpdf`)              |
| OCR PDF                  | `ocr-pdf`       | pdf     | 1     | Adobe PDF Services           |
| Auto-Tag PDF             | `autotag-pdf`   | pdf     | 1     | Adobe PDF Services           |
| Watermark & Numbers      | `watermark-pdf` | pdf     | 1     | Server (`qpdf`)              |
| Sign PDF                 | `sign-pdf`      | pdf     | 1     | Server                       |
| Flatten PDF              | `flatten-pdf`   | pdf     | 1     | Server                       |
| PDF Inspector & Metadata | `inspect-pdf`   | pdf     | 1     | Server                       |
| Compare PDFs             | `compare-pdf`   | pdf     | 2     | Server                       |

### Security

| Tool               | Slug             | Accepts | Files | Processor            |
| ------------------ | ---------------- | ------- | ----- | -------------------- |
| Protect PDF        | `protect-pdf`    | pdf     | 1     | Server (`qpdf`)      |
| Unlock PDF         | `unlock-pdf`     | pdf     | 1     | Server (`qpdf`)      |
| Strip PDF Metadata | `strip-metadata` | pdf     | 1     | Server (Ghostscript) |
| Redact PDF         | `redact-pdf`     | pdf     | 1     | Server               |

### Images & Utilities

| Tool                         | Slug              | Accepts                               | Files | Processor             |
| ---------------------------- | ----------------- | ------------------------------------- | ----- | --------------------- |
| Image Converter              | `image-converter` | jpg, jpeg, png, webp, avif, tiff, tif | 1–20  | Server (`sharp`)      |
| SVG to PNG / JPG / PDF       | `svg-to-image`    | svg                                   | 1     | Server                |
| Image Crop / Resize / Rotate | `image-editor`    | jpg, jpeg, png, webp                  | 1     | Browser (zero upload) |
| QR Code & Barcode Generator  | `qr-generator`    | text / URL                            | —     | Browser (zero upload) |
| HEIC to JPG / PNG            | `heic-to-image`   | heic, heif                            | 1     | Browser (WebAssembly) |

## Repository Structure

```text
Docify/
├── apps/
│   ├── api/                 # Express 5 API (Node 26, TypeScript, tsdown)
│   │   ├── Dockerfile       # Multi-stage image with qpdf, poppler-utils, ghostscript
│   │   └── src/
│   │       ├── config/      # Zod-validated environment config
│   │       ├── features/    # Route → controller → service → repository modules
│   │       ├── routes/      # /api/v1 router assembly
│   │       └── shared/      # Engines (qpdf, gs, poppler, sharp, Adobe, mock), middleware, storage
│   └── web/                 # React 19 + Vite 8 + Tailwind CSS v4 + shadcn/ui
│       └── src/
│           ├── features/    # Feature pages, hooks, and components per tool group
│           ├── layouts/     # Shell, header, footer, command palette, error boundary
│           └── lib/         # HTTP client, motion, QR/Code128/ZIP browser utilities
├── packages/
│   └── shared/              # Tool definitions, Zod schemas, error codes, shared limits
├── docs/                    # Architecture, agent rules, and precision checklist
├── docker-compose.yml       # Local API container definition
└── render.yaml              # Render Blueprint (docify-api + docify-web)
```

## Tech Stack

- **Frontend:** React 19, Vite 8, TypeScript 6, Tailwind CSS v4, `@base-ui/react` / shadcn, TanStack Query, React Router 8, GSAP, Lenis, `heic2any`, `qrcode`
- **Backend:** Express 5, TypeScript 6, Multer, `file-type`, `sharp`, `pdfkit`, `archiver`, `yauzl`, `pino`, `helmet`, `cors`, `express-rate-limit`
- **Document Engines:** `qpdf`, Poppler (`pdftoppm`, `pdftotext`, `pdfimages`), Ghostscript (`gs`), Adobe PDF Services Node SDK
- **Tooling:** npm workspaces, Vitest 5, ESLint (with boundary & `jsx-a11y` rules), Prettier, Husky + lint-staged + commitlint

## Prerequisites

- **Node.js 26** (`>=26 <27`, see `.nvmrc`)
- **Docker Desktop** (recommended for running the API with `qpdf`, `poppler-utils`, and `ghostscript`)
- **Adobe PDF Services credentials** (optional — only required for Adobe-backed tools when `ENGINE_MODE=live`)

## Local Development

### 1. Install dependencies

```sh
npm ci
```

### 2. Configure environment variables

Create local `.env` files (never commit them):

**`apps/api/.env`**

```env
PORT=3000
NODE_ENV=development
WEB_ORIGIN=http://localhost:5173
ENGINE_MODE=live
PDF_SERVICES_CLIENT_ID=your_client_id
PDF_SERVICES_CLIENT_SECRET=your_client_secret
```

> Use `ENGINE_MODE=mock` when you want to develop the UI or run tests without real binaries or Adobe credentials. When running `apps/api` directly via `npm run dev` (outside Docker), export the env vars in your shell or pass `--env-file`, since `docker-compose.yml` is what automatically loads `apps/api/.env`.

**`apps/web/.env`** _(optional; defaults to `http://localhost:3000/api/v1`)_

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

### 3. Run the app

**Recommended (API in Docker + Web on Vite):**

```sh
# Terminal 1 — API with qpdf, poppler-utils, ghostscript
docker compose up -d --build

# Terminal 2 — Web dev server (http://localhost:5173)
npm run dev -w @repo/web
```

**Or mock mode (both workspaces via Node):**

```sh
npm run dev
```

### Rebuilding after API changes

Because the API runs from the built Docker image, rebuild whenever you modify `apps/api` or `packages/shared`:

```sh
docker compose up -d --build
```

Check API logs with:

```sh
docker logs -f docify-api-1
```

## Environment Variables

### API (`apps/api`)

| Variable                     | Required  | Default                 | Description                                                 |
| ---------------------------- | --------- | ----------------------- | ----------------------------------------------------------- |
| `PORT`                       | No        | `3000`                  | HTTP server port                                            |
| `NODE_ENV`                   | No        | `development`           | `development`, `test`, or `production`                      |
| `WEB_ORIGIN`                 | No        | `http://localhost:5173` | Allowed CORS origin                                         |
| `ENGINE_MODE`                | No        | `mock`                  | `mock` (fake outputs) or `live` (real binaries + Adobe SDK) |
| `PDF_SERVICES_CLIENT_ID`     | If `live` | —                       | Adobe PDF Services client ID                                |
| `PDF_SERVICES_CLIENT_SECRET` | If `live` | —                       | Adobe PDF Services client secret                            |

### Web (`apps/web`)

| Variable            | Required | Default                        | Description               |
| ------------------- | -------- | ------------------------------ | ------------------------- |
| `VITE_API_BASE_URL` | No       | `http://localhost:3000/api/v1` | Base URL for API requests |

## API Overview

All routes are mounted under `/api/v1`. File uploads use `multipart/form-data` with field name `files` and an optional JSON string field `options`.

| Prefix          | Endpoints                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/health`       | `GET /api/v1/health`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `/merge-pdf`    | `POST /api/v1/merge-pdf`                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `/split-pdf`    | `POST /api/v1/split-pdf`                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `/compress-pdf` | `POST /api/v1/compress-pdf`                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `/to-pdf`       | `jpg-to-pdf`, `word-to-pdf`, `powerpoint-to-pdf`, `excel-to-pdf`, `html-to-pdf`                                                                                                                                                                                                                                                                                                                                                                                    |
| `/from-pdf`     | `pdf-to-jpg`, `pdf-to-word`, `pdf-to-powerpoint`, `pdf-to-excel`, `pdf-to-pdfa`                                                                                                                                                                                                                                                                                                                                                                                    |
| `/tools`        | `pdf-to-text`, `extract-images`, `image-converter`, `grayscale-pdf`, `repair-pdf`, `linearize-pdf`, `protect-pdf`, `unlock-pdf`, `rotate-pdf`, `organize-pages`, `pdf-to-rtf`, `more-to-pdf`, `ocr-pdf`, `autotag-pdf`, `watermark-pdf`, `markdown-to-pdf`, `strip-metadata`, `pdf-to-long-image`, `svg-to-image`, `sign-pdf`, `crop-pdf`, `nup-pdf`, `resize-pdf`, `flatten-pdf`, `inspect-pdf`, `redact-pdf`, `compare-pdf`, `edit-metadata`, `pdf-page-preview` |

### Default Limits

Defined in `packages/shared/src/constants/limits.ts`:

- Max single file size: **25 MB**
- Max total request size: **50 MB**
- Max files per request: **20**
- Max pages (`pdf-to-jpg`): **50**
- Max output pages (split / merge): **200**
- Max Adobe input pages: **100**
- Max unpacked HTML ZIP size: **50 MB**
- Job timeout: **120 seconds**
- Rate limit: **30 requests / 15 minutes** per IP
- Concurrency limit: **1 active / 3 waiting** (queued aborted requests are automatically evicted)

## Scripts

Run from the repository root:

| Command                 | Description                                          |
| ----------------------- | ---------------------------------------------------- |
| `npm run dev`           | Run web and API workspaces together                  |
| `npm run build`         | Build all workspaces                                 |
| `npm run lint`          | Run ESLint (including layer boundaries & `jsx-a11y`) |
| `npm run lint:fix`      | Auto-fix lint issues                                 |
| `npm run format`        | Format repository with Prettier                      |
| `npm run format:check`  | Verify Prettier formatting                           |
| `npm run typecheck`     | Type-check `shared`, `api`, and `web` in strict mode |
| `npm run test`          | Run Vitest unit and integration tests                |
| `npm run test:coverage` | Run tests with coverage report                       |
| `npm run check`         | Run `format:check`, `lint`, `typecheck`, and `test`  |

## Deployment (Render)

`render.yaml` defines two services on Render's free tier:

- **`docify-api`** — Docker runtime built from `./apps/api/Dockerfile` (context `.`), health check at `/api/v1/health`, `ENGINE_MODE=live`.
- **`docify-web`** — Static site built with `npm ci && npm run build -w apps/web`, published from `apps/web/dist` with SPA fallback rewrite (`/* → /index.html`).

After connecting the repo in Render:

1. Set on `docify-api`:
   - `WEB_ORIGIN` (your `docify-web` URL, no trailing slash)
   - `PDF_SERVICES_CLIENT_ID`
   - `PDF_SERVICES_CLIENT_SECRET`
2. Set on `docify-web`:
   - `VITE_API_BASE_URL` (e.g. `https://<your-api-service>.onrender.com/api/v1`)
3. Push changes to your deployed branch (Render builds the Dockerfile directly from Git; you do not push local Docker images).

## Security & Privacy

- **Magic-byte validation** on every upload using `file-type` (plus UTF-8 checks for text/HTML).
- **Isolated ephemeral workspaces** with random directories and filenames; user filenames never touch filesystem paths or shell commands.
- **Safe binary execution** via `execFile` with `shell: false`, strict timeouts, and output buffer caps.
- **Safe ZIP inspection** via `yauzl` without extracting (requires root `index.html`, blocks path traversal, enforces 50 MB unpacked limit).
- **Hardened HTTP layer** with `helmet`, CORS locked to `WEB_ORIGIN`, per-IP rate limiting, and concurrency limiting with abort cleanup.
- **Clean logging** — no filenames, file contents, or secrets are logged.
- **API-only credentials** — Adobe PDF Services keys are never exposed to the browser bundle.

## Further Reading

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system architecture and design decisions
- [docs/PRECISION_CHECKLIST.md](docs/PRECISION_CHECKLIST.md) — manual conversion quality checks
- [docs/AGENTS.md](docs/AGENTS.md) — repository conventions and guidelines
