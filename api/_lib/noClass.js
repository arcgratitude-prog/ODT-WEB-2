// No Wednesday class until this moment (end of Dec 23, 2026, Tampa time).
// Keep in sync with NO_CLASS in src/data/danceData.ts.
export const NO_CLASS_UNTIL = '2026-12-24T05:00:00Z';

export const isPausedDropIn = (passName, now = new Date()) =>
  /Class Drop-In$/.test(passName || '') && now < new Date(NO_CLASS_UNTIL);
