function sanitizeAsciiFallback(fileName: string): string {
  const ascii = fileName
    .replace(/[\r\n"]/g, '')
    .replace(/[^\x20-\x7E]/g, '_')
    .trim();
  return ascii.length > 0 ? ascii : 'download';
}

function encodeRfc5987(value: string): string {
  return encodeURIComponent(value).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function buildContentDisposition(fileName: string): string {
  const fallback = sanitizeAsciiFallback(fileName);
  const encoded = encodeRfc5987(fileName.replace(/[\r\n]/g, ''));
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
