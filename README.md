# Docify

A quiet, privacy-first web app for converting and organizing documents. No accounts, no database, no history, and no ads. Uploaded and generated files are deleted as soon as the response finishes.

## Tools

| Tool              | Slug                | Accepts              | Files | Output         | Engine             |
| ----------------- | ------------------- | -------------------- | ----- | -------------- | ------------------ |
| JPG to PDF        | `jpg-to-pdf`        | jpg, jpeg, png, webp | 1-20  | pdf            | sharp + pdfkit     |
| Word to PDF       | `word-to-pdf`       | doc, docx            | 1     | pdf            | Adobe Create PDF   |
| PowerPoint to PDF | `powerpoint-to-pdf` | ppt, pptx            | 1     | pdf            | Adobe Create PDF   |
| Excel to PDF      | `excel-to-pdf`      | xls, xlsx            | 1     | pdf            | Adobe Create PDF   |
| HTML to PDF       | `html-to-pdf`       | html, zip            | 1     | pdf            | Adobe HTML to PDF  |
| PDF to JPG        | `pdf-to-jpg`        | pdf                  | 1     | jpg / zip      | Poppler `pdftoppm` |
| PDF to Word       | `pdf-to-word`       | pdf                  | 1     | docx           | Adobe Export PDF   |
| PDF to PowerPoint | `pdf-to-powerpoint` | pdf                  | 1     | pptx           | Adobe Export PDF   |
| PDF to Excel      | `pdf-to-excel`      | pdf                  | 1     | xlsx           | Adobe Export PDF   |
| PDF to PDF/A      | `pdf-to-pdfa`       | pdf                  | 1     | pdf (PDF/A-2b) | Ghostscript        |
| Merge PDF         | `merge-pdf`         | pdf                  | 2-20  | pdf            | qpdf               |
| Split PDF         | `split-pdf`         | pdf                  | 1     | pdf / zip      | qpdf               |
| Compress PDF      | `compress-pdf`      | pdf                  | 1     | pdf            | Adobe Compress PDF |

## Prerequisites

- Node.js 26 (`>=26 <27`, see `.nvmrc`)
- Docker (recommended for running the API with `qpdf`, `poppler-utils`, and `ghostscript`)

## Local development

1. Copy environment templates (never commit `.env` files):
   - `apps/api/.env.example` -> `apps/api/.env`
   - `apps/web/.env.example` -> `apps/web/.env`
2. Keep `ENGINE_MODE=mock` in `apps/api/.env` for normal development and testing.
3. Install and run:
   ```sh
   npm ci
   npm run dev
   ```
   Or run the API inside Docker (reads `apps/api/.env`):
   ```sh
   docker compose up --build api
   ```

When testing real conversions, set `ENGINE_MODE=live` in `apps/api/.env` and provide `PDF_SERVICES_CLIENT_ID` and `PDF_SERVICES_CLIENT_SECRET` locally. Never paste credentials into code, commits, or logs.

## Scripts

- `npm run dev` - Run web and API workspaces together
- `npm run build` - Build all workspaces
- `npm run lint` - Run ESLint including layer boundary and `jsx-a11y` rules
- `npm run format:check` - Check Prettier formatting
- `npm run typecheck` - Type-check all workspaces in strict mode
- `npm run test` - Run Vitest unit and integration tests
- `npm run check` - Run `format:check`, `lint`, `typecheck`, and `test`

## Deployment (Render)

`render.yaml` defines two free services:

- `converter-api` (Docker, health check `/api/v1/health`, `ENGINE_MODE=live`)
- `converter-web` (static site built from `apps/web/dist` with SPA rewrite)

Set `WEB_ORIGIN`, `PDF_SERVICES_CLIENT_ID`, `PDF_SERVICES_CLIENT_SECRET`, and `VITE_API_BASE_URL` in the Render dashboard.

## Security and privacy

- Magic-byte signature checks on every upload (`file-type`, plus UTF-8 validation for HTML).
- Random workspace directories and filenames; user filenames never touch filesystem paths or shell commands.
- Binaries invoked via `execFile` with `shell: false`, timeouts, and output buffer limits.
- Zip inspection with `yauzl` without extracting (root `index.html` required, traversal blocked, max 50 MB unpacked).
- CORS restricted to `WEB_ORIGIN`, `helmet` enabled, per-IP rate limiting, concurrency limit (`1` active / `3` waiting).
- No filenames, file contents, or secrets logged.
- Adobe credentials are API-only and never bundled into the web app.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/PRECISION_CHECKLIST.md](docs/PRECISION_CHECKLIST.md) for architecture details and manual conversion quality checks.
