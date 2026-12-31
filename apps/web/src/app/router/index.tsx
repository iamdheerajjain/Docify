import { ErrorBoundary } from 'react-error-boundary';
import { createBrowserRouter, type RouteObject } from 'react-router';

import { getToolRoute, ROUTES } from '@/constants/routes';
import CompressPdfPage from '@/features/compress-pdf/pages/CompressPdfPage';
import AutotagPdfPage from '@/features/extra-tools/pages/AutotagPdfPage';
import ComparePdfPage from '@/features/extra-tools/pages/ComparePdfPage';
import CropPdfPage from '@/features/extra-tools/pages/CropPdfPage';
import ExtractImagesPage from '@/features/extra-tools/pages/ExtractImagesPage';
import FlattenPdfPage from '@/features/extra-tools/pages/FlattenPdfPage';
import GrayscalePdfPage from '@/features/extra-tools/pages/GrayscalePdfPage';
import HeicToImagePage from '@/features/extra-tools/pages/HeicToImagePage';
import ImageConverterPage from '@/features/extra-tools/pages/ImageConverterPage';
import ImageEditorPage from '@/features/extra-tools/pages/ImageEditorPage';
import InspectPdfPage from '@/features/extra-tools/pages/InspectPdfPage';
import LinearizePdfPage from '@/features/extra-tools/pages/LinearizePdfPage';
import MarkdownToPdfPage from '@/features/extra-tools/pages/MarkdownToPdfPage';
import MoreToPdfPage from '@/features/extra-tools/pages/MoreToPdfPage';
import NupPdfPage from '@/features/extra-tools/pages/NupPdfPage';
import OcrPdfPage from '@/features/extra-tools/pages/OcrPdfPage';
import OrganizePagesPage from '@/features/extra-tools/pages/OrganizePagesPage';
import PdfToLongImagePage from '@/features/extra-tools/pages/PdfToLongImagePage';
import PdfToRtfPage from '@/features/extra-tools/pages/PdfToRtfPage';
import PdfToTextPage from '@/features/extra-tools/pages/PdfToTextPage';
import ProtectPdfPage from '@/features/extra-tools/pages/ProtectPdfPage';
import QrGeneratorPage from '@/features/extra-tools/pages/QrGeneratorPage';
import RedactPdfPage from '@/features/extra-tools/pages/RedactPdfPage';
import RepairPdfPage from '@/features/extra-tools/pages/RepairPdfPage';
import ResizePdfPage from '@/features/extra-tools/pages/ResizePdfPage';
import RotatePdfPage from '@/features/extra-tools/pages/RotatePdfPage';
import SignPdfPage from '@/features/extra-tools/pages/SignPdfPage';
import StripMetadataPage from '@/features/extra-tools/pages/StripMetadataPage';
import SvgToImagePage from '@/features/extra-tools/pages/SvgToImagePage';
import UnlockPdfPage from '@/features/extra-tools/pages/UnlockPdfPage';
import WatermarkPdfPage from '@/features/extra-tools/pages/WatermarkPdfPage';
import PdfToExcelPage from '@/features/from-pdf/pages/PdfToExcelPage';
import PdfToJpgPage from '@/features/from-pdf/pages/PdfToJpgPage';
import PdfToPdfaPage from '@/features/from-pdf/pages/PdfToPdfaPage';
import PdfToPowerpointPage from '@/features/from-pdf/pages/PdfToPowerpointPage';
import PdfToWordPage from '@/features/from-pdf/pages/PdfToWordPage';
import MergePdfPage from '@/features/merge-pdf/pages/MergePdfPage';
import SplitPdfPage from '@/features/split-pdf/pages/SplitPdfPage';
import ExcelToPdfPage from '@/features/to-pdf/pages/ExcelToPdfPage';
import HtmlToPdfPage from '@/features/to-pdf/pages/HtmlToPdfPage';
import JpgToPdfPage from '@/features/to-pdf/pages/JpgToPdfPage';
import PowerpointToPdfPage from '@/features/to-pdf/pages/PowerpointToPdfPage';
import WordToPdfPage from '@/features/to-pdf/pages/WordToPdfPage';
import HomePage from '@/features/tool-catalog/pages/HomePage';
import NotFoundPage from '@/features/tool-catalog/pages/NotFoundPage';
import PrivacyPage from '@/features/tool-catalog/pages/PrivacyPage';
import { RootLayout } from '@/layouts/RootLayout';
import { RouteErrorFallback } from '@/layouts/RouteErrorFallback';

export const routeObjects: RouteObject[] = [
  {
    path: ROUTES.home,
    element: (
      <ErrorBoundary
        FallbackComponent={({ resetErrorBoundary }) => (
          <RouteErrorFallback resetErrorBoundary={resetErrorBoundary} />
        )}
      >
        <RootLayout />
      </ErrorBoundary>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: ROUTES.privacy.slice(1), element: <PrivacyPage /> },
      { path: getToolRoute('merge-pdf').slice(1), element: <MergePdfPage /> },
      { path: getToolRoute('split-pdf').slice(1), element: <SplitPdfPage /> },
      { path: getToolRoute('jpg-to-pdf').slice(1), element: <JpgToPdfPage /> },
      { path: getToolRoute('word-to-pdf').slice(1), element: <WordToPdfPage /> },
      { path: getToolRoute('powerpoint-to-pdf').slice(1), element: <PowerpointToPdfPage /> },
      { path: getToolRoute('excel-to-pdf').slice(1), element: <ExcelToPdfPage /> },
      { path: getToolRoute('html-to-pdf').slice(1), element: <HtmlToPdfPage /> },
      { path: getToolRoute('pdf-to-jpg').slice(1), element: <PdfToJpgPage /> },
      { path: getToolRoute('pdf-to-word').slice(1), element: <PdfToWordPage /> },
      { path: getToolRoute('pdf-to-powerpoint').slice(1), element: <PdfToPowerpointPage /> },
      { path: getToolRoute('pdf-to-excel').slice(1), element: <PdfToExcelPage /> },
      { path: getToolRoute('pdf-to-pdfa').slice(1), element: <PdfToPdfaPage /> },
      { path: getToolRoute('pdf-to-text').slice(1), element: <PdfToTextPage /> },
      { path: getToolRoute('extract-images').slice(1), element: <ExtractImagesPage /> },
      { path: getToolRoute('compress-pdf').slice(1), element: <CompressPdfPage /> },
      { path: getToolRoute('image-converter').slice(1), element: <ImageConverterPage /> },
      { path: getToolRoute('grayscale-pdf').slice(1), element: <GrayscalePdfPage /> },
      { path: getToolRoute('repair-pdf').slice(1), element: <RepairPdfPage /> },
      { path: getToolRoute('linearize-pdf').slice(1), element: <LinearizePdfPage /> },
      { path: getToolRoute('protect-pdf').slice(1), element: <ProtectPdfPage /> },
      { path: getToolRoute('unlock-pdf').slice(1), element: <UnlockPdfPage /> },
      { path: getToolRoute('rotate-pdf').slice(1), element: <RotatePdfPage /> },
      { path: getToolRoute('organize-pages').slice(1), element: <OrganizePagesPage /> },
      { path: getToolRoute('pdf-to-rtf').slice(1), element: <PdfToRtfPage /> },
      { path: getToolRoute('more-to-pdf').slice(1), element: <MoreToPdfPage /> },
      { path: getToolRoute('ocr-pdf').slice(1), element: <OcrPdfPage /> },
      { path: getToolRoute('autotag-pdf').slice(1), element: <AutotagPdfPage /> },
      { path: getToolRoute('watermark-pdf').slice(1), element: <WatermarkPdfPage /> },
      { path: getToolRoute('markdown-to-pdf').slice(1), element: <MarkdownToPdfPage /> },
      { path: getToolRoute('strip-metadata').slice(1), element: <StripMetadataPage /> },
      { path: getToolRoute('pdf-to-long-image').slice(1), element: <PdfToLongImagePage /> },
      { path: getToolRoute('svg-to-image').slice(1), element: <SvgToImagePage /> },
      { path: getToolRoute('sign-pdf').slice(1), element: <SignPdfPage /> },
      { path: getToolRoute('crop-pdf').slice(1), element: <CropPdfPage /> },
      { path: getToolRoute('nup-pdf').slice(1), element: <NupPdfPage /> },
      { path: getToolRoute('resize-pdf').slice(1), element: <ResizePdfPage /> },
      { path: getToolRoute('flatten-pdf').slice(1), element: <FlattenPdfPage /> },
      { path: getToolRoute('inspect-pdf').slice(1), element: <InspectPdfPage /> },
      { path: getToolRoute('redact-pdf').slice(1), element: <RedactPdfPage /> },
      { path: getToolRoute('compare-pdf').slice(1), element: <ComparePdfPage /> },
      { path: getToolRoute('image-editor').slice(1), element: <ImageEditorPage /> },
      { path: getToolRoute('qr-generator').slice(1), element: <QrGeneratorPage /> },
      { path: getToolRoute('heic-to-image').slice(1), element: <HeicToImagePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routeObjects);
