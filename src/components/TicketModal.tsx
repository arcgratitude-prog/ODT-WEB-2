import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, Calendar, MapPin, Download, QrCode, Ticket, ShieldCheck, User, Mail, Phone, ArrowRight, Lock, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CYCLE, PASS_OPTIONS, SOCIAL_PASS_OPTION, SOCIAL_PASS_DOOR_OPTION, BACHATA_INVASION_PASS_OPTION, BOOT_CAMP_PASS_OPTION, LAB_NIGHT_PASS_OPTION, PRIVATE_LESSON_PASS_OPTION, X1_MONTHLY_PASS_OPTION, X1_DROPIN_PASS_OPTION, STUDIO_INFO } from '../data/danceData';
import { TicketPass, CheckoutTheme } from '../types';
import { getEventEndsAtISO } from '../utils/eventSchedule';
import { CustomStripeCheckout, getStripe } from './CustomStripeCheckout';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPassTypeId?: string;
  initialClassTimes?: string[];
  initialQuantity?: number;
  onPassCreated: (pass: TicketPass) => void;
}

// Checkout theme — matches whatever section the customer is booking from,
// instead of always showing the same red. Weekly classes/tiers/drop-ins
// keep the site's red accent; the two social events get their own colors.
// What to show for "classes included" when the customer didn't pick
// specific class times (only tiers requiring 1-2 picks collect those —
// see TRACK_PICK_COUNTS in PricingSection.tsx). A bare "12 Class
// Session(s)" reads like a countdown rather than what it actually is:
// full, unlimited access to every class each week. Only the Unlimited
// tier and any pass explicitly needing no picks gets this framing —
// specific drop-in counts (e.g. "3 Class Session(s)") still make sense
// as a literal count since those really are a fixed number of visits.
const getClassesIncludedLabel = (passOption: { id: string; classesCount: number }, classTimes: string[]): string => {
  if (classTimes.length > 0) return classTimes.join(', ');
  return `${passOption.classesCount} Class Session(s)`;
};

// The real date/time for whatever was actually purchased — this used to
// be a single hardcoded string ("Wednesday, August 5th...") applied to
// EVERY pass regardless of what it was for, meaning a customer buying
// Bachata Locura would get a ticket saying August 5th at 7-10 PM, which
// is neither the right date nor the right time for that event. Update
// the Locura/Invasion dates here if they ever change — same values used
// in BachataLocuraSocialSection.tsx, danceData.ts, and api/lib/notify.js.
const getEventDateLabel = (passName: string): string => {
  if (/Locura/i.test(passName)) return 'Sunday, November 22nd (4:00 PM - 9:00 PM)';
  if (/Boot Camp/i.test(passName)) return 'Sunday, November 22nd (1:30 PM - 3:30 PM)';
  if (/Lab Night/i.test(passName)) return 'Every 3rd Friday of the Month (7:00 PM - 10:30 PM)';
  if (/Invasion/i.test(passName)) return 'Friday, December 18th (8:00 PM - 1:00 AM)';
  if (/Private Lesson/i.test(passName)) return 'Wednesday, 7:00 PM - 8:00 PM (Your Slot Is Listed Below)';
  if (/X1/i.test(passName)) return 'Private Session — Scheduled Directly With Albina & Antonio';
  if (/6-Week Cycle/i.test(passName)) return `Wednesdays, ${CYCLE.dates} (See Your Class Times Below)`;
  // Weekly Tiers and class drop-ins: recurring, not a single calendar date.
  return 'Every Wednesday (See Your Selected Class Time Below)';
};

const getCheckoutTheme = (passId: string): CheckoutTheme => {
  if (passId.startsWith('social-invasion')) return 'fuchsia'; // Bachata Invasion
  if (passId.startsWith('social-presale')) return 'silver'; // Bachata Locura
  if (passId.startsWith('social-locura-door')) return 'silver'; // Bachata Locura — regular price
  if (passId.startsWith('x1-')) return 'silver'; // Bachata X1 — closest match to its black/white look
  return 'red'; // weekly tiers, drop-ins, open house, 4-week cycle
};

const THEME_CLASSES: Record<CheckoutTheme, {
  badgeBorder: string;
  badgeText: string;
  cardBorder: string;
  chipBg: string;
  chipText: string;
  chipBorder: string;
  priceText: string;
  focusBorder: string;
  btnShadow: string;
  btnGradient: string;
  btnBorder: string;
  ticketBorder: string;
  ticketAccent: string;
}> = {
  red: {
    badgeBorder: 'border-red-500/30',
    badgeText: 'text-red-400',
    cardBorder: 'border-red-500/40',
    chipBg: 'bg-red-500/20',
    chipText: 'text-red-400',
    chipBorder: 'border-red-500/30',
    priceText: 'text-red-400',
    focusBorder: 'focus:border-red-500',
    btnShadow: 'shadow-red-600/40',
    btnGradient: 'bg-gradient-to-br from-red-600 to-slate-950 hover:from-red-500 hover:to-slate-900',
    btnBorder: 'border-red-300/50',
    ticketBorder: 'border-red-500/40',
    ticketAccent: 'text-red-400',
  },
  fuchsia: {
    badgeBorder: 'border-fuchsia-500/40',
    badgeText: 'text-fuchsia-400',
    cardBorder: 'border-fuchsia-500/40',
    chipBg: 'bg-fuchsia-500/20',
    chipText: 'text-fuchsia-300',
    chipBorder: 'border-fuchsia-500/30',
    priceText: 'text-fuchsia-400',
    focusBorder: 'focus:border-fuchsia-500',
    btnShadow: 'shadow-fuchsia-600/40',
    btnGradient: 'bg-gradient-to-br from-fuchsia-600 to-purple-950 hover:from-fuchsia-500 hover:to-purple-900',
    btnBorder: 'border-fuchsia-300/50',
    ticketBorder: 'border-fuchsia-500/40',
    ticketAccent: 'text-fuchsia-400',
  },
  silver: {
    badgeBorder: 'border-slate-300/40',
    badgeText: 'text-slate-200',
    cardBorder: 'border-slate-300/40',
    chipBg: 'bg-slate-300/20',
    chipText: 'text-slate-200',
    chipBorder: 'border-slate-300/30',
    priceText: 'text-slate-100',
    focusBorder: 'focus:border-slate-300',
    btnShadow: 'shadow-slate-400/30',
    btnGradient: 'bg-gradient-to-br from-slate-400 to-slate-950 hover:from-slate-300 hover:to-slate-900',
    btnBorder: 'border-slate-200/60',
    ticketBorder: 'border-slate-300/40',
    ticketAccent: 'text-slate-200',
  },
};

export const TicketModal: React.FC<TicketModalProps> = ({
  isOpen,
  onClose,
  initialPassTypeId = 'dropin-1',
  initialClassTimes = [],
  initialQuantity = 1,
  onPassCreated
}) => {
  const [selectedPassId, setSelectedPassId] = useState<string>(initialPassTypeId);
  const [quantity, setQuantity] = useState<number>(Math.max(1, initialQuantity));
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountError, setAccountError] = useState<string | null>(null);
  const [isCheckingAccount, setIsCheckingAccount] = useState(false);
  const [isClaimingDiscount, setIsClaimingDiscount] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [memberSessionToken, setMemberSessionToken] = useState('');
  const [discountConfirmed, setDiscountConfirmed] = useState<boolean | null>(null);
  // Set whenever a valid logged-in member session is found on this
  // device (see the reset effect below) — used to (a) pre-fill contact
  // info so a logged-in person never has to retype their own name/email,
  // and (b) skip the "create a password" step for a Tier purchase, since
  // an account with a valid session already exists; the webhook matches
  // the purchase to it by email regardless. Independent of the discount
  // flow, which additionally requires the pass to be discount-eligible.
  const [loggedInMember, setLoggedInMember] = useState<{ email: string; sessionToken: string } | null>(null);
  // The REAL total once the server confirms it — used to correct the
  // summary card's price the moment it's known, whether that's because
  // of a member discount, sales tax, or both. Previously this only got
  // shown when a discount applied, which meant tax on a NON-discounted
  // Invasion/Locura purchase never showed up anywhere on screen.
  const [confirmedTotalDollars, setConfirmedTotalDollars] = useState<number | null>(null);
  // The tax portion specifically, once known — used for the small "+
  // tax" subheading near the price. 0/null for a non-taxable pass.
  const [confirmedTaxDollars, setConfirmedTaxDollars] = useState<number | null>(null);
  // Why the discount wasn't applied, when it wasn't — lets the banner
  // below give an accurate reason ("already used for this event") instead
  // of a generic message that would wrongly suggest a wrong password.
  const [discountDeniedReason, setDiscountDeniedReason] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedPass, setGeneratedPass] = useState<TicketPass | null>(null);
  // Paid passes need a name + email up front too — Stripe alone doesn't
  // guarantee we get this from a card payment, only from wallet payments.
  const [contactConfirmed, setContactConfirmed] = useState(false);
  const ticketIdRef = React.useRef(`UB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`);

  useEffect(() => {
    if (initialPassTypeId) {
      setSelectedPassId(initialPassTypeId);
      setGeneratedPass(null);
    }
  }, [initialPassTypeId]);

  // Reset the contact form each time the modal is freshly opened, and mint
  // a fresh ticket ID so the webhook can't collide with a previous attempt.
  useEffect(() => {
    if (isOpen) {
      getStripe(); // start loading Stripe while they fill in their info
      setContactConfirmed(false);
      setQuantity(Math.max(1, initialQuantity));
      setPassword('');
      setConfirmPassword('');
      setAccountError(null);
      setIsClaimingDiscount(false);
      setMemberEmail('');
      setMemberPassword('');
      setMemberSessionToken('');
      setDiscountConfirmed(null);
      setConfirmedTotalDollars(null);
      setConfirmedTaxDollars(null);
      setDiscountDeniedReason(null);
      setLoggedInMember(null);

      // If they're already logged into the Member Portal on this device,
      // read that session once and reuse it two ways below: always
      // pre-fill their contact info (nobody re-types their own name and
      // email just because they're already logged in), and — only when
      // this pass is discount-eligible and they're an active member —
      // auto-apply the member discount, same as before. This uses the
      // session token issued at login (see api/member-login.js),
      // verified server-side in api/create-payment-intent.js, never the
      // password itself.
      try {
        const storedUser = localStorage.getItem('ai_urbano_member_user');
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          if (parsed?.email && parsed?.sessionToken) {
            setLoggedInMember({ email: parsed.email, sessionToken: parsed.sessionToken });
            setName(parsed.name || '');
            setEmail(parsed.email);
            setPhone(parsed.phone || '');

            // Discount auto-claim — only relevant for the two social
            // events; attempting this for a Tier/drop-in purchase would
            // just come back "not applied" and show a confusing message
            // for a discount nobody was trying to use.
            if (isDiscountEligible && parsed?.isActive) {
              setIsClaimingDiscount(true);
              setMemberEmail(parsed.email);
              setMemberSessionToken(parsed.sessionToken);
            }
          }
        }
      } catch {
        // Corrupt/missing local session — just skip the pre-fill silently.
      }

      ticketIdRef.current = `UB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const allAvailablePasses = [BACHATA_INVASION_PASS_OPTION, SOCIAL_PASS_OPTION, SOCIAL_PASS_DOOR_OPTION, BOOT_CAMP_PASS_OPTION, LAB_NIGHT_PASS_OPTION, PRIVATE_LESSON_PASS_OPTION, X1_MONTHLY_PASS_OPTION, X1_DROPIN_PASS_OPTION, ...PASS_OPTIONS];
  const currentPassOption = allAvailablePasses.find(p => p.id === selectedPassId) || PASS_OPTIONS[0];
  const isPaidPass = currentPassOption.price > 0;
  const theme = THEME_CLASSES[getCheckoutTheme(currentPassOption.id)];
  // Buying more than one only makes sense for the two social events right
  // now (a "party of 3" is a real thing for Invasion/Locura; buying 3 of
  // the same weekly class tier isn't). Everything else stays locked to 1.
  // Buying more than one makes sense for Invasion/Locura (a "party of N")
  // and now also the weekly tiers — e.g. a couple signing up for the same
  // Tier 2 track together. Drop-ins aren't included here since those
  // already have their own 1/2/3-class-count picker in PricingSection.
  const QUANTITY_ELIGIBLE_IDS = ['social-invasion-10', 'social-presale', 'social-locura-door', 'track-skills', 'track-urbanflow', 'x1-dropin', 'x1-monthly'];
  const canPickQuantity = QUANTITY_ELIGIBLE_IDS.includes(currentPassOption.id);
  const effectiveQuantity = canPickQuantity ? quantity : 1;
  const totalPrice = currentPassOption.price * effectiveQuantity;
  // What the summary card actually shows: the real server-confirmed total
  // once a member discount has been confirmed, otherwise the plain
  // undiscounted total. Without this the card was stuck showing the full
  // price forever — the small "✓ Member discount applied" banner would
  // appear below it, but the dollar amount right above it never moved,
  // which is exactly what looked like "the discount doesn't appear."
  // Once the server has responded (for ANY paid Invasion/Locura
  // purchase, member or not), confirmedTotalDollars holds the real
  // total — tax included, discount included if it applied. Previously
  // this was gated on discountConfirmed being true, which meant a
  // NON-member buying a taxable pass never saw tax reflected here at
  // all; the price would sit on the plain pre-tax number forever.
  const displayTotal = confirmedTotalDollars !== null ? confirmedTotalDollars : totalPrice;
  // Real weekly Tiers only — not drop-ins, not X1 (a separate program
  // that happens to share the same underlying "type" value).
  const isTierPass = ['cycle-1', 'cycle-2', 'cycle-3', 'track-skills', 'track-urbanflow'].includes(currentPassOption.id);
  // Active-member 20% discount is offered on the three ticketed Locura-
  // weekend events (Invasion, Locura, Boot Camp) — matches the actual
  // server-side check in create-payment-intent.js.
  const isDiscountEligible = ['social-invasion-10', 'social-presale', 'social-locura-door', 'social-bootcamp'].includes(currentPassOption.id);
  // Florida sales tax — PAUSED as of Sept 20, 2026 (see
  // api/_lib/priceCatalog.js for why and how to turn it back on for the
  // next social). This stays false-for-everyone until that file's
  // TAXABLE_PASS_NAMES set has entries in it again — matches the
  // server-side source of truth rather than assuming.
  const isTaxablePass = false;
  // True when the email currently in the form still matches an active
  // logged-in session on this device — used to skip the "create a
  // password" step for a Tier purchase (the account already exists) and
  // to show a simpler message instead. If they edit the email to buy for
  // someone else, this correctly goes back to false, and the normal
  // signup/password flow applies to that different account.
  const isRenewingAsLoggedInMember =
    !!loggedInMember && email.trim().toLowerCase() === loggedInMember.email.toLowerCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      const ticketId = ticketIdRef.current;

      const newPass: TicketPass = {
        ticketId,
        userName: name,
        userEmail: email,
        userPhone: phone || 'N/A',
        passName: currentPassOption.name,
        passType: currentPassOption.type,
        price: totalPrice,
        classesIncluded: getClassesIncludedLabel(currentPassOption, initialClassTimes),
        eventDate: getEventDateLabel(currentPassOption.name),
        eventEndsAt: getEventEndsAtISO(currentPassOption.name),
        location: 'Dance Factory - WestShore Plaza Mall, Tampa, FL',
        purchaseTimestamp: Date.now(),
        status: 'CONFIRMED',
        qrCodeSeed: ticketId
      };

      setGeneratedPass(newPass);
      onPassCreated(newPass);
      setIsSubmitting(false);
    }, 600);
  };

  const handlePaymentSuccess = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    const ticketId = ticketIdRef.current;

    const newPass: TicketPass = {
      ticketId,
      userName: name.trim() || 'Valued Dancer',
      userEmail: email.trim() || 'N/A',
      userPhone: phone.trim() || 'N/A',
      passName: currentPassOption.name,
      passType: currentPassOption.type,
      price: totalPrice,
      classesIncluded: getClassesIncludedLabel(currentPassOption, initialClassTimes),
      eventDate: getEventDateLabel(currentPassOption.name),
      eventEndsAt: getEventEndsAtISO(currentPassOption.name),
      location: 'Dance Factory - WestShore Plaza Mall, Tampa, FL',
      purchaseTimestamp: Date.now(),
      status: 'CONFIRMED',
      qrCodeSeed: ticketId
    };

    setGeneratedPass(newPass);
    onPassCreated(newPass);
  };

  const calendarUrl = generatedPass ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Urban Bachata Class @ Dance Factory')}&details=${encodeURIComponent(`Pass ID: ${generatedPass.ticketId}\nPass: ${generatedPass.passName}\nClasses: ${generatedPass.classesIncluded}`)}&location=${encodeURIComponent(STUDIO_INFO.fullAddress)}` : '#';

  // Contact step submit (paid passes). Same rules as before: tier passes
  // create or confirm the member account before payment opens.
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setAccountError(null);

    if (isTierPass && !isRenewingAsLoggedInMember) {
      if (password.length < 6) {
        setAccountError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAccountError('Passwords do not match.');
        return;
      }
      setIsCheckingAccount(true);
      try {
        const pendingReferralCode = localStorage.getItem('ai_urbano_pending_referral_code');
        const res = await fetch('/api/member-signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password, referralCode: pendingReferralCode || undefined }),
        });
        const data = await res.json();
        if (!res.ok) {
          setAccountError(data.error || 'Could not create your account. Please try again.');
          setIsCheckingAccount(false);
          return;
        }
        if (data.isNewAccount) {
          localStorage.removeItem('ai_urbano_pending_referral_code');
        }
      } catch {
        setAccountError('Could not reach the server. Check your connection and try again.');
        setIsCheckingAccount(false);
        return;
      }
      setIsCheckingAccount(false);
    }

    setContactConfirmed(true);
  };

  const step = generatedPass ? 3 : isPaidPass && contactConfirmed ? 2 : 1;
  const inputCls = 'w-full h-14 px-4 rounded-2xl bg-white/[0.06] border border-white/12 text-white text-base placeholder:text-white/30 focus:outline-none focus:border-[#ff2e93] transition-colors';
  const labelCls = 'block text-xs text-white/60 mb-1.5';

  const contactFields = (
    <>
      <div>
        <label className={labelCls}>Full name</label>
        <input type="text" required autoComplete="name" placeholder="Alex Rivera" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Email (your ticket goes here)</label>
        <input type="email" required autoComplete="email" inputMode="email" placeholder="alex@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Phone (optional)</label>
        <input type="tel" autoComplete="tel" inputMode="tel" placeholder="(813) 555-0199" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/80 animate-fade-in" onClick={() => { if (!contactConfirmed) onClose(); }}>
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative w-full sm:max-w-md odt-glass-strong rounded-t-[32px] sm:rounded-[32px] max-h-[92svh] overflow-y-auto overscroll-contain pb-[max(env(safe-area-inset-bottom),1.25rem)] animate-scale-up"
      >
        {/* Sheet header */}
        <div className="sticky top-0 z-10 bg-[#0e0c0c] px-5 pt-3 pb-4 border-b border-white/10">
          <div className="mx-auto w-10 h-1.5 rounded-full bg-white/20 sm:hidden" />
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3].map((n) => (
                <span key={n} className={`h-1.5 rounded-full transition-all ${n <= step ? 'w-7 bg-[#ff2e93]' : 'w-3 bg-white/20'}`} />
              ))}
              <span className="ml-2 text-xs text-white/55">
                {step === 1 ? 'Your info' : step === 2 ? 'Payment' : 'Done'}
              </span>
            </div>
            <button onClick={onClose} aria-label="Close" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-5 pt-5">
        {!generatedPass ? (
          <div className="space-y-5">
            {/* What you're buying */}
            <div className="rounded-3xl p-5 bg-gradient-to-br from-[#ff2e93]/20 via-[#e5262b]/10 to-transparent border border-[#ff2e93]/30">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-anton uppercase text-3xl text-white leading-none">
                    {currentPassOption.name.replace(/ - Regular Price$/, '')}{effectiveQuantity > 1 ? ` × ${effectiveQuantity}` : ''}
                  </h3>
                  <p className="mt-2 text-sm text-white/65">{currentPassOption.tagline}</p>
                </div>
                <div className="text-right shrink-0">
                  {displayTotal < totalPrice && <div className="text-sm text-white/40 line-through">${totalPrice}</div>}
                  <div className="font-anton text-4xl text-white">{displayTotal === 0 ? 'FREE' : `$${displayTotal}`}</div>
                </div>
              </div>

              {initialClassTimes.length > 0 && (
                <div className="mt-4 space-y-1">
                  {initialClassTimes.map((t, idx) => (
                    <p key={idx} className="text-sm font-semibold text-white">{t}</p>
                  ))}
                </div>
              )}

              {canPickQuantity && !contactConfirmed && (
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-white/70">How many?</span>
                  <div className="flex items-center gap-1 rounded-full bg-black/30 border border-white/10 p-1">
                    <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="One less" className="w-10 h-10 rounded-full bg-white/10 text-white text-xl disabled:opacity-30">
                      &minus;
                    </button>
                    <span className="w-8 text-center font-anton text-2xl text-white">{quantity}</span>
                    <button type="button" onClick={() => setQuantity((q) => Math.min(6, q + 1))} disabled={quantity >= 6} aria-label="One more" className="w-10 h-10 rounded-full bg-white/10 text-white text-xl disabled:opacity-30">
                      +
                    </button>
                  </div>
                </div>
              )}
              {effectiveQuantity > 1 && <p className="mt-2 text-xs text-white/50">${currentPassOption.price} each</p>}
            </div>

            {isPaidPass ? (
              contactConfirmed ? (
                <>
                  {isDiscountEligible && discountConfirmed !== null && (
                    <div className={`p-3 rounded-2xl border text-center text-sm font-semibold ${discountConfirmed ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'}`}>
                      {discountConfirmed
                        ? 'Member discount applied to 1 ticket'
                        : discountDeniedReason === 'already_used'
                        ? "You've already used your member discount for this event"
                        : 'Discount not applied. Check your email and password.'}
                    </div>
                  )}
                  <button type="button" onClick={() => setContactConfirmed(false)} className="text-sm text-white/60 underline underline-offset-2">
                    Edit my info ({email})
                  </button>
                  <CustomStripeCheckout
                    passName={currentPassOption.name}
                    priceInDollars={totalPrice}
                    originalPriceInDollars={totalPrice}
                    onSuccess={handlePaymentSuccess}
                    passType={currentPassOption.type}
                    customerName={name}
                    customerEmail={email}
                    customerPhone={phone}
                    memberEmail={isClaimingDiscount ? memberEmail : undefined}
                    memberPassword={isClaimingDiscount ? memberPassword : undefined}
                    memberSessionToken={isClaimingDiscount ? memberSessionToken : undefined}
                    onDiscountResult={(applied, finalTotalDollars, deniedReason, _subtotalDollars, taxDollars) => {
                      setDiscountConfirmed(applied);
                      setConfirmedTotalDollars(typeof finalTotalDollars === 'number' ? finalTotalDollars : null);
                      setConfirmedTaxDollars(typeof taxDollars === 'number' ? taxDollars : null);
                      setDiscountDeniedReason(deniedReason ?? null);
                    }}
                    classesIncluded={getClassesIncludedLabel(currentPassOption, initialClassTimes)}
                    ticketId={ticketIdRef.current}
                    quantity={effectiveQuantity}
                    theme={getCheckoutTheme(currentPassOption.id)}
                  />
                </>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  {isRenewingAsLoggedInMember && (
                    <p className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
                      Signed in as <span className="font-semibold">{loggedInMember?.email}</span>. Your info is filled in.
                    </p>
                  )}

                  {contactFields}

                  {isDiscountEligible && (
                    <div className="rounded-2xl border border-white/12 p-4 space-y-3">
                      {memberSessionToken ? (
                        <p className="text-sm text-emerald-300">Signed in as a member. Your 20% discount applies to 1 ticket.</p>
                      ) : (
                        <>
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isClaimingDiscount}
                              onChange={(e) => {
                                setIsClaimingDiscount(e.target.checked);
                                setDiscountConfirmed(null);
                                setConfirmedTotalDollars(null);
                                setConfirmedTaxDollars(null);
                                setDiscountDeniedReason(null);
                              }}
                              className="w-5 h-5 rounded accent-[#ff2e93]"
                            />
                            <span className="text-sm text-white">I'm a tier member, use my 20% off</span>
                          </label>
                          {isClaimingDiscount && (
                            <>
                              <p className="text-xs text-white/50">Works on one ticket per event.</p>
                              <input type="email" autoComplete="email" placeholder="Member email" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} className={inputCls} />
                              <input type="password" autoComplete="current-password" placeholder="Member password" value={memberPassword} onChange={(e) => setMemberPassword(e.target.value)} className={inputCls} />
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {isTierPass && (
                    isRenewingAsLoggedInMember ? (
                      <p className="text-sm text-emerald-300">Renewing on your account. No new password needed.</p>
                    ) : (
                      <div className="space-y-4">
                        <p className="text-sm text-white/65">
                          Your pass comes with a member account so we can track your weeks and perks. Set a password, or use your existing one to renew.
                        </p>
                        <div>
                          <label className={labelCls}>Password</label>
                          <input type="password" required minLength={6} autoComplete="new-password" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
                        </div>
                        <div>
                          <label className={labelCls}>Confirm password</label>
                          <input type="password" required minLength={6} autoComplete="new-password" placeholder="Type it again" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputCls} />
                        </div>
                      </div>
                    )
                  )}

                  {accountError && (
                    <p className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-sm text-red-300 flex gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {accountError}
                    </p>
                  )}

                  <button type="submit" disabled={isCheckingAccount} className="w-full h-14 rounded-2xl odt-cta odt-sheen text-white font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 disabled:opacity-60">
                    {isCheckingAccount ? 'Setting up your account…' : (<>Continue to payment <ArrowRight className="w-4 h-4" /></>)}
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {contactFields}
                <button type="submit" disabled={isSubmitting} className="w-full h-14 rounded-2xl odt-cta text-white font-bold uppercase tracking-wider text-sm">
                  {isSubmitting ? 'Making your ticket…' : 'Get my free ticket'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Confirmation (free passes; paid passes confirm inside checkout first) */
          <div className="space-y-5 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="font-anton uppercase text-4xl text-white">You're in</h3>
            <p className="text-sm text-white/65">Your ticket is saved here and sent to {generatedPass.userEmail}.</p>

            <div className="text-left rounded-3xl overflow-hidden border border-white/12">
              <div className="odt-cta px-5 py-4">
                <p className="text-xs text-white/80">Ticket {generatedPass.ticketId}</p>
                <p className="font-anton uppercase text-2xl text-white leading-tight">{generatedPass.passName}</p>
              </div>
              <div className="bg-black/40 p-5 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-white/50">Name</p>
                  <p className="text-white font-semibold">{generatedPass.userName}</p>
                </div>
                <div>
                  <p className="text-xs text-white/50">Paid</p>
                  <p className="text-white font-semibold">{generatedPass.price === 0 ? 'Free' : `$${generatedPass.price}`}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-white/50">For</p>
                  <p className="text-white font-semibold">{generatedPass.classesIncluded}</p>
                </div>
                <div className="col-span-2 flex flex-col items-center pt-3 border-t border-white/10">
                  <div className="p-3 bg-white rounded-2xl">
                    <QrCode className="w-24 h-24 text-black" />
                  </div>
                  <p className="mt-2 text-xs text-white/50">Show this at the door</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="h-14 rounded-2xl bg-white/10 border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" /> Add to calendar
              </a>
              <button onClick={onClose} className="h-14 rounded-2xl odt-cta text-white font-bold uppercase tracking-wider text-sm">
                Done
              </button>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
