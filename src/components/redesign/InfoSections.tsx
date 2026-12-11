import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navigation, Copy, Check, Car, DoorOpen, Plus, Instagram, MessageCircle } from 'lucide-react';
import { STUDIO_INFO, FAQ_DATA } from '../../data/danceData';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

export const VisitSection: React.FC = () => {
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
    <section id="location" className="px-5 py-16 max-w-5xl mx-auto">
      <motion.p {...fadeUp} className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#ff6a3d]">Find us</motion.p>
      <motion.h2 {...fadeUp} className="mt-2 font-anton uppercase text-6xl text-[#f5efe8]">
        {STUDIO_INFO.name}
      </motion.h2>
      <motion.p {...fadeUp} className="mt-2 text-white/65">Inside {STUDIO_INFO.mallName}</motion.p>

      <motion.div {...fadeUp} className="mt-6 odt-glass rounded-3xl p-5 sm:p-6">
        <p className="font-anton text-3xl text-white leading-tight">{STUDIO_INFO.address}</p>
        <p className="text-white/65">{STUDIO_INFO.cityStateZip}</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <Car className="w-5 h-5 text-[#ff6a3d] shrink-0 mt-0.5" />
            <p className="text-sm text-white/75"><span className="text-white font-semibold">Free parking.</span> {STUDIO_INFO.parkingInfo}</p>
          </div>
          <div className="flex gap-3">
            <DoorOpen className="w-5 h-5 text-[#ff6a3d] shrink-0 mt-0.5" />
            <p className="text-sm text-white/75"><span className="text-white font-semibold">Getting in.</span> Use the main mall wing facing Westshore Plaza and look for suite A10.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <a
            href={STUDIO_INFO.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-14 rounded-2xl odt-cta text-white font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4" /> Directions
          </a>
          <button onClick={copy} className="h-14 rounded-2xl bg-white/10 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2">
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy address'}
          </button>
        </div>
      </motion.div>
    </section>
  );
};

export const FaqSection: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="px-5 pb-16 max-w-5xl mx-auto">
      <motion.h2 {...fadeUp} className="font-anton uppercase text-6xl text-[#f5efe8]">
        Good <span className="text-outline">questions</span>
      </motion.h2>
      <div className="mt-6 border-t border-white/10">
        {FAQ_DATA.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.question} className="border-b border-white/10">
              <button onClick={() => setOpen(isOpen ? null : i)} className="w-full flex items-center justify-between gap-4 py-5 text-left">
                <span className="text-white font-semibold text-base">{f.question}</span>
                <Plus className={`w-5 h-5 text-[#ff6a3d] shrink-0 transition-transform ${isOpen ? 'rotate-45' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden text-sm text-white/70 leading-relaxed pr-8"
                  >
                    <span className="block pb-5">{f.answer}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const SiteFooter: React.FC<{ onOpenPolicy: () => void }> = ({ onOpenPolicy }) => (
  <footer className="relative border-t border-white/10 px-5 pt-14 pb-[max(env(safe-area-inset-bottom),2.5rem)] overflow-hidden">
    <div className="max-w-5xl mx-auto">
      <p className="font-anton uppercase text-[26vw] sm:text-[180px] leading-[0.8] text-white/[0.06] select-none -ml-1">ODT</p>
      <div className="-mt-6 sm:-mt-12 grid gap-8 sm:grid-cols-2">
        <div>
          <p className="font-anton uppercase text-3xl text-white">Official Dance Theory</p>
          <p className="mt-2 text-sm text-white/60 max-w-xs">Urban bachata classes and socials in Tampa, FL. {STUDIO_INFO.fullAddress}.</p>
        </div>
        <div className="flex sm:justify-end gap-2 items-start">
          <a
            href={STUDIO_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-5 rounded-full odt-glass flex items-center gap-2 text-sm font-semibold text-white"
          >
            <Instagram className="w-4 h-4" /> {STUDIO_INFO.instagram}
          </a>
          <a
            href={STUDIO_INFO.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-5 rounded-full odt-glass flex items-center gap-2 text-sm font-semibold text-white"
          >
            <MessageCircle className="w-4 h-4 text-emerald-300" /> WhatsApp
          </a>
        </div>
      </div>
      <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-white/45">
        <span>&copy; {new Date().getFullYear()} Official Dance Theory</span>
        <button onClick={onOpenPolicy} className="underline underline-offset-2 hover:text-white/80">Privacy & refund policy</button>
      </div>
    </div>
  </footer>
);
