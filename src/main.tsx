import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const isAnimPreview =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get('preview_anims') === '1';

const AnimPreviewDev = isAnimPreview
  ? lazy(() => import('./components/AnimPreviewDev').then((m) => ({ default: m.AnimPreviewDev })))
  : null;

createRoot(document.getElementById('root')!).render(
  AnimPreviewDev ? (
    <Suspense fallback={<div className="min-h-screen bg-[#0c0e14]" />}>
      <AnimPreviewDev />
    </Suspense>
  ) : (
    <App />
  )
);
