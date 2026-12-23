import React, { useEffect, useState } from 'react';
import { initMetaPixel, trackLead } from '../utils/metaPixel';

// Standalone RSVP page for the free AI Urbano Open House.
// Lives at officialdancetheory.com/openhouse (flyer QR points here).

const RED = '#d7192a';
const anton: React.CSSProperties = { fontFamily: "'Anton', Impact, 'Arial Narrow', sans-serif", letterSpacing: '0.02em' };

const DETAILS: { label: string; value: string; sub?: string }[] = [
  { label: 'When', value: 'Wed, Jan 13', sub: '7 – 10 PM' },
  { label: 'Where', value: 'Dance Factory', sub: 'Westshore Plaza Mall, Tampa' },
  { label: 'Price', value: 'Free', sub: 'Just RSVP' },
];

const NIGHT = [
  { t: 'Bachata Foundations', d: 'Beginner level. Start from zero: steps, timing and connection.' },
  { t: 'Skills & Drills', d: 'Sharpen your basics with focused drills.' },
  { t: 'Urban Flow Partner Work', d: 'Intermediate. Put it together with a partner.' },
  { t: 'Mini Social', d: 'Dance what you learned to close out the night.' },
];

const SHARE_URL = 'https://officialdancetheory.com/openhouse';
const SHARE_TEXT = 'Free Bachata Open House with AI Urbano, Wed Jan 13, 7-10 PM at Dance Factory (Westshore Plaza). Come with me!';

function ShareButton({ dark }: { dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'AI Urbano Bachata Open House', text: SHARE_TEXT, url: SHARE_URL });
        return;
      }
    } catch { return; }
    try {
      await navigator.clipboard.writeText(`${SHARE_TEXT} ${SHARE_URL}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `sms:?&body=${encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`)}`;
    }
  };
  return (
    <button type="button" onClick={share} className={`w-full rounded-xl border-2 py-3.5 text-[17px] font-semibold ${dark ? 'border-white text-white' : 'border-neutral-900 text-neutral-900'}`}>
      {copied ? 'Link copied! Paste it anywhere' : 'Share with a friend or partner'}
    </button>
  );
}

export function OpenHousePage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  useEffect(() => { initMetaPixel(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email.');
    setStatus('sending');
    try {
      const r = await fetch('/api/openhouse-rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, website }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setStatus('done');
      // Count new RSVPs only: not repeat sign-ups, not the bot trap.
      if (!data.already && !website) trackLead('Open House RSVP');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  const input = 'w-full rounded-xl bg-white border-2 border-neutral-300 px-4 py-3.5 text-[17px] text-neutral-900 placeholder-neutral-400 outline-none focus:border-[#d7192a] transition-colors';

  return (
    <div className="min-h-screen bg-[#ececec] text-neutral-900" style={{ fontFamily: "'Inter', -apple-system, system-ui, sans-serif" }}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&display=swap" />

      {/* Hero: the flyer artwork */}
      <header className="relative mx-auto max-w-[560px]">
        <div className="bg-[#d9d9d9] px-5 pt-8 pb-4 text-center">
          <div style={anton} className="text-[15px] uppercase tracking-[0.25em] text-neutral-700">
            <a href="https://instagram.com/ai.urbano" target="_blank" rel="noreferrer">AI Urbano</a> presents
          </div>
          <h1 style={anton} className="mt-2 text-[58px] sm:text-[72px] leading-[0.9] uppercase text-neutral-900">Bachata<br /><span style={{ color: RED }}>Open House</span></h1>
          <div style={anton} className="mt-3 text-[20px] uppercase text-neutral-900">Wed Jan 13 · 7–10 PM · Free</div>
        </div>
        <img src="/openhouse/hero.jpg" alt="Albina and Isaac of AI Urbano" className="block w-full" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#ececec] to-transparent" />
      </header>

      <main className="mx-auto max-w-[560px] px-5 pb-16 -mt-6 relative">
        <h2 style={{ ...anton, color: RED }} className="text-[44px] leading-[0.95] uppercase">New year.<br />New moves.</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-neutral-700">
          A free Bachata night for first-timers to dancers ready to level up. Three classes, from beginner to intermediate, and a mini social to close it out.
        </p>

        {/* Key details */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          {DETAILS.map((d) => (
            <div key={d.label} className="rounded-2xl bg-neutral-900 text-white p-3.5">
              <div className="text-[11px] uppercase tracking-[0.14em] text-neutral-400">{d.label}</div>
              <div style={anton} className="mt-1 text-[22px] leading-none uppercase">{d.value}</div>
              {d.sub && <div className="mt-1.5 text-[12.5px] leading-snug text-neutral-300">{d.sub}</div>}
            </div>
          ))}
        </div>

        {/* Open house exclusive */}
        <div className="mt-6 rounded-2xl p-4 text-white" style={{ background: RED }}>
          <div style={anton} className="text-[22px] uppercase leading-tight">Open house exclusive</div>
          <p className="mt-1.5 text-[15.5px] leading-snug">
            Discounted prices on our 6-week class cycles are only available at the open house. Come Jan 13 to get yours.
          </p>
        </div>

        {/* RSVP */}
        <section id="rsvp" className="mt-8 rounded-3xl bg-white p-5 sm:p-6 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.35)] border-t-[6px]" style={{ borderTopColor: RED }}>
          {status === 'done' ? (
            <div className="text-center py-6">
              <div style={{ ...anton, color: RED }} className="text-[40px] uppercase leading-none">You're in!</div>
              <p className="mt-3 text-[17px] text-neutral-700">See you Wednesday, Jan 13 at 7 PM. A confirmation is on its way to your email.</p>
              <a
                href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=AI%20Urbano%20Bachata%20Open%20House%20(Free)&dates=20270114T000000Z/20270114T030000Z&location=Dance%20Factory%2C%20334%20Westshore%20Plaza%2C%20Unit%20A10%2C%20Tampa%2C%20FL&details=3%20classes%20%2B%20a%20mini%20social.%20Albina%20%26%20Isaac%20%40ai.urbano"
                target="_blank" rel="noreferrer"
                className="mt-6 inline-block rounded-xl border-2 border-neutral-900 px-5 py-3 font-semibold"
              >
                Add to calendar
              </a>
              <div className="mt-3"><ShareButton /></div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2 style={anton} className="text-[30px] uppercase leading-none">RSVP. It's free.</h2>
              <p className="mt-2 text-[15px] text-neutral-600">Save your spot in 10 seconds.</p>

              <div className="mt-5 space-y-3">
                <input className={input} placeholder="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                <input className={input} placeholder="Email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className="hidden" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} aria-hidden="true" />
              </div>

              {error && <p className="mt-3 text-[15px] font-medium" style={{ color: RED }}>{error}</p>}

              <button
                type="submit"
                disabled={status === 'sending'}
                style={{ ...anton, background: RED }}
                className="mt-5 w-full rounded-xl py-4 text-[22px] uppercase text-white shadow-lg active:scale-[0.99] disabled:opacity-60"
              >
                {status === 'sending' ? 'Saving…' : 'Save my spot'}
              </button>
              <p className="mt-3 text-center text-[12.5px] text-neutral-500">We'll only use this to send you event updates.</p>
            </form>
          )}
        </section>

        {/* The night */}
        <section className="mt-10">
          <h2 style={anton} className="text-[28px] uppercase">The night</h2>
          <div className="mt-3 space-y-2.5">
            {NIGHT.map((n, i) => (
              <div key={n.t} className="flex gap-4 rounded-2xl bg-white p-4">
                <div style={{ ...anton, color: RED }} className="text-[28px] leading-none w-7">{i + 1}</div>
                <div>
                  <div className="font-bold text-[17px]">{n.t}</div>
                  <div className="text-[15px] text-neutral-600 leading-snug">{n.d}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[15px] text-neutral-600">No partner needed. Come solo or bring someone.</p>
          <div className="mt-4"><ShareButton /></div>
        </section>

        {/* Location */}
        <section className="mt-10">
          <h2 style={anton} className="text-[28px] uppercase">Getting there</h2>
          <p className="mt-2 text-[16px] text-neutral-700">Dance Factory, inside Westshore Plaza Mall<br />334 Westshore Plaza, Unit A10, Tampa, FL 33609</p>
          <a href="https://maps.google.com/?q=334+Westshore+Plaza+Unit+A10+Tampa+FL" target="_blank" rel="noreferrer" className="mt-3 inline-block rounded-xl border-2 border-neutral-900 px-5 py-3 font-semibold">Open in Maps</a>
        </section>

        <footer className="mt-12 text-center text-[14px] text-neutral-600">
          <div style={anton} className="text-[18px] uppercase text-neutral-900">Albina &amp; Isaac</div>
          <a href="https://instagram.com/ai.urbano" target="_blank" rel="noreferrer" className="font-semibold" style={{ color: RED }}>@ai.urbano</a>
          <div className="mt-4"><a href="/" className="underline">officialdancetheory.com</a></div>
        </footer>
      </main>
    </div>
  );
}
