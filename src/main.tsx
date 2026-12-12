import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './ErrorBoundary';
import './styles.css';
import { registerSW } from 'virtual:pwa-register';
import { preloadSpeech } from './lib/speech';
import { useStore } from './store';

registerSW({ immediate: true });
createRoot(document.getElementById('root')!).render(<React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>);

// Warm the sounds every activity uses so the first tap is instant.
preloadSpeech(['cheer-1', 'cheer-2', 'cheer-3', ...Array.from({ length: 10 }, (_, i) => String(i + 1))]);

// Development builds (or VITE_UNLOCK_ALL=1) start with every activity unlocked.
if (import.meta.env.DEV || import.meta.env.VITE_UNLOCK_ALL) useStore.getState().set({ plus: true });
