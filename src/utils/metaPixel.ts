// Meta Pixel for the AI Urbano ads. Loaded only by the pages that call
// initMetaPixel (currently /openhouse), so admin, ticket and password-reset
// URLs are never sent to Meta. No names or emails are passed to it.
const PIXEL_ID = '1816269039485718';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};

declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
}

export function initMetaPixel(): void {
  if (window.fbq) return;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.disablePushState = true;
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  fbq('set', 'autoConfig', false, PIXEL_ID); // no automatic button or form capture
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
}

export function trackLead(contentName: string): void {
  window.fbq?.('track', 'Lead', { content_name: contentName });
}
