export const CONVERSION_MESSAGES = {
  chooseFile: 'Choose file',
  chooseFiles: 'Choose files',
  dropHint: 'or drop it here',
  dropHintMultiple: 'or drop them here',
  converting: 'Converting your file',
  cancel: 'Cancel',
  download: 'Download',
  convertAnother: 'Convert another file',
  tryAgain: 'Try again',
  serverWaking: 'The server is waking up. This can take about a minute.',
  processedByServer: 'Processed on our server. Deleted after conversion.',
  processedByAdobe: 'Processed by Adobe PDF Services. Deleted after conversion.',
  processedByBrowser: 'Processed locally in your browser. Your files never leave your device.',
} as const;

export const SERVER_WAKE_DELAY_MS = 3000;
