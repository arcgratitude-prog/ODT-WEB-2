import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import alleyImg from '../../assets/images/urban/alley.jpg';
import streaksImg from '../../assets/images/urban/streaks.jpg';

export type SitePage = 'social' | 'class';

interface EntryGateProps {
  onChoose: (page: SitePage) => void;
}

// The first screen every visitor sees: one question, two big buttons.
// Each button carries a layoutId that the header's Social / Class switch
// also uses, so when one is tapped the buttons fly up and become the
// header switch (motion's shared-layout animation does the morph).
export const EntryGate: React.FC<EntryGateProps> = ({ onChoose }) => {
  const choices: { page: SitePage; label: string; sub: string }[] = [
    { page: 'class', label: 'Class', sub: 'Wednesdays · 7–10 PM' },
    { page: 'social', label: 'Social', sub: 'Parties & events' },
  ];

  return (
    <motion.section
      key="gate"
      className="fixed inset-0 z-40 overflow-hidden bg-[#070606] odt-grain"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut', delay: 0.15 } }}
    >
      {/* Background: generated alley scene + drifting light streaks */}
      <img src={alleyImg} alt="" className="absolute inset-0 w-full h-full object-cover odt-ken" />
      <img
        src={streaksImg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-45 odt-drift"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/10 to-black/90" />

      <div className="relative h-full flex flex-col justify-between px-6 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.75rem)] max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.35em] text-white/70"
        >
          <span>Official Dance Theory</span>
          <span>Tampa · FL</span>
        </motion.div>

        <div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-anton uppercase text-[#f5efe8] text-[22vw] sm:text-[120px] -rotate-[4deg] origin-left drop-shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
          >
            <span className="block">Dance</span>
            <span className="block text-outline pl-[12vw] sm:pl-16">the</span>
            <span className="block">City</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-5 text-sm text-white/80 max-w-xs"
          >
            Urban bachata in Tampa. <span className="text-[#ff6a3d]">What are you here for?</span>
          </motion.p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {choices.map((c, i) => (
            <motion.button
              key={c.page}
              layoutId={`seg-${c.page}`}
              onClick={() => onChoose(c.page)}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75 + i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              whileTap={{ scale: 0.97 }}
              style={{ borderRadius: 24 }}
              className={`group w-full text-left px-6 py-5 flex items-center justify-between ${
                c.page === 'class' ? 'odt-cta odt-sheen' : 'odt-glass'
              }`}
            >
              <span>
                <motion.span layoutId={`seg-label-${c.page}`} className="block font-anton uppercase text-4xl text-white">
                  {c.label}
                </motion.span>
                <span className="block mt-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/75">{c.sub}</span>
              </span>
              <span className="w-11 h-11 rounded-full bg-black/25 border border-white/25 flex items-center justify-center group-hover:rotate-45 transition-transform">
                <ArrowUpRight className="w-5 h-5 text-white" />
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.section>
  );
};
