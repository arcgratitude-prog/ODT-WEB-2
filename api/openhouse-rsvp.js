// This file lives at: api/openhouse-rsvp.js
// Free RSVP for the AI Urbano Open House (Wed Jan 13 2027).
// Saves name + phone and/or email to the openhouse_rsvps table (created
// automatically), emails the staff (ADMIN_NOTIFY_EMAILS) and, when the
// guest gave an email, sends them a short confirmation. No payment.
//
// GET /api/openhouse-rsvp?key=<ADMIN_PASSWORD> returns the RSVP list.

import { neon } from '@neondatabase/serverless';
import { Resend } from 'resend';

const sql = neon(process.env.DATABASE_URL);
const FROM = 'Official Dance Theory <tickets@officialdancetheory.com>';

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS openhouse_rsvps (
      id SERIAL PRIMARY KEY,
      event_key TEXT NOT NULL DEFAULT 'openhouse-2027-01-13',
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      guests INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
}

export default async function handler(req, res) {
  try {
    await ensureTable();

    if (req.method === 'GET') {
      const key = String(req.query?.key || '');
      if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Not allowed.' });
      }
      const rows = await sql`SELECT name, email, phone, guests, created_at FROM openhouse_rsvps ORDER BY created_at DESC;`;
      return res.status(200).json({ count: rows.length, people: rows.reduce((n, r) => n + 1 + (r.guests || 0), 0), rsvps: rows });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const body = req.body || {};
    if (body.website) return res.status(200).json({ ok: true }); // bot trap
    const name = String(body.name || '').trim().slice(0, 100);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const guests = Math.max(0, Math.min(5, parseInt(body.guests, 10) || 0));

    if (!name) return res.status(400).json({ error: 'Please enter your name.' });
    if (!email) return res.status(400).json({ error: 'Please enter your email.' });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'That email doesn\u2019t look right.' });
    if (phone && phone.replace(/\D/g, '').length < 10) return res.status(400).json({ error: 'That phone number looks too short.' });

    const dupe = email
      ? await sql`SELECT id FROM openhouse_rsvps WHERE LOWER(email) = ${email} LIMIT 1;`
      : await sql`SELECT id FROM openhouse_rsvps WHERE phone = ${phone} LIMIT 1;`;
    if (dupe.length > 0) {
      await sql`UPDATE openhouse_rsvps SET name = ${name}, phone = COALESCE(NULLIF(${phone}, ''), phone), guests = ${guests} WHERE id = ${dupe[0].id};`;
      return res.status(200).json({ ok: true, already: true });
    }

    await sql`INSERT INTO openhouse_rsvps (name, email, phone, guests) VALUES (${name}, ${email || null}, ${phone || null}, ${guests});`;

    const topic = process.env.NTFY_TOPIC;
    const ntfyJob = topic
      ? fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
          method: 'POST',
          headers: { Title: 'New Open House RSVP!', Priority: 'high', Tags: 'dancer' },
          body: `${name} RSVP'd for the Jan 13 Open House${email ? ` (${email})` : ''}`,
        }).catch((err) => console.error('ntfy failed:', err))
      : Promise.resolve();

    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      const resend = new Resend(apiKey);
      const admins = (process.env.ADMIN_NOTIFY_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean);
      const jobs = [];
      if (admins.length) {
        jobs.push(resend.emails.send({
          from: FROM,
          to: admins,
          subject: `Open House RSVP: ${name}${guests ? ` +${guests}` : ''}`,
          html: `<div style="font-family:sans-serif;font-size:15px"><b>${esc(name)}</b>${guests ? ` (+${guests})` : ''}<br>${esc(email || '')}<br>${esc(phone || '')}</div>`,
        }));
      }
      if (email) {
        jobs.push(resend.emails.send({
          from: FROM,
          to: email,
          subject: 'You\u2019re in: AI Urbano Bachata Open House, Wed Jan 13',
          html: `
            <div style="font-family:-apple-system,sans-serif;max-width:480px;margin:0 auto;background:#111;color:#eee;border-radius:14px;overflow:hidden">
              <div style="background:#d7192a;padding:22px 24px;color:#fff;font-size:24px;font-weight:900;letter-spacing:.03em">YOU'RE ON THE LIST</div>
              <div style="padding:22px 24px;font-size:15px;line-height:1.55">
                Hey ${esc(name.split(' ')[0])}, see you at the <b>FREE AI Urbano Bachata Open House</b>.<br><br>
                <b>Wed, Jan 13 &middot; 7&ndash;10 PM</b><br>
                3 classes + a mini social at the end<br>
                Dance Factory, 334 Westshore Plaza, Unit A10, Tampa<br><br>
                No partner or experience needed. Wear comfy shoes and bring water.<br><br>
                &mdash; Albina &amp; Isaac &middot; @ai.urbano
              </div>
            </div>`,
        }));
      }
      await Promise.allSettled(jobs);
    }

    await ntfyJob;
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('openhouse-rsvp error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
