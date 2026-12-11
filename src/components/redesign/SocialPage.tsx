import React from 'react';
import { motion } from 'motion/react';
import { ArrowDown, MessageCircle } from 'lucide-react';
import { STUDIO_INFO } from '../../data/danceData';
import { BachataLocuraSocialSection } from '../BachataLocuraSocialSection';
import coupleImg from '../../assets/images/urban/couple.jpg';
import streaksImg from '../../assets/images/urban/streaks.jpg';

interface SocialPageProps {
  initialTab?: 'invasion' | 'locura' | 'labnight';
  onOpenBooking: (passTypeId?: string, quantity?: number) => void;
  onGoToClass: () => void;
}

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
};

export const SocialPage: React.FC<SocialPageProps> = ({ initialTab, onOpenBooking, onGoToClass }) => (
  <div>
    <section className="relative min-h-[92svh] flex flex-col justify-end overflow-hidden odt-grain">
      <img src={coupleImg} alt="" className="absolute inset-0 w-full h-full object-cover object-center odt-ken" />
      <img src={streaksImg} alt="" className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-25 odt-drift" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/5 to-[#070606]" />

      <div className="relative px-5 pb-10 pt-28 max-w-5xl mx-auto w-full">
        <motion.p {...fadeUp} className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#ff6a3d]">
          ODT Socials · Tampa
        </motion.p>
        <motion.h1
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.05 }}
          className="mt-3 font-anton uppercase text-[#f5efe8] text-[19vw] sm:text-[130px] -rotate-[3deg] origin-left"
        >
          <span className="block">Nights</span>
          <span className="block text-outline pl-[10vw] sm:pl-20">worth</span>
          <span className="block">dancing</span>
        </motion.h1>
        <motion.p {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="mt-5 text-sm sm:text-base text-white/80 max-w-sm">
          Bachata socials, lab nights and parties. Grab your ticket here, skip the line at the door.
        </motion.p>
        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.15 }} className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => document.getElementById('social')?.scrollIntoView({ behavior: 'smooth' })}
            className="odt-cta odt-sheen rounded-full px-7 h-14 flex items-center justify-center gap-2 text-white font-bold uppercase tracking-wider text-sm"
          >
            Upcoming events <ArrowDown className="w-4 h-4" />
          </button>
          <a
            href={STUDIO_INFO.whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="odt-glass rounded-full px-7 h-14 flex items-center justify-center gap-2 text-white font-semibold text-sm"
          >
            <MessageCircle className="w-4 h-4 text-emerald-300" /> Join the WhatsApp
          </a>
        </motion.div>
      </div>
    </section>

    {/* Existing events + ticket flow, untouched */}
    <BachataLocuraSocialSection hideTitle initialTab={initialTab} onOpenBooking={onOpenBooking} onNavigateToHome={onGoToClass} />

    <section className="px-5 py-14 max-w-5xl mx-auto">
      <motion.div {...fadeUp} className="odt-glass rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <h2 className="font-anton uppercase text-5xl text-[#f5efe8]">
          Want more <span className="text-outline">on the floor?</span>
        </h2>
        <button onClick={onGoToClass} className="odt-cta rounded-full px-7 h-14 text-white font-bold uppercase tracking-wider text-sm shrink-0">
          Take a Wednesday class
        </button>
      </motion.div>
    </section>
  </div>
);
