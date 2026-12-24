// Meta Pixel for the AI Urbano ads. Loaded only by the pages that call
// initMetaPixel (currently /openhouse), so admin, ticket and password-reset
// URLs are never sent to Meta. No names or emails are passed to it.
const PIXEL_IDS = [
  '1816269039485718', // AI Urbano ad account
  '4058781334417430', // Vanta 1 ad account, for the open house ad test
  '1742913530695617', // Open House RSVP, for the dance ads
];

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

  for (const id of PIXEL_IDS) {
    fbq('set', 'autoConfig', false, id); // no automatic button or form capture
    fbq('init', id);
  }
  fbq('track', 'PageView');
}

export function trackLead(contentName: string): void {
  window.fbq?.('track', 'Lead', { content_name: contentName });
}
