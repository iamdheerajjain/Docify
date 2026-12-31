# Precision checklist

Use this checklist to verify real conversion quality with your own non-confidential sample files. Do not commit user documents into the repository.

## Sample documents to test

- Multi-column report (layout flow, reading order, spacing)
- Document with tables and merged cells (column alignment, borders, cell merging)
- Document with headers and footers (placement, repeated text, styling)
- Document with page numbers (numbering accuracy and position)
- Indian language text, if used (glyph rendering, ligatures, font fallback)
- Scanned page (OCR text accuracy, searchability, layout retention)
- Wide Excel sheet (column fitting, page breaks, readability)
- Slides with custom fonts (font substitution, alignment, overflow)

## Results per tool

| Tool                | Engine             | Sample tested | Pass / Fail | Notes |
| ------------------- | ------------------ | ------------- | ----------- | ----- |
| `jpg-to-pdf`        | sharp + pdfkit     |               |             |       |
| `word-to-pdf`       | Adobe Create PDF   |               |             |       |
| `powerpoint-to-pdf` | Adobe Create PDF   |               |             |       |
| `excel-to-pdf`      | Adobe Create PDF   |               |             |       |
| `html-to-pdf`       | Adobe HTML to PDF  |               |             |       |
| `pdf-to-jpg`        | Poppler `pdftoppm` |               |             |       |
| `pdf-to-word`       | Adobe Export PDF   |               |             |       |
| `pdf-to-powerpoint` | Adobe Export PDF   |               |             |       |
| `pdf-to-excel`      | Adobe Export PDF   |               |             |       |
| `pdf-to-pdfa`       | Ghostscript        |               |             |       |
| `merge-pdf`         | qpdf               |               |             |       |
| `split-pdf`         | qpdf               |               |             |       |
| `compress-pdf`      | Adobe Compress PDF |               |             |       |
