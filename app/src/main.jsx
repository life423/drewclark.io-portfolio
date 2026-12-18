import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import Root from './Root';
import logger from './utils/logger';

// Create a module-specific logger
const log = logger.getLogger('Main');

// The site no longer uses a service worker. Anyone who still has the old one gets it
// removed here (and public/serviceWorker.js is now a kill switch that unregisters itself).
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then(registrations => Promise.all(registrations.map(registration => registration.unregister())))
    .then(() => (window.caches ? window.caches.keys() : []))
    .then(keys => Promise.all(keys.map(key => window.caches.delete(key))))
    .catch(error => log.error('Service worker cleanup failed:', error));
}

async function start() {
  const container = document.getElementById('root');
  const pathname = window.location.pathname;
  const initialYear = Number(container.dataset.year) || new Date().getFullYear();
  // Keep the generated HTML visible while the About module loads, then attach
  // React to those nodes instead of replacing them with a loading placeholder.
  const AboutPageComponent = pathname.replace(/\/+$/, '') === '/about'
    ? (await import('./pages/AboutPage')).default
    : undefined;
  const content = (
    <React.StrictMode>
      <Root pathname={pathname} AboutPageComponent={AboutPageComponent} initialYear={initialYear} />
    </React.StrictMode>
  );
  if (container.dataset.prerendered === 'about') {
    ReactDOM.hydrateRoot(container, content);
  } else {
    ReactDOM.createRoot(container).render(content);
  }
}

start().catch(error => log.error('App startup failed:', error));
