// The current 6-week class cycle: Wednesdays Jan 20 - Feb 24, 2027.
// Keep in sync with CYCLE in src/data/danceData.ts.
export const CYCLE_ENDS_AT = '2027-02-25T04:59:59Z'; // end of Feb 24, Tampa time

const DAY = 24 * 60 * 60 * 1000;

export const isCyclePass = (passName) => /6-Week Cycle/i.test(passName || '');

// When the membership that comes with a pass runs out. Cycle passes run to
// the last class of the cycle however early they were bought; the older
// 4-week tiers keep their 28 days from purchase.
export function membershipExpiry(passName, now = new Date()) {
  if (!isCyclePass(passName)) return new Date(now.getTime() + 28 * DAY);
  const end = new Date(CYCLE_ENDS_AT);
  // Payment that lands after the cycle closed (dates not updated yet).
  return end > now ? end : new Date(now.getTime() + 42 * DAY);
}
