import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { OpenHouseBanner } from './OpenHouseBanner';
import alleyImg from '../../assets/images/urban/graffiti-alley.jpg';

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
    { page: 'social', label: 'Social', sub: 'Parties & tickets' },
    { page: 'class', label: 'Class', sub: 'Learn bachata · Wednesdays' },
  ];

  return (
    <motion.section
      key="gate"
      className="fixed inset-0 z-40 overflow-hidden bg-[#070606] odt-grain"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut', delay: 0.15 } }}
    >
      {/* Background: generated graffiti alley */}
      <img src={alleyImg} alt="" className="absolute inset-0 w-full h-full object-cover odt-ken" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/80" />

      <div className="relative h-full flex flex-col px-6 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)] max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.35em] text-white/75"
        >
          <span>Official Dance Theory</span>
          <span>Tampa · FL</span>
        </motion.div>

        {/* Everything important sits in the middle of the screen */}
        <div className="flex-1 flex flex-col justify-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-anton uppercase text-center leading-[0.85]"
          >
            <span className="block text-[9vw] sm:text-5xl text-white tracking-wide">Tampa's home of</span>
            <span className="block text-[25vw] sm:text-[150px] text-[#ff2e93] graffiti-glow -rotate-[3deg]">Bachata</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-4 text-center text-base text-white/85"
          >
            Where do you want to go?
          </motion.p>

          <div className="mt-6 grid grid-cols-1 gap-3">
            {choices.map((c, i) => (
              <motion.button
                key={c.page}
                layoutId={`seg-${c.page}`}
                onClick={() => onChoose(c.page)}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.12, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                whileTap={{ scale: 0.97 }}
                style={{ borderRadius: 24 }}
                className={`group w-full text-left px-6 py-5 flex items-center justify-between ${
                  c.page === 'social' ? 'odt-cta odt-sheen' : 'odt-glass'
                }`}
              >
                <span>
                  <motion.span layoutId={`seg-label-${c.page}`} className="block font-anton uppercase text-4xl text-white">
                    {c.label}
                  </motion.span>
                  <span className="block mt-1 text-sm text-white/85">{c.sub}</span>
                </span>
                <span className="w-12 h-12 rounded-full bg-black/25 border border-white/25 flex items-center justify-center group-hover:rotate-45 transition-transform">
                  <ArrowUpRight className="w-5 h-5 text-white" />
                </span>
              </motion.button>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.84, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <OpenHouseBanner />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
