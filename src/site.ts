// Which website this build is. Set at build time by vite.config.ts, so the
// other site's page is left out of the download. See sites/README.md.
declare const __ODT_SITE__: 'both' | 'classes' | 'socials';
declare const __CLASSES_URL__: string;
declare const __SOCIALS_URL__: string;

export const SITE = __ODT_SITE__;
export const IS_SPLIT = SITE !== 'both';
export const CLASSES_URL = __CLASSES_URL__;
export const SOCIALS_URL = __SOCIALS_URL__;

const SOCIAL_PATHS = ['/socials', '/social', '/invasion', '/locura', '/labnight'];
const SOCIAL_EVENT_KEYS = ['invasion', 'locura', 'labnight'];
// Pages that live only on the classes site: staff tools, the open house
// RSVP, and everything linked from emails (tickets, password resets).
const CLASSES_PATHS = ['/classes', '/class', '/openhouse', '/open-house', '/checkin', '/members', '/rsvps', '/rsvp'];
const CLASSES_PARAMS = ['ticket', 'reset', 'admin'];

// Old links, flyers and QR codes keep working after the split: an address
// that belongs to the other site returns its full URL there, otherwise null.
export function otherSiteUrl(pathname: string, search: string): string | null {
  const path = pathname.replace(/\/+$/, '').toLowerCase();
  const params = new URLSearchParams(search);
  const has = (names: string[]) => names.some((n) => params.has(n));

  if (SITE === 'classes') {
    if (has(CLASSES_PARAMS)) return null; // emailed links always open here
    const event = (params.get('event') || '').toLowerCase();
    if (SOCIAL_PATHS.includes(path) || SOCIAL_EVENT_KEYS.includes(event)) {
      return SOCIALS_URL + (path === '/socials' || path === '/social' ? '/' : path || '/') + search;
    }
  }
  if (SITE === 'socials' && (CLASSES_PATHS.includes(path) || has(CLASSES_PARAMS))) {
    return CLASSES_URL + (path || '/') + search;
  }
  return null;
}

// Link to the other site's front page, keeping a referral code if there is one.
export function siteUrl(site: 'classes' | 'socials'): string {
  const base = (site === 'classes' ? CLASSES_URL : SOCIALS_URL) + '/';
  let ref: string | null = null;
  try {
    ref = localStorage.getItem('ai_urbano_pending_referral_code');
  } catch {
    /* storage blocked */
  }
  return ref ? `${base}?ref=${encodeURIComponent(ref)}` : base;
}
