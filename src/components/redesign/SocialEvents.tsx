import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Lock, MapPin, Navigation, Copy, Check, X, ChevronLeft, ChevronRight, Hand, Clock, Plus } from 'lucide-react';
import { SOCIAL_EVENTS, SocialEvent } from '../../data/socialEvents';
import { STUDIO_INFO } from '../../data/danceData';
import wallImg from '../../assets/images/urban/graffiti-alley.jpg';

interface SocialEventsProps {
  initialId?: SocialEvent['id'];
  onOpenBooking: (passTypeId?: string, quantity?: number) => void;
}

// The whole Social page in one screen: swipe the flyers, tap one, and a
// sheet slides up with everything about that party plus one big Buy
// button that goes straight to checkout.
export const SocialEvents: React.FC<SocialEventsProps> = ({ initialId, onOpenBooking }) => {
  const firstOpen = SOCIAL_EVENTS.find((e) => e.open) ?? SOCIAL_EVENTS[0];
  const initial = SOCIAL_EVENTS.find((e) => e.id === initialId) ?? firstOpen;
  const [activeId, setActiveId] = useState<SocialEvent['id']>(initial.id);
  const [sheetOpen, setSheetOpen] = useState(false);
  const ev = SOCIAL_EVENTS.find((e) => e.id === activeId) ?? firstOpen;
  const activeIdx = Math.max(0, SOCIAL_EVENTS.findIndex((e) => e.id === activeId));
  const rotate = (dir: 1 | -1) => {
    const n = SOCIAL_EVENTS.length;
    setActiveId(SOCIAL_EVENTS[(activeIdx + dir + n) % n].id);
  };

  // Event deep links (/invasion etc.) open the details straight away.
  useEffect(() => {
    if (initialId && SOCIAL_EVENTS.find((e) => e.id === initialId && e.open && !e.rsvpUrl)) setSheetOpen(true);
  }, [initialId]);

  // Tapping the front flyer: free RSVP events go straight to their page.
  const openEvent = (e: SocialEvent) => {
    if (!e.open) return;
    if (e.rsvpUrl) window.location.href = e.rsvpUrl;
    else setSheetOpen(true);
  };

  const buy = (passId: string) => {
    setSheetOpen(false);
    onOpenBooking(passId);
  };

  return (
    <section id="social" className="relative min-h-[100svh] overflow-hidden pt-24 pb-10">
      <img src={wallImg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-45" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070606]/80 via-[#070606]/55 to-[#070606]" />

      <div className="relative px-5 max-w-5xl mx-auto">
        <h1 className="font-anton uppercase text-[15vw] sm:text-8xl text-[#f5efe8] leading-[0.9] graffiti-glow">
          Pick a <span className="text-[#ff2e93]">party</span>
        </h1>
        <p className="mt-3 text-base text-white/80 flex items-center gap-2">
          <Hand className="w-5 h-5 text-[#2ee8ff] shrink-0" /> Swipe the flyers. Tap one to get in.
        </p>
      </div>

      {/* 3D carousel */}
      <div className="relative mt-6 h-[300px] sm:h-[340px] [perspective:1200px]">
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
                onClick={() => (isFront ? openEvent(e) : setActiveId(e.id))}
                aria-label={isFront ? `Open ${e.name}` : `Show ${e.name}`}
                className="absolute left-1/2 top-0 w-[72%] sm:w-[320px] aspect-square -ml-[36%] sm:-ml-[160px] rounded-[28px] overflow-hidden text-left ring-1 ring-white/15"
                animate={{
                  x: `${off * 50}%`,
                  scale: isFront ? 1 : 0.8,
                  rotateY: off * -28,
                  opacity: hidden ? 0 : isFront ? 1 : 0.5,
                  zIndex: isFront ? 3 : hidden ? 0 : 2,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                style={{ boxShadow: isFront ? '0 30px 70px -20px rgba(255,46,147,0.6)' : '0 20px 50px -20px rgba(0,0,0,0.9)' }}
              >
                {e.flyer ? (
                  <img src={e.flyer} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <span className="absolute inset-0 bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-900 flex flex-col items-center justify-center text-center p-6 grayscale">
                    <span className="font-anton uppercase text-5xl text-white/55 leading-[0.9]">{e.name}</span>
                    <span className="mt-4 px-3 py-1 rounded-full border border-white/25 text-xs font-bold uppercase tracking-widest text-white/50">{e.closedLabel ?? 'Date TBA'}</span>
                  </span>
                )}
                {isFront && e.open && (
                  <span className="absolute bottom-3 right-3 rounded-full odt-cta px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-white shadow-lg">
                    {e.rsvpUrl ? 'RSVP' : 'Tap for tickets'}
                  </span>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>

      <div className="relative mt-4 flex items-center justify-center gap-4">
        <button onClick={() => rotate(-1)} aria-label="Previous party" className="w-12 h-12 rounded-full odt-glass flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-1.5">
          {SOCIAL_EVENTS.map((e) => (
            <span key={e.id} className={`h-1.5 rounded-full transition-all ${e.id === activeId ? 'w-6 bg-[#ff2e93]' : 'w-1.5 bg-white/30'}`} />
          ))}
        </div>
        <button onClick={() => rotate(1)} aria-label="Next party" className="w-12 h-12 rounded-full odt-glass flex items-center justify-center text-white">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      <p className="relative mt-2 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
        <motion.span animate={{ x: [-6, 6, -6] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} className="inline-flex">
          <Hand className="w-4 h-4 text-[#2ee8ff]" />
        </motion.span>
        Swipe to choose event
      </p>

      {/* One obvious button under the carousel */}
      <div className="relative mt-6 px-5 max-w-md mx-auto">
        {ev.open && ev.rsvpUrl ? (
          <a href={ev.rsvpUrl} className="w-full odt-cta odt-sheen rounded-3xl h-16 px-6 flex items-center justify-between text-white">
            <span className="text-left">
              <span className="block font-anton uppercase text-2xl leading-none">{ev.cta}</span>
              <span className="block text-xs text-white/85 mt-1">{ev.name} · {ev.dateLine.split('·')[0].trim()}</span>
            </span>
            <ArrowRight className="w-6 h-6" />
          </a>
        ) : ev.open ? (
          <button onClick={() => buy(ev.passId)} className="w-full odt-cta odt-sheen rounded-3xl h-16 px-6 flex items-center justify-between text-white">
            <span className="text-left">
              <span className="block font-anton uppercase text-2xl leading-none">Buy ticket</span>
              <span className="block text-xs text-white/85 mt-1">{ev.name} · {ev.dateLine.split('·')[0].trim()}</span>
            </span>
            <span className="flex items-center gap-2 font-anton text-3xl">${ev.price} <ArrowRight className="w-5 h-5" /></span>
          </button>
        ) : (
          <div className="w-full rounded-3xl h-16 px-6 flex items-center justify-center border border-white/15 text-white/60 font-semibold">
            {ev.name} · {ev.closedLabel ?? 'Date TBA'}
          </div>
        )}
        {ev.open && !ev.rsvpUrl && (
          <button onClick={() => setSheetOpen(true)} className="mt-3 w-full text-sm text-white/70 underline underline-offset-4">
            See party details
          </button>
        )}
      </div>

      <EventSheet ev={ev} open={sheetOpen} onClose={() => setSheetOpen(false)} onBuy={buy} />
    </section>
  );
};

const EventSheet: React.FC<{ ev: SocialEvent; open: boolean; onClose: () => void; onBuy: (passId: string) => void }> = ({ ev, open, onClose, onBuy }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.fullAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
            className="relative w-full sm:max-w-md max-h-[94svh] flex flex-col odt-glass-strong rounded-t-[32px] sm:rounded-[32px] overflow-hidden"
          >
            <div className="overflow-y-auto overscroll-contain">
              <div className="relative">
                {ev.flyer ? <img src={ev.flyer} alt={`${ev.name} flyer`} className="w-full h-auto block" /> : <div className="h-16" />}
                <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 w-11 h-11 rounded-full bg-black/60 backdrop-blur flex items-center justify-center text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 pt-5 pb-6">
                <h2 className="font-anton uppercase text-5xl text-[#f5efe8] leading-[0.9]">{ev.name}</h2>
                <div className="mt-4 space-y-2 text-base text-white/85">
                  <p className="flex items-center gap-3"><Clock className="w-5 h-5 text-[#2ee8ff] shrink-0" /> {ev.dateLine}</p>
                  <p className="flex items-center gap-3"><MapPin className="w-5 h-5 text-[#2ee8ff] shrink-0" /> {STUDIO_INFO.name}, {STUDIO_INFO.mallName}</p>
                </div>

                <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
                  {ev.lineup.map((l) => (
                    <div key={l.title} className="flex items-baseline gap-4 py-3">
                      <span className="font-anton text-xl text-[#ff2e93] w-24 shrink-0">{l.time}</span>
                      <span className="min-w-0">
                        <span className="block text-white font-semibold">{l.title}</span>
                        {l.who && <span className="block text-sm text-white/60">{l.who}</span>}
                      </span>
                    </div>
                  ))}
                </div>

                {ev.priceNote && <p className="mt-4 text-sm text-white/60">{ev.priceNote}</p>}

                {ev.addOn && ev.open && (
                  <button onClick={() => onBuy(ev.addOn!.passId)} className="mt-4 w-full rounded-2xl border border-white/15 p-4 flex items-center justify-between gap-3 text-left">
                    <span className="min-w-0">
                      <span className="block text-white font-semibold">{ev.addOn.title}</span>
                      <span className="block text-xs text-white/55 mt-0.5">{ev.addOn.detail}</span>
                    </span>
                    <span className="flex items-center gap-1 text-white font-anton text-2xl shrink-0"><Plus className="w-4 h-4" />${ev.addOn.price}</span>
                  </button>
                )}

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <a href={STUDIO_INFO.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="h-12 rounded-2xl bg-white/[0.08] border border-white/15 flex items-center justify-center gap-2 text-sm font-semibold text-white">
                    <Navigation className="w-4 h-4 text-[#2ee8ff]" /> Directions
                  </a>
                  <button onClick={copy} className="h-12 rounded-2xl bg-white/[0.08] border border-white/15 flex items-center justify-center gap-2 text-sm font-semibold text-white">
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-[#2ee8ff]" />}
                    {copied ? 'Copied' : 'Copy address'}
                  </button>
                </div>
              </div>
            </div>

            {/* Always-visible buy button */}
            <div className="shrink-0 border-t border-white/10 bg-[#0e0c0c] px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.9rem)]">
              {ev.open ? (
                <button onClick={() => onBuy(ev.passId)} className="w-full h-16 rounded-2xl odt-cta odt-sheen text-white flex items-center justify-between px-5">
                  <span className="font-anton uppercase text-2xl">{ev.cta}</span>
                  <span className="flex items-center gap-2 font-anton text-3xl">${ev.price} <ArrowRight className="w-5 h-5" /></span>
                </button>
              ) : (
                <div className="w-full h-16 rounded-2xl border border-white/15 text-white/60 font-semibold flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4" /> {ev.closedLabel ?? 'Coming soon'}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
