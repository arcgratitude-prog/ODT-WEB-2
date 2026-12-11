import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Lock, MapPin, Navigation, Copy, Check, X, Maximize2, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { SOCIAL_EVENTS, SocialEvent } from '../../data/socialEvents';
import { STUDIO_INFO } from '../../data/danceData';

interface SocialEventsProps {
  initialId?: SocialEvent['id'];
  onOpenBooking: (passTypeId?: string, quantity?: number) => void;
}

const ease = [0.16, 1, 0.3, 1] as const;

export const SocialEvents: React.FC<SocialEventsProps> = ({ initialId, onOpenBooking }) => {
  const firstOpen = SOCIAL_EVENTS.find((e) => e.open) ?? SOCIAL_EVENTS[0];
  const initial = SOCIAL_EVENTS.find((e) => e.id === initialId) ?? firstOpen;
  const [activeId, setActiveId] = useState<SocialEvent['id']>(initial.id);
  const [flyerOpen, setFlyerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ev = SOCIAL_EVENTS.find((e) => e.id === activeId) ?? firstOpen;
  const activeIdx = Math.max(0, SOCIAL_EVENTS.findIndex((e) => e.id === activeId));
  const rotate = (dir: 1 | -1) => {
    const n = SOCIAL_EVENTS.length;
    setActiveId(SOCIAL_EVENTS[(activeIdx + dir + n) % n].id);
  };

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
      const ctaPassed = c ? c.bottom < 0 : false;
      setShowBar(sectionOn && ctaPassed);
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

      {/* 3D carousel: one event in front, the others behind. Swipe, tap a
          side card, or use the arrows to rotate. */}
      <div className="relative mt-8 h-[370px] sm:h-[420px] [perspective:1200px]">
        <motion.div
          className="absolute inset-0 touch-pan-y"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x < -40 || info.velocity.x < -400) rotate(1);
            else if (info.offset.x > 40 || info.velocity.x > 400) rotate(-1);
          }}
        >
          {SOCIAL_EVENTS.map((e, i) => {
            const n = SOCIAL_EVENTS.length;
            let off = (i - activeIdx + n) % n;
            if (off > n / 2) off -= n;
            const isFront = off === 0;
            const hidden = Math.abs(off) > 1;
            return (
              <motion.button
                key={e.id}
                type="button"
                onClick={() => (isFront ? setFlyerOpen(true) : setActiveId(e.id))}
                aria-label={isFront ? `View the ${e.name} flyer` : `Show ${e.name}`}
                className="absolute left-1/2 top-0 w-[72%] sm:w-[320px] aspect-[4/5] -ml-[36%] sm:-ml-[160px] rounded-[28px] overflow-hidden text-left ring-1 ring-white/15 [transform-style:preserve-3d]"
                animate={{
                  x: `${off * 50}%`,
                  scale: isFront ? 1 : 0.8,
                  rotateY: off * -28,
                  z: isFront ? 0 : -120,
                  opacity: hidden ? 0 : isFront ? 1 : 0.55,
                  zIndex: isFront ? 3 : hidden ? 0 : 2,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                style={{ boxShadow: isFront ? '0 30px 70px -20px rgba(255,90,42,0.55)' : '0 20px 50px -20px rgba(0,0,0,0.9)' }}
              >
                <img src={e.flyer} alt="" draggable={false} className={`absolute inset-0 w-full h-full object-cover ${e.open ? '' : 'grayscale'}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <span className="absolute top-3 left-3 odt-glass rounded-xl px-2.5 py-1.5 text-center leading-none">
                  <span className="block font-anton text-xs text-[#ff6a3d] tracking-wider">{e.month}</span>
                  <span className="block font-anton text-2xl text-white">{e.day}</span>
                </span>
                {isFront && (
                  <span className="absolute top-3 right-3 odt-glass rounded-full w-9 h-9 flex items-center justify-center">
                    <Maximize2 className="w-4 h-4 text-white" />
                  </span>
                )}
                <span className="absolute bottom-0 inset-x-0 p-4">
                  <span className="block font-anton uppercase text-3xl text-white leading-none">{e.name}</span>
                  <span className="mt-2 flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-white/75">
                    {e.open ? `Tickets $${e.price}` : (<><Lock className="w-3 h-3" /> Coming soon</>)}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button onClick={() => rotate(-1)} aria-label="Previous event" className="w-12 h-12 rounded-full odt-glass flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1.5">
          {SOCIAL_EVENTS.map((e) => (
            <span key={e.id} className={`h-1.5 rounded-full transition-all ${e.id === activeId ? 'w-6 bg-[#ff5a2a]' : 'w-1.5 bg-white/30'}`} />
          ))}
        </div>
        <button onClick={() => rotate(1)} aria-label="Next event" className="w-12 h-12 rounded-full odt-glass flex items-center justify-center text-white">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Selected event */}
      <AnimatePresence mode="wait">
        <motion.div
          key={ev.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease }}
          className="mt-8 max-w-xl mx-auto"
        >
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
