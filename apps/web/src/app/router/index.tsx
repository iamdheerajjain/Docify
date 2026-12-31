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
      { path: getToolRoute('compress-pdf').slice(1), element: withSuspense(<CompressPdfPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
];

export const router = createBrowserRouter(routeObjects);
