import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, User, CalendarDays, Star, Gift, Ticket, MessageCircle, Instagram, ArrowUpRight } from 'lucide-react';
import { STUDIO_INFO } from '../../data/danceData';
import type { SitePage } from './EntryGate';

type ExtraPage = 'schedule' | 'review' | 'referral';

interface GlassHeaderProps {
  active: SitePage | null;
  onSwitch: (page: SitePage) => void;
  onOpenExtra: (page: ExtraPage) => void;
  onLogoClick: () => void;
  onOpenStudentPortal: () => void;
  onOpenSavedPasses: () => void;
}

// Floating glass header. The Social / Class switch in the middle shares
// layoutIds with the entry-screen buttons, so the button a visitor taps on
// the first screen visibly flies up into this switch.
export const GlassHeader: React.FC<GlassHeaderProps> = ({
  active,
  onSwitch,
  onOpenExtra,
  onLogoClick,
  onOpenStudentPortal,
  onOpenSavedPasses,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const close = (fn: () => void) => () => {
    setMenuOpen(false);
    fn();
  };

  const menuItems = [
    { label: 'Full calendar', icon: CalendarDays, onClick: close(() => onOpenExtra('schedule')) },
    { label: 'My passes', icon: Ticket, onClick: close(onOpenSavedPasses) },
    { label: 'Sign in / My account', icon: User, onClick: close(onOpenStudentPortal) },
    { label: 'Refer a friend', icon: Gift, onClick: close(() => onOpenExtra('referral')) },
    { label: 'Reviews', icon: Star, onClick: close(() => onOpenExtra('review')) },
  ];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 px-3 pt-[max(env(safe-area-inset-top),0.6rem)]">
        <nav className="odt-glass-strong max-w-3xl mx-auto h-14 rounded-full pl-4 pr-1.5 flex items-center justify-between gap-2">
          <button onClick={onLogoClick} className="font-anton text-2xl tracking-wide text-white shrink-0" aria-label="Official Dance Theory home">
            ODT<span className="text-[#ff5a2a]">.</span>
          </button>

          {/* Social / Class switch */}
          <div className="relative flex items-center p-1 rounded-full bg-black/40 border border-white/10">
            {(['social', 'class'] as SitePage[]).map((p) => {
              const isActive = active === p;
              return (
                <motion.button
                  key={p}
                  layoutId={`seg-${p}`}
                  onClick={() => onSwitch(p)}
                  style={{ borderRadius: 999 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                  className="relative px-4 sm:px-5 h-9 flex items-center"
                  aria-pressed={isActive}
                >
                  {isActive && (
                    <motion.span
                      layoutId="seg-pill"
                      className="absolute inset-0 rounded-full odt-cta"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <motion.span
                    layoutId={`seg-label-${p}`}
                    className={`relative font-anton uppercase text-lg tracking-wide ${isActive ? 'text-white' : 'text-white/55'}`}
                  >
                    {p === 'class' ? 'Class' : 'Social'}
                  </motion.span>
                </motion.button>
              );
            })}
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-11 h-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white shrink-0"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[45] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="odt-glass-strong absolute top-[calc(max(env(safe-area-inset-top),0.6rem)+4.25rem)] inset-x-3 max-w-3xl mx-auto rounded-3xl p-2"
            >
              {menuItems.map((m) => (
                <button
                  key={m.label}
                  onClick={m.onClick}
                  className="w-full flex items-center justify-between px-4 py-4 rounded-2xl hover:bg-white/5 text-left"
                >
                  <span className="flex items-center gap-3 text-white font-semibold">
                    <m.icon className="w-5 h-5 text-[#ff6a3d]" />
                    {m.label}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-white/40" />
                </button>
              ))}
              <div className="grid grid-cols-2 gap-2 p-2 pt-3 mt-1 border-t border-white/10">
                <a
                  href={STUDIO_INFO.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
                <a
                  href={STUDIO_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-white/5 border border-white/15 text-white text-sm font-semibold"
                >
                  <Instagram className="w-4 h-4" /> Instagram
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
