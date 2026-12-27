import React, { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { EntryGate, SitePage } from './components/redesign/EntryGate';
import { GlassHeader } from './components/redesign/GlassHeader';
import { ClassPage } from './components/redesign/ClassPage';
import { SocialPage } from './components/redesign/SocialPage';
import { SiteFooter as Footer } from './components/redesign/InfoSections';
import { InAppBrowserNotice } from './components/InAppBrowserNotice';
import { TicketPass } from './types';
import { IS_SPLIT, SITE, siteUrl } from './site';

// Everything below downloads only when it is opened, so the Social and Class
// pages stay light on phones.
const loadTicketModal = () => import('./components/TicketModal');
const TicketModal = lazy(() => loadTicketModal().then((m) => ({ default: m.TicketModal })));
const SavedPassesDrawer = lazy(() => import('./components/SavedPassesDrawer').then((m) => ({ default: m.SavedPassesDrawer })));
const StudentPortalModal = lazy(() => import('./components/StudentPortalModal').then((m) => ({ default: m.StudentPortalModal })));
const BachataX1Page = lazy(() => import('./components/BachataX1Page').then((m) => ({ default: m.BachataX1Page })));
const CalendarPage = lazy(() => import('./components/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const ReviewPage = lazy(() => import('./components/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const ReferralProgramSection = lazy(() => import('./components/ReferralProgramSection').then((m) => ({ default: m.ReferralProgramSection })));
const PolicyPage = lazy(() => import('./components/PolicyPage').then((m) => ({ default: m.PolicyPage })));
const ResetPasswordPage = lazy(() => import('./components/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const DigitalPassPage = lazy(() => import('./components/DigitalPassPage').then((m) => ({ default: m.DigitalPassPage })));
const OpenHousePage = lazy(() => import('./components/OpenHousePage').then((m) => ({ default: m.OpenHousePage })));
const AdminCheckIn = lazy(() => import('./components/AdminCheckIn').then((m) => ({ default: m.AdminCheckIn })));
const AdminMembers = lazy(() => import('./components/AdminMembers').then((m) => ({ default: m.AdminMembers })));
const AdminRsvps = lazy(() => import('./components/AdminRsvps').then((m) => ({ default: m.AdminRsvps })));

const Loading = () => (
  <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80" role="status" aria-label="Loading">
    <div className="w-9 h-9 rounded-full border-2 border-white/20 border-t-[#ff2e93] animate-spin" />
  </div>
);

export default function App() {
  // Direct links to a specific social event: officialdancetheory.com/locura
  // (also /invasion and /labnight, or ?event=locura). Opens the Socials
  // page already on that event's tab — handy for Instagram bios, stories,
  // flyers and QR codes. Anything else opens the normal home page.
  const [deepLinkTab] = useState<'invasion' | 'locura' | 'labnight' | null>(() => {
    if (typeof window === 'undefined') return null;
    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase().slice(1);
    const param = (new URLSearchParams(window.location.search).get('event') || '').toLowerCase();
    const key = path || param;
    if (key === 'locura' || key === 'invasion' || key === 'labnight') return key;
    return null;
  });
  // v153 redesign: two main pages (Class = 'home', Social = 'social').
  // A fresh visit to the root URL opens the entry screen (Social / Class
  // buttons); /classes and /socials (and the event deep links above) skip
  // it and open that page directly.
  const pathPage = (): 'home' | 'social' | null => {
    if (SITE === 'classes') return 'home';
    if (SITE === 'socials') return 'social';
    if (typeof window === 'undefined') return null;
    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (path === '/classes' || path === '/class') return 'home';
    if (path === '/socials' || path === '/social') return 'social';
    return null;
  };
  const [currentPage, setCurrentPage] = useState<'home' | 'social' | 'schedule' | 'review' | 'referral' | 'x1'>(() => deepLinkTab ? 'social' : (pathPage() ?? 'home'));
  const [showGate, setShowGate] = useState<boolean>(() => !deepLinkTab && pathPage() === null);
  const [savedPasses, setSavedPasses] = useState<TicketPass[]>([]);
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [bookingPassTypeId, setBookingPassTypeId] = useState<string>('dropin-1');
  const [bookingClassTimes, setBookingClassTimes] = useState<string[]>([]);
  const [bookingQuantity, setBookingQuantity] = useState<number>(1);
  const [isSavedPassesOpen, setIsSavedPassesOpen] = useState<boolean>(false);
  const [isStudentPortalOpen, setIsStudentPortalOpen] = useState<boolean>(false);
  const [isPolicyOpen, setIsPolicyOpen] = useState<boolean>(false);

  // Fetch the checkout quietly once the page has settled, so tapping a buy
  // button opens it right away. A failure here is fine: it loads on tap.
  useEffect(() => {
    if (showGate) return;
    const t = setTimeout(() => { loadTicketModal().catch(() => {}); }, 2500);
    return () => clearTimeout(t);
  }, [showGate]);

  const [activeSection, setActiveSection] = useState<string>('schedule');


  // Load saved passes from localStorage
  useEffect(() => {
    try {
      const localData = localStorage.getItem('urban_bachata_passes');
      if (localData) {
        setSavedPasses(JSON.parse(localData));
      }
    } catch (e) {
      console.error('Failed to load local passes:', e);
    }
  }, []);

  // Capture a referral code from the URL (?ref=CODE) the moment anyone
  // arrives via a referral link, and persist it so it survives normal
  // browsing/navigation around the site even if they don't sign up on
  // this exact page. This is what "the referral information must
  // persist while the new person navigates the site" actually means in
  // practice — it's read again later, at the moment of signup, in
  // TicketModal.tsx / StudentPortalModal.tsx.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref && ref.trim()) {
        localStorage.setItem('ai_urbano_pending_referral_code', ref.trim());
      }
    } catch (e) {
      console.error('Failed to capture referral code:', e);
    }
  }, []);

  // Intersection observer for section tracking
  useEffect(() => {
    if (currentPage !== 'home') return;

    const handleScroll = () => {
      const sections = ['events', 'schedule', 'passes', 'location'];
      const scrollPos = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPage]);

  const handleNavigate = (page: 'home' | 'social' | 'schedule' | 'review' | 'referral' | 'x1', sectionId?: string) => {
    setCurrentPage(page);
    if (page === 'social' || page === 'schedule' || page === 'review' || page === 'referral' || page === 'x1') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (sectionId) {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 50);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Entry screen / header switch. Each choice gets its own browser history
  // entry so the phone's back button returns to the previous screen.
  const goToSitePage = (page: SitePage) => {
    const target = page === 'class' ? 'home' : 'social';
    const site = page === 'class' ? 'classes' : 'socials';
    if (IS_SPLIT && SITE !== site) {
      window.location.href = siteUrl(site);
      return;
    }
    const url = IS_SPLIT ? '/' : page === 'class' ? '/classes' : '/socials';
    if (window.location.pathname !== url) {
      try {
        window.history.pushState({ odtPage: target }, '', url + window.location.search);
      } catch {
        /* some embedded browsers block history changes; the page still switches */
      }
    }
    setShowGate(false);
    setCurrentPage(target);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const onPop = () => {
      const p = pathPage();
      if (p) {
        setShowGate(false);
        setCurrentPage(p);
      } else if (!deepLinkTab) {
        setShowGate(true);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleOpenBooking = (passTypeId: string = 'dropin-1', quantity: number = 1) => {
    setBookingPassTypeId(passTypeId);
    setBookingClassTimes([]);
    setBookingQuantity(quantity);
    setIsBookingOpen(true);
  };

  // Used by the Drop-Ins tier picker, which also captures which specific
  // class hour(s) the customer selected (e.g. ["7:00 PM - 8:00 PM"]).
  const handleOpenDropInBooking = (passTypeId: string, classTimes: string[]) => {
    setBookingPassTypeId(passTypeId);
    setBookingClassTimes(classTimes);
    setBookingQuantity(1);
    setIsBookingOpen(true);
  };

  const handlePassCreated = (newPass: TicketPass) => {
    const updated = [newPass, ...savedPasses];
    setSavedPasses(updated);
    try {
      localStorage.setItem('urban_bachata_passes', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save pass to localStorage:', e);
    }
  };

  const handleRemovePass = (ticketId: string) => {
    const updated = savedPasses.filter(p => p.ticketId !== ticketId);
    setSavedPasses(updated);
    try {
      localStorage.setItem('urban_bachata_passes', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to update localStorage:', e);
    }
  };

  // Private staff tools. Reachable at clean paths (/checkin and /members)
  // and also at the older query-param URLs (/?admin=checkin,
  // /?admin=members) so any existing bookmarks keep working. Both render
  // standalone, skipping the public site's Navbar/Footer/background.
  // NOTE: the clean paths rely on the SPA rewrite in vercel.json — that's
  // what makes typing or refreshing /checkin directly serve the app
  // instead of returning a 404.
  if (typeof window !== 'undefined') {
    const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    const search = window.location.search.toLowerCase();
    if (path === '/checkin' || search.includes('admin=checkin')) {
      return <Suspense fallback={<Loading />}><AdminCheckIn /></Suspense>;
    }
    if (path === '/rsvps' || path === '/rsvp') {
      return <Suspense fallback={<Loading />}><AdminRsvps /></Suspense>;
    }
    if (path === '/openhouse' || path === '/open-house') {
      return <Suspense fallback={<Loading />}><OpenHousePage /></Suspense>;
    }
    if (path === '/members' || search.includes('admin=members')) {
      return <Suspense fallback={<Loading />}><AdminMembers /></Suspense>;
    }
  }

  // Interactive 3D digital pass — reached via the "View Your Digital
  // Pass" link in the confirmation email, at yoursite.com/?ticket=<id>.
  // Renders standalone, same pattern as the admin check-in page above.
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const ticketId = params.get('ticket');
    if (ticketId) {
      return <Suspense fallback={<Loading />}><DigitalPassPage ticketId={ticketId} /></Suspense>;
    }
    // Password reset — reached via the link in the password reset
    // email, at yoursite.com/?reset=<token>.
    const resetToken = params.get('reset');
    if (resetToken) {
      return <Suspense fallback={<Loading />}><ResetPasswordPage token={resetToken} /></Suspense>;
    }
  }

  const sitePage: SitePage | null = currentPage === 'home' ? 'class' : currentPage === 'social' ? 'social' : null;

  return (
    <div className="min-h-screen bg-[#070606] text-slate-100 relative selection:bg-pink-600 selection:text-white overflow-x-hidden">

      {/* Background atmosphere */}
      <div className="fixed inset-0 pointer-events-none z-0 odt-atmosphere" />

      <LayoutGroup>
        <AnimatePresence>
          {!IS_SPLIT && showGate && <EntryGate onChoose={goToSitePage} />}
        </AnimatePresence>

        {!showGate && (
          <GlassHeader
            active={sitePage}
            onSwitch={goToSitePage}
            onOpenExtra={(page) => handleNavigate(page)}
            onLogoClick={() => {
              if (IS_SPLIT) {
                goToSitePage(SITE === 'socials' ? 'social' : 'class');
                return;
              }
              if (deepLinkTab || window.location.pathname === '/') {
                goToSitePage(sitePage ?? 'class');
                return;
              }
              try { window.history.pushState({}, '', '/' + window.location.search); } catch { /* ignore */ }
              setShowGate(true);
            }}
            onOpenStudentPortal={() => setIsStudentPortalOpen(true)}
            onOpenSavedPasses={() => setIsSavedPassesOpen(true)}
          />
        )}
      </LayoutGroup>

      {!showGate && (
        <motion.main
          key={currentPage}
          className="relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
        <Suspense fallback={<div className="min-h-screen" />}>
        {SITE !== 'classes' && currentPage === 'social' ? (
          <div className="min-h-[80vh]">
            <SocialPage
              initialTab={deepLinkTab ?? undefined}
              onOpenBooking={handleOpenBooking}
              onGoToClass={() => goToSitePage('class')}
            />
            <Footer onOpenPolicy={() => setIsPolicyOpen(true)} />
          </div>
        ) : currentPage === 'x1' ? (
          <div className="min-h-[80vh]">
            <BachataX1Page
              onOpenBooking={handleOpenBooking}
            />
            <Footer onOpenPolicy={() => setIsPolicyOpen(true)} />
          </div>
        ) : currentPage === 'schedule' ? (
          <div className="pt-24 min-h-[80vh]">
            <CalendarPage
              onOpenBooking={handleOpenBooking}
              onNavigate={handleNavigate}
            />
            <Footer onOpenPolicy={() => setIsPolicyOpen(true)} />
          </div>
        ) : currentPage === 'review' ? (
          <div className="pt-24 min-h-[80vh]">
            <ReviewPage
              onOpenBooking={handleOpenBooking}
            />
            <Footer onOpenPolicy={() => setIsPolicyOpen(true)} />
          </div>
        ) : currentPage === 'referral' ? (
          <div className="pt-24 min-h-[80vh]">
            <ReferralProgramSection
              onOpenBooking={handleOpenBooking}
              onNavigateHome={() => goToSitePage('class')}
              onOpenStudentPortal={() => setIsStudentPortalOpen(true)}
            />
            <Footer onOpenPolicy={() => setIsPolicyOpen(true)} />
          </div>
        ) : (
          SITE !== 'socials' && <>
            <ClassPage
              onOpenBooking={handleOpenBooking}
              onOpenDropInBooking={handleOpenDropInBooking}
            />
            <Footer onOpenPolicy={() => setIsPolicyOpen(true)} />
          </>
        )}
        </Suspense>
        </motion.main>
      )}

      {/* Digital Pass Ticket Generator Modal */}
      {isBookingOpen && (
        <Suspense fallback={<Loading />}>
          <TicketModal
            isOpen={isBookingOpen}
            onClose={() => setIsBookingOpen(false)}
            initialPassTypeId={bookingPassTypeId}
            initialClassTimes={bookingClassTimes}
            initialQuantity={bookingQuantity}
            onPassCreated={handlePassCreated}
          />
        </Suspense>
      )}

      {/* Saved Passes Drawer */}
      {isSavedPassesOpen && (
        <Suspense fallback={<Loading />}>
          <SavedPassesDrawer
            isOpen={isSavedPassesOpen}
            onClose={() => setIsSavedPassesOpen(false)}
            passes={savedPasses}
            onRemovePass={handleRemovePass}
          />
        </Suspense>
      )}

      {/* Student Account Portal Modal */}
      {isStudentPortalOpen && (
        <Suspense fallback={<Loading />}>
          <StudentPortalModal
            isOpen={isStudentPortalOpen}
            onClose={() => setIsStudentPortalOpen(false)}
            savedPasses={savedPasses}
            onBuyPass={() => {
              goToSitePage('class');
              setTimeout(() => document.getElementById('passes')?.scrollIntoView({ behavior: 'smooth' }), 400);
            }}
          />
        </Suspense>
      )}

      {/* Privacy & Refund Policy overlay — reachable from the footer on
          every page */}
      {isPolicyOpen && (
        <div className="fixed inset-0 z-[60] bg-[#0a0a0c] overflow-y-auto">
          <Suspense fallback={null}><PolicyPage onBack={() => setIsPolicyOpen(false)} /></Suspense>
        </div>
      )}

      {/* Nudge for social-app in-app browsers (Instagram, etc.) where wallet
          checkout misbehaves — prompts opening in a real browser. */}
      <InAppBrowserNotice />

    </div>
  );
}

