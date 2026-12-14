import React from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { App } from './App';
import { ErrorBoundary } from './ErrorBoundary';
import './styles.css';
import { registerSW } from 'virtual:pwa-register';
import { preloadSpeech } from './lib/speech';

// The native apps already ship every file, and a service worker would show the previous version once after an update.
// Older installs registered one, so remove it and its caches. The browser version keeps it for offline play.
if (Capacitor.isNativePlatform()) {
  navigator.serviceWorker?.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
  globalThis.caches?.keys().then(keys => keys.forEach(k => caches.delete(k)));
} else registerSW({ immediate: true });
createRoot(document.getElementById('root')!).render(<React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>);

// Warm the sounds every activity uses so the first tap is instant.
preloadSpeech(['cheer-1', 'cheer-2', 'cheer-3', ...Array.from({ length: 10 }, (_, i) => String(i + 1))]);
