import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
// Fonts are served from the site itself (no Google Fonts request); the build preloads the latin files.
import '@fontsource/lobster/latin-400.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource-variable/jetbrains-mono/wght-italic.css';
// The shared stylesheet comes before the app, so each section's own stylesheet (imported by its component) can override it.
import './site/styles/base.css';
import App from './App.jsx';

// The <head> script in index.html has already set html.js-motion; this tells its failsafe we're running.
window.__appStarted = true;

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
// The production build ships the page pre-rendered (tools/prerender.mjs): take it over in place.
// `npm run dev` serves an empty #root: render from scratch.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
