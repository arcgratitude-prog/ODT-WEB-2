import React, { useEffect, useState } from 'react';
import { LESSON_DATES, SLOT_COUNT, slotLabel, slotTimeText, dateChipText, isSlotPast } from '../utils/privateLessons';

interface Props {
  onPick: (slotLabelText: string) => void;
}

// Date chips + six 10-minute slots. Booked/past slots stay visible but greyed out.
export const PrivateLessonSlots: React.FC<Props> = ({ onPick }) => {
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [now, setNow] = useState<Date>(new Date());

  // Refreshed periodically so a slot someone else just booked greys out without
  // a reload. The server re-checks at checkout, so a stale view can't double-book.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/get-ticket?privateSlots=1');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.booked)) setBookedSlots(data.booked);
      } catch {
        // Offline / API hiccup: show all open; checkout still validates.
      }
      if (!cancelled) setNow(new Date());
    };
    load();
    const t = setInterval(load, 45000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  const upcomingDates = LESSON_DATES.filter((d) =>
    Array.from({ length: SLOT_COUNT }, (_, i) => i).some((i) => !isSlotPast(d, i, now))
  );
  const activeDate = upcomingDates.includes(selectedDate) ? selectedDate : (upcomingDates[0] || '');

  if (!activeDate) {
    return <p className="text-xs text-slate-400 mt-3">No private lesson slots are open right now. Check back soon!</p>;
  }

  return (
    <div className="mt-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">1. Pick a Wednesday</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {upcomingDates.map((d) => {
          const chip = dateChipText(d);
          const active = d === activeDate;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${active ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/60' : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/30'}`}
            >
              {chip.weekday} {chip.day}
            </button>
          );
        })}
      </div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">2. Tap a time to book — $10 each</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {Array.from({ length: SLOT_COUNT }, (_, i) => {
          const label = slotLabel(activeDate, i);
          const booked = bookedSlots.includes(label);
          const past = isSlotPast(activeDate, i, now);
          const unavailable = booked || past;
          return (
            <button
              key={label}
              type="button"
              disabled={unavailable}
              onClick={() => onPick(label)}
              aria-label={`${slotTimeText(i)} PM${booked ? ', booked' : past ? ', passed' : ', $10'}`}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${unavailable
                ? 'bg-white/[0.03] border-white/5 text-slate-600 cursor-not-allowed'
                : 'bg-emerald-500/10 border-emerald-500/40 text-white hover:bg-emerald-500/20 hover:border-emerald-400'}`}
            >
              <span className={`block text-sm font-bold ${unavailable ? 'line-through' : ''}`}>{slotTimeText(i)}</span>
              <span className={`block text-[11px] font-semibold uppercase tracking-wide ${unavailable ? 'text-slate-600' : 'text-emerald-300'}`}>
                {booked ? 'Booked' : past ? 'Passed' : '$10'}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-500 mt-2">Times are PM. One 10-minute lesson per slot.</p>
    </div>
  );
};
