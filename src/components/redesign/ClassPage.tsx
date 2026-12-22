import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowDown, ChevronDown, MapPin, Users, Ticket, Smartphone } from 'lucide-react';
import { CLASSES_DATA, PRACTICE_HOUR, PASS_OPTIONS, STUDIO_INFO } from '../../data/danceData';
import { PassesSection } from './PassesSection';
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
  const [openId, setOpenId] = useState<string>('');
  const heroRef = useRef<HTMLElement>(null);
  const [showBar, setShowBar] = useState(false);

  const cheapest = Math.min(...PASS_OPTIONS.map((p) => p.price));

  const lineup = [
    {
      id: 'practice',
      time: PRACTICE_HOUR.time,
      title: 'Free Practice Social',
      level: 'Free',
      blurb: PRACTICE_HOUR.note,
      focus: ['Open floor to practice', '10-minute private lessons, $10'],
    },
    ...CLASSES_DATA.map((c) => ({
      id: c.id,
      time: c.time,
      title: c.title,
      level: c.level,
      blurb: c.description,
      focus: c.focus,
    })),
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
              <button key={l.id} onClick={() => { setOpenId(l.id); scrollToId('lineup'); }} className="px-3 py-3 text-left">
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
          <p className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#2ee8ff]">Tonight's floor</p>
          <h2 className="mt-2 font-anton uppercase text-6xl sm:text-7xl text-[#f5efe8]">
            Three hours.<br />
            <span className="text-outline">Three ways in.</span>
          </h2>
        </motion.div>

        <div className="mt-8 space-y-3">
          {lineup.map((l, i) => {
            const isOpen = openId === l.id;
            return (
              <motion.div key={l.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="odt-glass rounded-3xl overflow-hidden">
                <button onClick={() => setOpenId(isOpen ? '' : l.id)} className="w-full flex items-center gap-4 p-5 text-left">
                  <span className="font-anton text-3xl text-[#2ee8ff] w-[4.5rem] shrink-0 whitespace-nowrap">{shortTime(l.time)}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-anton uppercase text-2xl text-white leading-none">{l.title}</span>
                    <span className="mt-2 inline-block text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full border border-white/20 text-white/70">
                      {l.level}
                    </span>
                  </span>
                  <ChevronDown className={`w-5 h-5 text-white/60 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="px-5 pb-5 pl-5 sm:pl-[6.5rem] space-y-3">
                        <p className="text-sm text-white/75 leading-relaxed">{l.blurb}</p>
                        <ul className="space-y-1.5">
                          {l.focus.map((f) => (
                            <li key={f} className="text-sm text-white/85 flex gap-2">
                              <span className="text-[#2ee8ff]">—</span>
                              {f}
                            </li>
                          ))}
                        </ul>
                        <button onClick={() => scrollToId('passes')} className="text-sm font-semibold text-[#2ee8ff] inline-flex items-center gap-1">
                          {l.id === 'practice' ? 'Book a private lesson' : 'Book this class'} <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 pb-6 max-w-5xl mx-auto">
        <motion.h2 {...fadeUp} className="font-anton uppercase text-5xl text-[#f5efe8]">
          Three steps <span className="text-outline">to the floor</span>
        </motion.h2>
        <div className="mt-6 flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
          {[
            { n: '1', icon: Ticket, t: 'Pick a pass', d: 'Drop in for one night or grab a 4-week tier.' },
            { n: '2', icon: Smartphone, t: 'Pay on your phone', d: 'Your ticket lands in your email and on this site.' },
            { n: '3', icon: Users, t: 'Show up & dance', d: 'Show your pass at the door. No partner needed.' },
          ].map((s) => (
            <motion.div key={s.n} {...fadeUp} className="odt-glass rounded-3xl p-5 min-w-[78%] sm:min-w-0 snap-start">
              <div className="flex items-start justify-between">
                <span className="font-anton text-6xl text-white/90">{s.n}</span>
                <s.icon className="w-6 h-6 text-[#2ee8ff]" />
              </div>
              <h3 className="mt-3 font-anton uppercase text-2xl text-white">{s.t}</h3>
              <p className="mt-1 text-sm text-white/70">{s.d}</p>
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
