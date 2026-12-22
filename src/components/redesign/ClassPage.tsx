import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowDown, MapPin } from 'lucide-react';
import { NO_CLASS, noClassThisWeek, PRACTICE_HOUR, PASS_OPTIONS, STUDIO_INFO } from '../../data/danceData';
import { NoClassNote, PassesSection } from './PassesSection';
import { VisitSection, FaqSection } from './InfoSections';
import { OpenHouseBanner } from './OpenHouseBanner';
import soloImg from '../../assets/images/urban/solo.jpg';
import classImg from '../../assets/images/urban/classwide.jpg';
import streaksImg from '../../assets/images/urban/streaks.jpg';

interface ClassPageProps {
  onOpenBooking: (passTypeId?: string, quantity?: number) => void;
  onOpenDropInBooking: (passTypeId: string, classTimes: string[]) => void;
}

const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

const shortTime = (range: string) => range.split('-')[0].replace(':00', '').trim();

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
};

export const ClassPage: React.FC<ClassPageProps> = ({ onOpenBooking, onOpenDropInBooking }) => {
  const heroRef = useRef<HTMLElement>(null);
  const [showBar, setShowBar] = useState(false);

  const cheapest = Math.min(...PASS_OPTIONS.map((p) => p.price));

  // Names and descriptions are Antonio's wording, same as the open house
  // page. Checkout labels come from CLASSES_DATA and are separate.
  const noClass = noClassThisWeek();
  const lineup = [
    { id: 'foundations', time: PRACTICE_HOUR.time, title: 'Bachata Foundations', blurb: 'Beginner level. Start from zero: steps, timing and connection.' },
    { id: 'skills-drills', time: '8:00 PM - 9:00 PM', title: 'Skills & Drills', blurb: 'Sharpen your basics with focused drills.' },
    { id: 'urban-flow', time: '9:00 PM - 10:00 PM', title: 'Urban Flow Partner Work', blurb: 'Intermediate. Put it together with a partner.' },
  ];

  // Sticky "Book a class" bar on phones: shows after the hero scrolls away,
  // hides again once the passes list itself is on screen.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const hero = heroRef.current?.getBoundingClientRect();
      const passes = document.getElementById('passes')?.getBoundingClientRect();
      const pastHero = hero ? hero.bottom < 80 : false;
      const passesOnScreen = passes ? passes.top < window.innerHeight && passes.bottom > 0 : false;
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 900;
      setShowBar(pastHero && !passesOnScreen && !nearEnd);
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
  }, []);

  return (
    <div>
      {/* HERO */}
      <section ref={heroRef} className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden odt-grain">
        <img src={soloImg} alt="" className="absolute inset-0 w-full h-full object-cover object-[30%_center] odt-ken hue-pink" />
        <img src={streaksImg} alt="" className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-30 odt-drift hue-pink" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/10 to-[#070606]" />

        <div className="relative px-5 pb-8 pt-28 max-w-5xl mx-auto w-full">
          <motion.p {...fadeUp} className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#2ee8ff]">
            AI Urbano · Every Wednesday
          </motion.p>
          <motion.h1
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.05 }}
            className="mt-3 font-anton uppercase text-[#f5efe8] text-[19vw] sm:text-[130px] -rotate-[3deg] origin-left"
          >
            <span className="block">Learn</span>
            <span className="block text-outline pl-[10vw] sm:pl-20">Urban</span>
            <span className="block">Bachata</span>
          </motion.h1>
          <motion.p {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="mt-5 text-sm sm:text-base text-white/80 max-w-sm">
            {STUDIO_INFO.name} at {STUDIO_INFO.mallName}, Tampa. No partner needed, everyone rotates.
          </motion.p>

          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.15 }} className="mt-6 flex flex-col sm:flex-row gap-3">
            <button onClick={() => scrollToId('passes')} className="odt-cta odt-sheen rounded-full px-7 h-14 flex items-center justify-center gap-2 text-white font-bold uppercase tracking-wider text-sm">
              Book a class · from ${cheapest} <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => scrollToId('lineup')} className="odt-glass rounded-full px-7 h-14 flex items-center justify-center gap-2 text-white font-semibold text-sm">
              See the lineup <ArrowDown className="w-4 h-4" />
            </button>
          </motion.div>

          {/* Glass time strip */}
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.2 }} className="mt-6 odt-glass rounded-2xl grid grid-cols-3 divide-x divide-white/10">
            {lineup.map((l) => (
              <button key={l.id} onClick={() => scrollToId('lineup')} className="px-3 py-3 text-left">
                <span className="block font-anton text-2xl text-white">{shortTime(l.time)}</span>
                <span className="block text-[10px] leading-tight uppercase tracking-wider text-white/65 mt-1">{l.title}</span>
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="relative px-5 pt-6 max-w-5xl mx-auto"><OpenHouseBanner className="sm:max-w-md" /></div>

      {/* LINEUP */}
      <section id="lineup" className="graffiti-bg px-5 py-16 max-w-5xl mx-auto">
        <motion.div {...fadeUp}>
          <p className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#2ee8ff]">{noClass ? 'Every Wednesday' : "Tonight's floor"}</p>
          <h2 className="mt-2 font-anton uppercase text-6xl sm:text-7xl text-[#f5efe8]">
            Three hours.<br />
            <span className="text-outline">Three ways in.</span>
          </h2>
        </motion.div>

        {noClass && <NoClassNote className="mt-6" />}

        <div className={`mt-8 space-y-3 ${noClass ? 'grayscale opacity-45' : ''}`}>
          {lineup.map((l, i) => (
            <motion.div key={l.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="odt-glass rounded-3xl flex items-center gap-4 p-5">
              <span className="font-anton text-3xl text-[#2ee8ff] w-[4.5rem] shrink-0 whitespace-nowrap">{shortTime(l.time)}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-anton uppercase text-2xl text-white leading-none">{l.title}</span>
                <span className="block mt-2 text-sm text-white/75 leading-relaxed">{l.blurb}</span>
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      <PassesSection onOpenDropInBooking={onOpenDropInBooking} />

      {/* IMAGE BAND */}
      <section className="relative h-[70svh] min-h-[420px] overflow-hidden odt-grain">
        <img src={classImg} alt="Couples dancing urban bachata in class" className="absolute inset-0 w-full h-full object-cover hue-pink" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070606] via-black/30 to-[#070606]/80" />
        <div className="relative h-full flex flex-col justify-end px-5 pb-10 max-w-5xl mx-auto">
          <motion.h2 {...fadeUp} className="font-anton uppercase text-6xl sm:text-8xl text-[#f5efe8] -rotate-[3deg] origin-left">
            Come solo.<br />
            <span className="text-outline">Leave with a crew.</span>
          </motion.h2>
          <motion.p {...fadeUp} className="mt-4 text-sm text-white/80 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#2ee8ff]" /> {STUDIO_INFO.fullAddress}
          </motion.p>
        </div>
      </section>

      <VisitSection />
      <FaqSection />

      {/* Sticky mobile booking bar */}
      <AnimatePresence>
        {showBar && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 inset-x-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] md:hidden"
          >
            <button onClick={() => scrollToId('passes')} className="odt-cta odt-sheen w-full h-14 rounded-full text-white font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2">
              Book a class · from ${cheapest} <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
