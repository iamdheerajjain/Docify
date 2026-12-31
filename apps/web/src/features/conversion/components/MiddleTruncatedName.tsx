export interface MiddleTruncatedNameProps {
  readonly fileName: string;
}

export function MiddleTruncatedName({ fileName }: MiddleTruncatedNameProps) {
  const dotIndex = fileName.lastIndexOf('.');
  const hasExtension = dotIndex > 0 && dotIndex < fileName.length - 1;
  const stem = hasExtension ? fileName.slice(0, dotIndex) : fileName;
  const extension = hasExtension ? fileName.slice(dotIndex) : '';

  return (
    <span className="flex min-w-0 items-baseline" title={fileName}>
      <span className="truncate">{stem}</span>
      {extension ? <span className="shrink-0">{extension}</span> : null}
    </span>
  );
}
