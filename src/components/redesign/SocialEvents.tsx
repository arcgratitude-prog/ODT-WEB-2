import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Lock, MapPin, Navigation, Copy, Check, X, Maximize2, Plus } from 'lucide-react';
import { SOCIAL_EVENTS, SocialEvent } from '../../data/socialEvents';
import { STUDIO_INFO } from '../../data/danceData';

interface SocialEventsProps {
  initialId?: SocialEvent['id'];
  onOpenBooking: (passTypeId?: string, quantity?: number) => void;
}

const ease = [0.16, 1, 0.3, 1] as const;

export const SocialEvents: React.FC<SocialEventsProps> = ({ initialId, onOpenBooking }) => {
  const firstOpen = SOCIAL_EVENTS.find((e) => e.open) ?? SOCIAL_EVENTS[0];
  const initial = SOCIAL_EVENTS.find((e) => e.id === initialId && e.open) ?? firstOpen;
  const [activeId, setActiveId] = useState<SocialEvent['id']>(initial.id);
  const [flyerOpen, setFlyerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ev = SOCIAL_EVENTS.find((e) => e.id === activeId) ?? firstOpen;

  // Floating ticket bar: shows while the event is on screen but its main
  // ticket button isn't.
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const s = sectionRef.current?.getBoundingClientRect();
      const c = ctaRef.current?.getBoundingClientRect();
      const h = window.innerHeight;
      const sectionOn = s ? s.top < h * 0.6 && s.bottom > h * 0.8 : false;
      const ctaOn = c ? c.top < h && c.bottom > 0 : false;
      setShowBar(sectionOn && !ctaOn);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [activeId]);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.fullAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section ref={sectionRef} id="social" className="px-5 py-14 max-w-5xl mx-auto scroll-mt-20">
      <p className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#ff6a3d]">On the calendar</p>
      <h2 className="mt-2 font-anton uppercase text-6xl text-[#f5efe8]">
        Pick <span className="text-outline">your night</span>
      </h2>

      {/* Event picker: date "ticket stubs" */}
      <div className="mt-6 -mx-5 px-5 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar">
        {SOCIAL_EVENTS.map((e) => {
          const isActive = e.id === activeId;
          return (
            <button
              key={e.id}
              disabled={!e.open}
              onClick={() => setActiveId(e.id)}
              aria-pressed={isActive}
              className={`snap-start shrink-0 w-[40%] sm:w-48 rounded-3xl p-4 text-left border transition-all ${
                isActive
                  ? 'border-[#ff5a2a] bg-[#ff5a2a]/12 shadow-[0_12px_40px_-14px_rgba(255,90,42,0.8)]'
                  : 'border-white/12 bg-white/[0.04]'
              } ${e.open ? '' : 'opacity-45 cursor-not-allowed'}`}
            >
              <span className="block font-anton text-sm tracking-wider text-[#ff6a3d]">{e.month}</span>
              <span className="block font-anton text-5xl text-white leading-none">{e.day}</span>
              <span className="block mt-3 font-anton uppercase text-xl text-white leading-none">{e.name}</span>
              <span className="mt-2 flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-white/60">
                {e.open ? `From $${e.price}` : (<><Lock className="w-3 h-3" /> Soon</>)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected event */}
      <AnimatePresence mode="wait">
        <motion.div
          key={ev.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease }}
          className="mt-8 grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start"
        >
          {/* Poster */}
          <button
            onClick={() => setFlyerOpen(true)}
            className="group relative rounded-[28px] overflow-hidden ring-1 ring-white/15 -rotate-[1.5deg] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]"
            aria-label={`View the ${ev.name} flyer`}
          >
            <img src={ev.flyer} alt={`${ev.name} flyer`} className="w-full h-auto block" />
            <span className="absolute bottom-3 right-3 odt-glass rounded-full w-10 h-10 flex items-center justify-center">
              <Maximize2 className="w-4 h-4 text-white" />
            </span>
          </button>

          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-white/60">{ev.tagline}</p>
            <h3 className="mt-2 font-anton uppercase text-6xl sm:text-7xl text-[#f5efe8] leading-[0.9]">{ev.name}</h3>
            <p className="mt-3 text-base text-white/85">{ev.dateLine}</p>
            <p className="mt-1 text-sm text-white/60 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#ff6a3d]" /> {STUDIO_INFO.mallName}, Tampa
            </p>

            {/* Ticket */}
            <div ref={ctaRef} className="mt-6 odt-glass rounded-3xl p-2">
              <button
                onClick={() => ev.open && onOpenBooking(ev.passId)}
                disabled={!ev.open}
                className="w-full odt-cta odt-sheen rounded-[20px] h-16 px-5 flex items-center justify-between text-white disabled:opacity-40"
              >
                <span className="font-anton uppercase text-2xl tracking-wide">{ev.open ? ev.cta : 'Coming soon'}</span>
                <span className="flex items-center gap-3">
                  <span className="font-anton text-3xl">${ev.price}</span>
                  <ArrowRight className="w-5 h-5" />
                </span>
              </button>
              {ev.priceNote && <p className="px-3 pt-2.5 pb-1 text-xs text-white/60">{ev.priceNote}</p>}
            </div>

            {/* Lineup */}
            <div className="mt-6">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/50 mb-2">The night</p>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {ev.lineup.map((l) => (
                  <div key={l.title} className="flex items-baseline gap-4 py-3.5">
                    <span className="font-anton text-xl text-[#ff6a3d] w-24 shrink-0">{l.time}</span>
                    <span className="min-w-0">
                      <span className="block text-white font-semibold">{l.title}</span>
                      {l.who && <span className="block text-sm text-white/60">{l.who}</span>}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Add-on */}
            {ev.addOn && (
              <div className="mt-6 odt-glass rounded-3xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#ff6a3d]">Level up first</p>
                    <h4 className="mt-1 font-anton uppercase text-3xl text-white leading-none">{ev.addOn.title}</h4>
                    <p className="mt-2 text-sm text-white/65">{ev.addOn.detail}</p>
                  </div>
                  <span className="font-anton text-3xl text-white shrink-0">${ev.addOn.price}</span>
                </div>
                <button
                  onClick={() => ev.open && ev.addOn && onOpenBooking(ev.addOn.passId)}
                  disabled={!ev.open}
                  className="mt-4 w-full h-12 rounded-2xl bg-white/10 border border-white/20 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" /> {ev.addOn.cta}
                </button>
              </div>
            )}

            {/* Directions */}
            <div className="mt-6 grid grid-cols-2 gap-2">
              <a
                href={STUDIO_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 rounded-2xl odt-glass flex items-center justify-center gap-2 text-sm font-semibold text-white"
              >
                <Navigation className="w-4 h-4 text-[#ff6a3d]" /> Directions
              </a>
              <button onClick={copyAddress} className="h-12 rounded-2xl odt-glass flex items-center justify-center gap-2 text-sm font-semibold text-white">
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[#ff6a3d]" />}
                {copied ? 'Copied' : 'Copy address'}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Full-screen flyer */}
      <AnimatePresence>
        {flyerOpen && (
          <motion.div
            className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFlyerOpen(false)}
          >
            <motion.img
              src={ev.flyer}
              alt={`${ev.name} flyer`}
              className="max-h-[85svh] w-auto rounded-2xl"
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
            />
            <button className="absolute top-[max(env(safe-area-inset-top),1rem)] right-4 w-11 h-11 rounded-full odt-glass flex items-center justify-center" aria-label="Close flyer">
              <X className="w-5 h-5 text-white" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating ticket bar */}
      <AnimatePresence>
        {showBar && ev.open && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 inset-x-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]"
          >
            <button
              onClick={() => onOpenBooking(ev.passId)}
              className="w-full max-w-xl mx-auto odt-glass-strong rounded-full h-16 pl-5 pr-2 flex items-center justify-between gap-3"
            >
              <span className="min-w-0 text-left">
                <span className="block font-anton uppercase text-xl text-white leading-none truncate">{ev.name}</span>
                <span className="block text-[11px] text-white/60 truncate mt-1">{ev.dateLine}</span>
              </span>
              <span className="odt-cta rounded-full h-12 px-5 flex items-center gap-2 text-white font-bold uppercase text-sm shrink-0">
                {ev.cta} · ${ev.price}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
