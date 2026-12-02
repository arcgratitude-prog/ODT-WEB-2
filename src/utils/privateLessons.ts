// 10-minute private lessons during the free Wednesday practice hour
// (7:00-8:00 PM). Six slots per night, $10 each. A slot's identity is its
// label string (stored in bookings.classes_included server-side).
//
// KEEP IN SYNC with api/_lib/privateLessons.js (same dates / hours / label format).
// To extend past the last date: add more Wednesdays to LESSON_DATES in BOTH files.

export const PRIVATE_LESSON_PASS_NAME = 'Private Lesson (10 min)';

export const LESSON_DATES = ['2026-12-02', '2026-12-09', '2026-12-16', '2026-12-23'];

const START_MINUTES = 19 * 60;
export const SLOT_COUNT = 6;
const SLOT_LENGTH = 10;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function clock(totalMinutes: number): string {
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')}`;
}

export function slotLabel(dateStr: string, index: number): string {
  const [, mo, d] = dateStr.split('-').map(Number);
  const start = START_MINUTES + index * SLOT_LENGTH;
  return `Private Lesson · Wed, ${MONTHS[mo - 1]} ${d} · ${clock(start)}-${clock(start + SLOT_LENGTH)} PM`;
}

// "7:10 - 7:20"
export function slotTimeText(index: number): string {
  const start = START_MINUTES + index * SLOT_LENGTH;
  return `${clock(start)} - ${clock(start + SLOT_LENGTH)}`;
}

export function dateChipText(dateStr: string): { weekday: string; day: string } {
  const [, mo, d] = dateStr.split('-').map(Number);
  return { weekday: 'Wed', day: `${MONTHS[mo - 1]} ${d}` };
}

function nowEasternKey(now: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')) / 60000;
}

export function isSlotPast(dateStr: string, index: number, now: Date = new Date()): boolean {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const key = Date.UTC(y, mo - 1, d, 0, 0) / 60000 + START_MINUTES + index * SLOT_LENGTH;
  return key <= nowEasternKey(now);
}
