import { lazy, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { createBrowserRouter, type RouteObject } from 'react-router';

import { getToolRoute, ROUTES } from '@/constants/routes';
import { RootLayout } from '@/layouts/RootLayout';
import { RouteErrorFallback } from '@/layouts/RouteErrorFallback';
import { RouteSkeleton } from './routes.config';

const HomePage = lazy(() => import('@/features/tool-catalog/pages/HomePage'));
const PrivacyPage = lazy(() => import('@/features/tool-catalog/pages/PrivacyPage'));
const NotFoundPage = lazy(() => import('@/features/tool-catalog/pages/NotFoundPage'));
const MergePdfPage = lazy(() => import('@/features/merge-pdf/pages/MergePdfPage'));
const SplitPdfPage = lazy(() => import('@/features/split-pdf/pages/SplitPdfPage'));
const JpgToPdfPage = lazy(() => import('@/features/to-pdf/pages/JpgToPdfPage'));
const WordToPdfPage = lazy(() => import('@/features/to-pdf/pages/WordToPdfPage'));
const PowerpointToPdfPage = lazy(() => import('@/features/to-pdf/pages/PowerpointToPdfPage'));
const ExcelToPdfPage = lazy(() => import('@/features/to-pdf/pages/ExcelToPdfPage'));
const HtmlToPdfPage = lazy(() => import('@/features/to-pdf/pages/HtmlToPdfPage'));
const PdfToJpgPage = lazy(() => import('@/features/from-pdf/pages/PdfToJpgPage'));
const PdfToWordPage = lazy(() => import('@/features/from-pdf/pages/PdfToWordPage'));
const PdfToPowerpointPage = lazy(() => import('@/features/from-pdf/pages/PdfToPowerpointPage'));
const PdfToExcelPage = lazy(() => import('@/features/from-pdf/pages/PdfToExcelPage'));
const PdfToPdfaPage = lazy(() => import('@/features/from-pdf/pages/PdfToPdfaPage'));
const CompressPdfPage = lazy(() => import('@/features/compress-pdf/pages/CompressPdfPage'));
const PdfToTextPage = lazy(() => import('@/features/extra-tools/pages/PdfToTextPage'));
const ExtractImagesPage = lazy(() => import('@/features/extra-tools/pages/ExtractImagesPage'));
const ImageConverterPage = lazy(() => import('@/features/extra-tools/pages/ImageConverterPage'));
const GrayscalePdfPage = lazy(() => import('@/features/extra-tools/pages/GrayscalePdfPage'));
const RepairPdfPage = lazy(() => import('@/features/extra-tools/pages/RepairPdfPage'));
const LinearizePdfPage = lazy(() => import('@/features/extra-tools/pages/LinearizePdfPage'));
const ProtectPdfPage = lazy(() => import('@/features/extra-tools/pages/ProtectPdfPage'));
const UnlockPdfPage = lazy(() => import('@/features/extra-tools/pages/UnlockPdfPage'));
const RotatePdfPage = lazy(() => import('@/features/extra-tools/pages/RotatePdfPage'));
const OrganizePagesPage = lazy(() => import('@/features/extra-tools/pages/OrganizePagesPage'));
const PdfToRtfPage = lazy(() => import('@/features/extra-tools/pages/PdfToRtfPage'));
const MoreToPdfPage = lazy(() => import('@/features/extra-tools/pages/MoreToPdfPage'));
const OcrPdfPage = lazy(() => import('@/features/extra-tools/pages/OcrPdfPage'));
const AutotagPdfPage = lazy(() => import('@/features/extra-tools/pages/AutotagPdfPage'));
const WatermarkPdfPage = lazy(() => import('@/features/extra-tools/pages/WatermarkPdfPage'));
const MarkdownToPdfPage = lazy(() => import('@/features/extra-tools/pages/MarkdownToPdfPage'));
const StripMetadataPage = lazy(() => import('@/features/extra-tools/pages/StripMetadataPage'));
const PdfToLongImagePage = lazy(() => import('@/features/extra-tools/pages/PdfToLongImagePage'));
const SvgToImagePage = lazy(() => import('@/features/extra-tools/pages/SvgToImagePage'));
const SignPdfPage = lazy(() => import('@/features/extra-tools/pages/SignPdfPage'));
const CropPdfPage = lazy(() => import('@/features/extra-tools/pages/CropPdfPage'));
const NupPdfPage = lazy(() => import('@/features/extra-tools/pages/NupPdfPage'));
const ResizePdfPage = lazy(() => import('@/features/extra-tools/pages/ResizePdfPage'));
const FlattenPdfPage = lazy(() => import('@/features/extra-tools/pages/FlattenPdfPage'));
const InspectPdfPage = lazy(() => import('@/features/extra-tools/pages/InspectPdfPage'));
const RedactPdfPage = lazy(() => import('@/features/extra-tools/pages/RedactPdfPage'));
const ComparePdfPage = lazy(() => import('@/features/extra-tools/pages/ComparePdfPage'));
const ImageEditorPage = lazy(() => import('@/features/extra-tools/pages/ImageEditorPage'));
const QrGeneratorPage = lazy(() => import('@/features/extra-tools/pages/QrGeneratorPage'));
const HeicToImagePage = lazy(() => import('@/features/extra-tools/pages/HeicToImagePage'));

function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<RouteSkeleton />}>{element}</Suspense>;
}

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
      { index: true, element: withSuspense(<HomePage />) },
      { path: ROUTES.privacy.slice(1), element: withSuspense(<PrivacyPage />) },
      { path: getToolRoute('merge-pdf').slice(1), element: withSuspense(<MergePdfPage />) },
      { path: getToolRoute('split-pdf').slice(1), element: withSuspense(<SplitPdfPage />) },
      { path: getToolRoute('jpg-to-pdf').slice(1), element: withSuspense(<JpgToPdfPage />) },
      { path: getToolRoute('word-to-pdf').slice(1), element: withSuspense(<WordToPdfPage />) },
      {
        path: getToolRoute('powerpoint-to-pdf').slice(1),
        element: withSuspense(<PowerpointToPdfPage />),
      },
      { path: getToolRoute('excel-to-pdf').slice(1), element: withSuspense(<ExcelToPdfPage />) },
      { path: getToolRoute('html-to-pdf').slice(1), element: withSuspense(<HtmlToPdfPage />) },
      { path: getToolRoute('pdf-to-jpg').slice(1), element: withSuspense(<PdfToJpgPage />) },
      { path: getToolRoute('pdf-to-word').slice(1), element: withSuspense(<PdfToWordPage />) },
      {
        path: getToolRoute('pdf-to-powerpoint').slice(1),
        element: withSuspense(<PdfToPowerpointPage />),
      },
      { path: getToolRoute('pdf-to-excel').slice(1), element: withSuspense(<PdfToExcelPage />) },
      { path: getToolRoute('pdf-to-pdfa').slice(1), element: withSuspense(<PdfToPdfaPage />) },
      { path: getToolRoute('pdf-to-text').slice(1), element: withSuspense(<PdfToTextPage />) },
      {
        path: getToolRoute('extract-images').slice(1),
        element: withSuspense(<ExtractImagesPage />),
      },
      { path: getToolRoute('compress-pdf').slice(1), element: withSuspense(<CompressPdfPage />) },
      {
        path: getToolRoute('image-converter').slice(1),
        element: withSuspense(<ImageConverterPage />),
      },
      {
        path: getToolRoute('grayscale-pdf').slice(1),
        element: withSuspense(<GrayscalePdfPage />),
      },
      { path: getToolRoute('repair-pdf').slice(1), element: withSuspense(<RepairPdfPage />) },
      {
        path: getToolRoute('linearize-pdf').slice(1),
        element: withSuspense(<LinearizePdfPage />),
      },
      { path: getToolRoute('protect-pdf').slice(1), element: withSuspense(<ProtectPdfPage />) },
      { path: getToolRoute('unlock-pdf').slice(1), element: withSuspense(<UnlockPdfPage />) },
      { path: getToolRoute('rotate-pdf').slice(1), element: withSuspense(<RotatePdfPage />) },
      {
        path: getToolRoute('organize-pages').slice(1),
        element: withSuspense(<OrganizePagesPage />),
      },
      { path: getToolRoute('pdf-to-rtf').slice(1), element: withSuspense(<PdfToRtfPage />) },
      { path: getToolRoute('more-to-pdf').slice(1), element: withSuspense(<MoreToPdfPage />) },
      { path: getToolRoute('ocr-pdf').slice(1), element: withSuspense(<OcrPdfPage />) },
      { path: getToolRoute('autotag-pdf').slice(1), element: withSuspense(<AutotagPdfPage />) },
      {
        path: getToolRoute('watermark-pdf').slice(1),
        element: withSuspense(<WatermarkPdfPage />),
      },
      {
        path: getToolRoute('markdown-to-pdf').slice(1),
        element: withSuspense(<MarkdownToPdfPage />),
      },
      {
        path: getToolRoute('strip-metadata').slice(1),
        element: withSuspense(<StripMetadataPage />),
      },
      {
        path: getToolRoute('pdf-to-long-image').slice(1),
        element: withSuspense(<PdfToLongImagePage />),
      },
      {
        path: getToolRoute('svg-to-image').slice(1),
        element: withSuspense(<SvgToImagePage />),
      },
      { path: getToolRoute('sign-pdf').slice(1), element: withSuspense(<SignPdfPage />) },
      { path: getToolRoute('crop-pdf').slice(1), element: withSuspense(<CropPdfPage />) },
      { path: getToolRoute('nup-pdf').slice(1), element: withSuspense(<NupPdfPage />) },
      { path: getToolRoute('resize-pdf').slice(1), element: withSuspense(<ResizePdfPage />) },
      { path: getToolRoute('flatten-pdf').slice(1), element: withSuspense(<FlattenPdfPage />) },
      { path: getToolRoute('inspect-pdf').slice(1), element: withSuspense(<InspectPdfPage />) },
      { path: getToolRoute('redact-pdf').slice(1), element: withSuspense(<RedactPdfPage />) },
      { path: getToolRoute('compare-pdf').slice(1), element: withSuspense(<ComparePdfPage />) },
      { path: getToolRoute('image-editor').slice(1), element: withSuspense(<ImageEditorPage />) },
      { path: getToolRoute('qr-generator').slice(1), element: withSuspense(<QrGeneratorPage />) },
      { path: getToolRoute('heic-to-image').slice(1), element: withSuspense(<HeicToImagePage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
];

export const router = createBrowserRouter(routeObjects);
