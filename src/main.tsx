import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {otherSiteUrl} from './site';

// After an update goes live, a page that was already open may ask for a file
// that no longer exists. Reload once to pick up the new version.
window.addEventListener('vite:preloadError', () => {
  try {
    const last = Number(sessionStorage.getItem('odt_reloaded_at') || 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem('odt_reloaded_at', String(Date.now()));
  } catch {
    return;
  }
  window.location.reload();
});

const elsewhere = otherSiteUrl(window.location.pathname, window.location.search);
if (elsewhere) {
  window.location.replace(elsewhere);
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
