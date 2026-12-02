// 10-minute private lessons during the free Wednesday practice hour
// (7:00-8:00 PM). Six slots per night, $10 each. A slot's identity is its
// label string, which is stored in bookings.classes_included — that is how
// we know which slots are taken.
//
// KEEP IN SYNC with src/utils/privateLessons.ts (same dates / hours).
//
// To extend past the last date: add more Wednesdays to LESSON_DATES in BOTH files.

export const PRIVATE_LESSON_PASS_NAME = 'Private Lesson (10 min)';

// Wednesdays the practice hour runs (Last cycle of the year: Dec 2 - Dec 23).
export const LESSON_DATES = ['2026-12-02', '2026-12-09', '2026-12-16', '2026-12-23'];

const START_MINUTES = 19 * 60; // 7:00 PM
const SLOT_COUNT = 6;
const SLOT_LENGTH = 10;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function clock(totalMinutes) {
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')}`;
}

export function slotLabel(dateStr, index) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  const start = START_MINUTES + index * SLOT_LENGTH;
  const end = start + SLOT_LENGTH;
  return `Private Lesson · Wed, ${MONTHS[mo - 1]} ${d} · ${clock(start)}-${clock(end)} PM`;
}

// Current wall-clock time in Tampa (America/New_York) as minutes since epoch-ish,
// comparable with slotStartKey().
function nowEasternKey(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(now);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')) / 60000;
}

function slotStartKey(dateStr, index) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, mo - 1, d, 0, 0) / 60000 + START_MINUTES + index * SLOT_LENGTH;
}

// Every slot that can still be booked right now (not yet started).
export function upcomingSlotLabels(now = new Date()) {
  const nowKey = nowEasternKey(now);
  const out = [];
  for (const date of LESSON_DATES) {
    for (let i = 0; i < SLOT_COUNT; i++) {
      if (slotStartKey(date, i) > nowKey) out.push(slotLabel(date, i));
    }
  }
  return out;
}

export function allSlotLabels() {
  const out = [];
  for (const date of LESSON_DATES) for (let i = 0; i < SLOT_COUNT; i++) out.push(slotLabel(date, i));
  return out;
}
