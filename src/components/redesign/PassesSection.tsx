import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { PASS_OPTIONS, CLASSES_DATA, FOUNDATIONS_CLASS, CYCLE } from '../../data/danceData';
import { LESSON_DATES, SLOT_COUNT, slotLabel, slotTimeText, dateChipText, isSlotPast } from '../../utils/privateLessons';

interface PassesSectionProps {
  onOpenDropInBooking: (passTypeId: string, classTimes: string[]) => void;
}

type Mode = 'dropin' | 'tier' | 'private';

// All three Wednesday classes, in order.
const CYCLE_CLASSES = [FOUNDATIONS_CLASS, ...CLASSES_DATA];

const classTimes = (ids: string[]) =>
  ids
    .map((id) => CYCLE_CLASSES.find((c) => c.id === id))
    .filter((c): c is (typeof CYCLE_CLASSES)[number] => Boolean(c))
    .map((c) => `${c.time} (${c.title})`);

const shortTime = (range: string) => range.split('-')[0].replace(':00', '').trim();

// The one place to buy classes. Same pass ids, class-time labels and
// private-lesson slot labels as before, so checkout, the server price
// check and the check-in page all keep working unchanged.
export const PassesSection: React.FC<PassesSectionProps> = ({ onOpenDropInBooking }) => {
  const [mode, setMode] = useState<Mode>('dropin');
  const dropIns = PASS_OPTIONS.filter((p) => p.id.startsWith('dropin-'));
  const [dropInId, setDropInId] = useState(dropIns[0]?.id ?? 'dropin-1');
  const [picked, setPicked] = useState<string[]>([]);
  const dropIn = dropIns.find((p) => p.id === dropInId) ?? dropIns[0];

  // 6-week cycle: tap 1-3 classes, the matching pass sets the price.
  const cyclePasses = PASS_OPTIONS.filter((p) => p.id.startsWith('cycle-'));
  const [cyclePicked, setCyclePicked] = useState<string[]>([]);
  const cyclePass = cyclePasses.find((p) => p.classesCount === cyclePicked.length);
  const cycleOver = new Date() > new Date(CYCLE.endsAt);

  // A 2-class drop-in always means both classes.
  useEffect(() => {
    if (dropIn?.classesCount === 2) setPicked(CLASSES_DATA.map((c) => c.id));
    else setPicked((p) => p.slice(0, 1));
  }, [dropInId]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePick = (id: string) => {
    if (!dropIn) return;
    if (dropIn.classesCount === 1) setPicked([id]);
  };
  const ready = dropIn && picked.length === dropIn.classesCount;

  const modes: { id: Mode; label: string; sub: string }[] = [
    { id: 'dropin', label: 'Drop in', sub: `from $${Math.min(...dropIns.map((p) => p.price))}` },
    { id: 'tier', label: '6 weeks', sub: `from $${Math.min(...cyclePasses.map((p) => p.price))}` },
    { id: 'private', label: 'Private', sub: 'from $10' },
  ];

  return (
    <section id="passes" className="graffiti-bg px-5 py-16 max-w-5xl mx-auto scroll-mt-20">
      <p className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#2ee8ff]">Book & pay here</p>
      <h2 className="mt-2 font-anton uppercase text-6xl sm:text-7xl text-[#f5efe8]">
        Get on <span className="text-outline">the floor</span>
      </h2>

      {/* Mode switch */}
      <div className="mt-6 grid grid-cols-3 gap-1 p-1 rounded-3xl odt-glass">
        {modes.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} className="relative rounded-[20px] py-3 text-center">
            {mode === m.id && <motion.span layoutId="pass-mode" className="absolute inset-0 rounded-[20px] odt-cta" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative block font-anton uppercase text-xl text-white leading-none">{m.label}</span>
            <span className={`relative block mt-1 text-[10px] font-mono uppercase tracking-widest ${mode === m.id ? 'text-white/85' : 'text-white/50'}`}>{m.sub}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="mt-5"
        >
          {mode === 'dropin' && dropIn && (
            <div className="odt-glass rounded-3xl p-5 sm:p-6">
              <p className="text-sm text-white/70">{dropIn.tagline}</p>

              <p className="mt-5 text-[10px] font-mono uppercase tracking-[0.3em] text-white/50">How many classes</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {dropIns.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setDropInId(p.id)}
                    className={`rounded-2xl p-4 text-left border transition-colors ${p.id === dropInId ? 'border-[#ff2e93] bg-[#ff2e93]/12' : 'border-white/12 bg-black/20'}`}
                  >
                    <span className="block font-anton text-4xl text-white">${p.price}</span>
                    <span className="block text-sm text-white/75 mt-1">{p.classesCount} class{p.classesCount > 1 ? 'es' : ''}</span>
                  </button>
                ))}
              </div>

              <p className="mt-5 text-[10px] font-mono uppercase tracking-[0.3em] text-white/50">
                {dropIn.classesCount === 1 ? 'Pick your class' : 'You get these two'}
              </p>
              <div className="mt-2 space-y-2">
                <div className="w-full flex items-center gap-4 rounded-2xl p-4 border border-white/8 bg-black/10 opacity-60">
                  <span className="font-anton text-2xl text-[#2ee8ff] w-16 shrink-0 whitespace-nowrap">{shortTime(FOUNDATIONS_CLASS.time)}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-white font-semibold">{FOUNDATIONS_CLASS.title}</span>
                    <span className="block text-xs text-white/70">{FOUNDATIONS_CLASS.level} · {FOUNDATIONS_CLASS.status}</span>
                  </span>
                </div>
                {CLASSES_DATA.map((c) => {
                  const on = picked.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => togglePick(c.id)}
                      className={`w-full flex items-center gap-4 rounded-2xl p-4 border text-left transition-colors ${on ? 'border-[#ff2e93] bg-[#ff2e93]/12' : 'border-white/12 bg-black/20'}`}
                    >
                      <span className="font-anton text-2xl text-[#2ee8ff] w-16 shrink-0 whitespace-nowrap">{shortTime(c.time)}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-white font-semibold">{c.title}</span>
                        <span className="block text-xs text-white/55">{c.level}</span>
                      </span>
                      <span className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${on ? 'bg-[#ff2e93] border-[#ff2e93]' : 'border-white/30'}`}>
                        {on && <Check className="w-4 h-4 text-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <BookButton
                disabled={!ready}
                label={ready ? `Book · $${dropIn.price}` : 'Pick a class to continue'}
                onClick={() => onOpenDropInBooking(dropIn.id, classTimes(picked))}
              />
            </div>
          )}

          {mode === 'tier' && (
            <div className="odt-glass rounded-3xl p-5 sm:p-6">
              <h3 className="font-anton uppercase text-3xl text-white">6-week cycle</h3>
              <p className="mt-1 text-sm text-white/70">Every Wednesday, {CYCLE.dates}.</p>
              <p className="mt-5 text-[10px] font-mono uppercase tracking-[0.3em] text-white/50">Tap the classes you want</p>
              <div className="mt-2 space-y-2">
                {CYCLE_CLASSES.map((c) => {
                  const on = cyclePicked.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCyclePicked((p) => (on ? p.filter((id) => id !== c.id) : [...p, c.id]))}
                      aria-pressed={on}
                      className={`w-full flex items-center gap-4 rounded-2xl p-4 border text-left transition-colors ${on ? 'border-[#ff2e93] bg-[#ff2e93]/12' : 'border-white/12 bg-black/20'}`}
                    >
                      <span className="font-anton text-2xl text-[#2ee8ff] w-16 shrink-0 whitespace-nowrap">{shortTime(c.time)}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-white font-semibold">{c.title}</span>
                        <span className="block text-xs text-white/70">{c.level}</span>
                      </span>
                      <span className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${on ? 'bg-[#ff2e93] border-[#ff2e93]' : 'border-white/30'}`}>
                        {on && <Check className="w-4 h-4 text-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {cyclePasses.map((p) => (
                  <div key={p.id} className={`rounded-2xl py-3 border ${p.id === cyclePass?.id ? 'border-[#ff2e93] bg-[#ff2e93]/12' : 'border-white/12'}`}>
                    <span className="block font-anton text-2xl text-white">${p.price}</span>
                    <span className="block text-xs text-white/70">{p.classesCount} class{p.classesCount > 1 ? 'es' : ''}</span>
                  </div>
                ))}
              </div>
              <BookButton
                disabled={!cyclePass || cycleOver}
                label={cycleOver ? 'Next cycle coming soon' : cyclePass ? `Book 6 weeks · $${cyclePass.price}` : 'Pick a class to continue'}
                onClick={() => cyclePass && onOpenDropInBooking(cyclePass.id, classTimes(CYCLE_CLASSES.filter((c) => cyclePicked.includes(c.id)).map((c) => c.id)))}
              />
            </div>
          )}

          {mode === 'private' && (
            <div className="odt-glass rounded-3xl p-5 sm:p-6">
              <h3 className="font-anton uppercase text-3xl text-white">10 minutes, one-on-one</h3>
              <p className="mt-1 text-sm text-white/65">During the free practice hour, Wednesdays 7–8 PM. $10 per slot.</p>
              <PrivateSlots onPick={(label) => onOpenDropInBooking('private-lesson', [label])} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

const BookButton: React.FC<{ label: string; onClick: () => void; disabled?: boolean }> = ({ label, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="mt-5 w-full h-14 rounded-2xl odt-cta odt-sheen text-white font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 disabled:opacity-35 disabled:cursor-not-allowed"
  >
    {label} <ArrowRight className="w-4 h-4" />
  </button>
);

// Same data and rules as the old slot picker: booked or past slots stay
// visible but can't be tapped; the server re-checks at checkout.
const PrivateSlots: React.FC<{ onPick: (label: string) => void }> = ({ onPick }) => {
  const [booked, setBooked] = useState<string[]>([]);
  const [date, setDate] = useState('');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch('/api/get-ticket?privateSlots=1');
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && Array.isArray(data.booked)) setBooked(data.booked);
        }
      } catch {
        /* offline: show all open, checkout still validates */
      }
      if (!cancelled) setNow(new Date());
    };
    load();
    const t = setInterval(load, 45000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  const dates = LESSON_DATES.filter((d) => Array.from({ length: SLOT_COUNT }, (_, i) => i).some((i) => !isSlotPast(d, i, now)));
  const active = dates.includes(date) ? date : dates[0] || '';

  if (!active) return <p className="mt-4 text-sm text-white/60">No private lesson slots are open right now. Check back soon.</p>;

  return (
    <div className="mt-5">
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
        {dates.map((d) => {
          const chip = dateChipText(d);
          const on = d === active;
          return (
            <button
              key={d}
              onClick={() => setDate(d)}
              className={`shrink-0 rounded-2xl px-4 py-2.5 text-center border ${on ? 'border-[#ff2e93] bg-[#ff2e93]/12' : 'border-white/12 bg-black/20'}`}
            >
              <span className="block text-[10px] font-mono uppercase tracking-widest text-white/60">{chip.weekday}</span>
              <span className="block font-anton text-xl text-white">{chip.day}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {Array.from({ length: SLOT_COUNT }, (_, i) => {
          const label = slotLabel(active, i);
          const isBooked = booked.includes(label);
          const past = isSlotPast(active, i, now);
          const off = isBooked || past;
          return (
            <button
              key={label}
              disabled={off}
              onClick={() => onPick(label)}
              aria-label={`${slotTimeText(i)} PM${isBooked ? ', booked' : past ? ', passed' : ', $10'}`}
              className={`rounded-2xl py-3 text-center border ${off ? 'border-white/5 bg-white/[0.02] text-white/25 cursor-not-allowed' : 'border-white/15 bg-black/25 text-white hover:border-[#ff2e93]'}`}
            >
              <span className={`block font-anton text-xl ${off ? 'line-through' : ''}`}>{slotTimeText(i)}</span>
              <span className={`block text-[10px] font-mono uppercase tracking-widest ${off ? '' : 'text-[#2ee8ff]'}`}>{isBooked ? 'Booked' : past ? 'Passed' : '$10'}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-white/45">Times are PM.</p>
    </div>
  );
};
