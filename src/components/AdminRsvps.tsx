import React, { useEffect, useState } from 'react';

// Staff-only RSVP list for the open house, at /rsvps.
// Uses the same password (and saved login) as /checkin.
const PASSWORD_STORAGE_KEY = 'ai_urbano_admin_password';

type Rsvp = { name: string; email: string | null; created_at: string };

export function AdminRsvps() {
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState<Rsvp[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async (pw: string) => {
    setLoading(true); setError('');
    try {
      const r = await fetch(`/api/openhouse-rsvp?key=${encodeURIComponent(pw)}`);
      if (r.status === 401) { localStorage.removeItem(PASSWORD_STORAGE_KEY); setRows(null); throw new Error('Wrong password.'); }
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not load.');
      localStorage.setItem(PASSWORD_STORAGE_KEY, pw);
      setRows(d.rsvps);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  useEffect(() => {
    const saved = localStorage.getItem(PASSWORD_STORAGE_KEY);
    if (saved) { setPassword(saved); load(saved); }
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white px-5 py-8" style={{ fontFamily: '-apple-system, system-ui, sans-serif' }}>
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-extrabold">Open House RSVPs</h1>
        <p className="text-neutral-400 text-sm">Wed Jan 13 · AI Urbano</p>

        {rows === null ? (
          <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); load(password); }}>
            <input type="password" placeholder="Staff password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl bg-neutral-900 border border-neutral-700 px-4 py-3.5 text-[17px] outline-none focus:border-red-500" />
            <button disabled={loading} className="w-full rounded-xl bg-red-600 py-3.5 text-[17px] font-bold disabled:opacity-60">{loading ? 'Loading…' : 'See RSVPs'}</button>
            {error && <p className="text-red-400">{error}</p>}
          </form>
        ) : (
          <>
            <div className="mt-6 flex items-end justify-between">
              <div><div className="text-6xl font-extrabold text-red-500 leading-none">{rows.length}</div><div className="text-neutral-400 mt-1">signed up</div></div>
              <button onClick={() => load(password)} className="rounded-xl border border-neutral-700 px-4 py-2.5 font-semibold">{loading ? '…' : 'Refresh'}</button>
            </div>
            {error && <p className="mt-3 text-red-400">{error}</p>}
            <ul className="mt-6 space-y-2">
              {rows.map((r, i) => (
                <li key={i} className="rounded-xl bg-neutral-900 p-4">
                  <div className="font-bold text-[17px]">{r.name}</div>
                  {r.email && <a href={`mailto:${r.email}`} className="text-neutral-300 text-[15px] break-all">{r.email}</a>}
                  <div className="text-neutral-500 text-xs mt-1">{new Date(r.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</div>
                </li>
              ))}
              {rows.length === 0 && <li className="text-neutral-400">No RSVPs yet.</li>}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
