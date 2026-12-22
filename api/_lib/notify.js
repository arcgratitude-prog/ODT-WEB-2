// Sends the "someone just booked" alert email to admins via Resend.
// If RESEND_API_KEY or ADMIN_NOTIFY_EMAILS isn't set, this quietly does
// nothing — the booking still gets saved either way, so a missing/invalid
// email config never blocks or breaks a real customer's payment.

import { Resend } from 'resend';

export async function sendBookingAlertEmail(order) {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmails = (process.env.ADMIN_NOTIFY_EMAILS || '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

  if (!apiKey || adminEmails.length === 0) {
    console.warn('Skipping booking alert email — RESEND_API_KEY or ADMIN_NOTIFY_EMAILS not set.');
    return;
  }

  const resend = new Resend(apiKey);
  const amount = (order.totalAmountCents / 100).toFixed(2);
  const qty = order.quantity || 1;
  const ticketIds = order.ticketIds && order.ticketIds.length > 0 ? order.ticketIds : [order.ticketId];

  const html = `
    <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; background:#0b0d12; color:#e5e7eb; border-radius:16px; overflow:hidden; border:1px solid #23262f;">
      <div style="background: linear-gradient(135deg,#dc2626,#7f1d1d); padding: 20px 24px;">
        <div style="color:#fff; font-size:16px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em;">New Booking${qty > 1 ? ` &times; ${qty}` : ''}</div>
      </div>
      <div style="padding: 20px 24px;">
        <table style="width:100%; font-size:14px; border-collapse: collapse;">
          <tr><td style="color:#9ca3af; padding:6px 0;">Name</td><td style="text-align:right; font-weight:700; color:#fff;">${escapeHtml(order.customerName)}</td></tr>
          <tr><td style="color:#9ca3af; padding:6px 0;">Email</td><td style="text-align:right; font-weight:700; color:#fff;">${escapeHtml(order.customerEmail)}</td></tr>
          ${order.customerPhone ? `<tr><td style="color:#9ca3af; padding:6px 0;">Phone</td><td style="text-align:right; font-weight:700; color:#fff;">${escapeHtml(order.customerPhone)}</td></tr>` : ''}
          <tr><td style="color:#9ca3af; padding:6px 0;">Pass</td><td style="text-align:right; font-weight:700; color:#fff;">${escapeHtml(order.passName)}${qty > 1 ? ` &times; ${qty}` : ''}</td></tr>
          <tr><td style="color:#9ca3af; padding:6px 0;">Amount</td><td style="text-align:right; font-weight:700; color:#34d399;">$${amount}</td></tr>
          ${order.classesIncluded ? `<tr><td style="color:#9ca3af; padding:6px 0;">Classes</td><td style="text-align:right; font-weight:700; color:#fff;">${escapeHtml(order.classesIncluded)}</td></tr>` : ''}
          ${order.referredBy ? `<tr><td style="color:#9ca3af; padding:6px 0;">Referred By</td><td style="text-align:right; font-weight:700; color:#34d399;">${escapeHtml(order.referredBy)}</td></tr>` : ''}
          <tr><td style="color:#9ca3af; padding:6px 0;">Ticket ID${qty > 1 ? 's' : ''}</td><td style="text-align:right; font-weight:700; color:#fff; font-family:monospace; font-size:12px;">${ticketIds.map(escapeHtml).join('<br>')}</td></tr>
        </table>
      </div>
    </div>
  `;

  try {
    await resend.emails.send({
      from: 'Official Dance Theory <tickets@officialdancetheory.com>',
      to: adminEmails,
      subject: `New booking: ${order.customerName} — $${amount} (${order.passName}${qty > 1 ? ` x${qty}` : ''})`,
      html,
    });
  } catch (err) {
    // Never let an email failure break the booking flow — just log it.
    console.error('Failed to send booking alert email:', err);
  }
}

// Sends the branded, ticket-style confirmation email to the customer who
// just booked. This design is ported from an earlier manual tool
// (resend-tickets.js) that was already proven out on real customers —
// rebuilt here to run automatically off the live webhook's booking data
// instead of being triggered by hand, with a few fixes along the way:
//   - Field names updated to match the current booking object (the old
//     tool used a different checkout system's metadata shape).
//   - Event date/time/venue updated to the current, correct info (the old
//     tool had stale placeholder details baked in).
//   - Accent colors now match the live checkout's actual theme per
//     category (red / fuchsia / silver) instead of the old tool's colors.
// Sends the branded confirmation email to the customer who just booked.
// Design ported from a Google Stitch mockup (dark violet/fuchsia "order
// receipt" aesthetic) and adapted to real, current data:
//   - Gradient text and blur effects from the mockup are replaced with
//     solid colors, since those aren't reliably supported across email
//     clients (especially Outlook) — this keeps the email looking right
//     everywhere instead of just in a browser preview.
//   - Interactive buttons from the mockup (Add to Wallet, door-scanner
//     test, in-email Resend) were dropped: they were wired to demo-only
//     JS in the mockup and have no real backend behind them here. A real
//     "Add to Wallet" would need Apple/Google Wallet pass-signing
//     infrastructure — a separate project, not just styling.
//   - Payment method shows generically ("Card via Stripe") rather than a
//     specific card brand/last4, since that data isn't captured here.
//   - No promo/discount or processing-fee line items, since the current
//     checkout has no such concepts — the total is just the pass price.
function buildOrderReceiptEmail(order) {
  const name = (order.customerName || 'there').trim();
  const firstName = name.split(/\s+/)[0] || name;
  const passNameLower = (order.passName || '').toLowerCase();
  const isLocura = passNameLower.includes('locura');
  const isInvasion = passNameLower.includes('invasion');
  const isBootCamp = passNameLower.includes('boot camp');
  const isLabNight = passNameLower.includes('lab night');
  const isX1 = passNameLower.includes('x1');
  const isPrivateLesson = passNameLower.includes('private lesson');
  const totalAmount = (order.totalAmountCents / 100).toFixed(2);
  const ticketIds = order.ticketIds && order.ticketIds.length > 0 ? order.ticketIds : [order.ticketId];
  const quantity = ticketIds.length;

  // Real event details per category — same source data used on the
  // digital pass page (DigitalPassPage.tsx), duplicated here since this
  // file runs server-side. Update both together if details ever change.
  let timeLabel, dateBig, dateSmall, dj;
  if (isLocura) {
    timeLabel = '4–9 PM EDT';
    dateBig = 'NOV 22';
    dateSmall = 'SUNDAY';
    dj = 'DJ JR';
  } else if (isBootCamp) {
    timeLabel = '1:30–3:30 PM EDT';
    dateBig = 'NOV 22';
    dateSmall = 'SUNDAY';
    dj = null;
  } else if (isLabNight) {
    timeLabel = '7–10:30 PM EDT';
    dateBig = '3RD FRI';
    dateSmall = 'EVERY MONTH';
    dj = null;
  } else if (isInvasion) {
    timeLabel = '8 PM–1 AM EDT';
    dateBig = 'DEC 18';
    dateSmall = 'FRIDAY';
    dj = 'DJ Mambo Tribe';
  } else if (isPrivateLesson) {
    // classesIncluded looks like "Private Lesson · Wed, Dec 9 · 7:10-7:20 PM"
    const m = (order.classesIncluded || '').match(/Wed, (\w+ \d+) · (.+)$/);
    timeLabel = m ? `${m[2]} EDT` : 'See your slot';
    dateBig = m ? m[1].toUpperCase() : 'WEDNESDAY';
    dateSmall = 'WEDNESDAY';
    dj = null;
  } else if (isX1) {
    timeLabel = order.classesIncluded || '90 Minutes';
    dateBig = 'PRIVATE';
    dateSmall = passNameLower.includes('monthly') ? 'WEEKLY' : 'ONE-TIME';
    dj = null;
  } else {
    timeLabel = order.classesIncluded || 'See schedule';
    const isCycle = passNameLower.includes('6-week cycle');
    dateBig = isCycle ? 'JAN 20' : 'WEEKLY';
    dateSmall = isCycle ? 'TO FEB 24' : 'ONGOING';
    dj = null;
  }

  const eventTitle = isLocura ? 'Bachata Locura' : isInvasion ? 'Bachata Invasion' : isBootCamp ? 'Bachata Battle Boot Camp' : isLabNight ? 'AI Urbano Lab Night' : order.passName;
  const instructors = isX1 ? 'Albina & Antonio' : 'Albina & Isaac';

  // Accent colors, made deliberately bold and distinct per category:
  //   Invasion  → neon purple
  //   Locura    → deep "red velvet" maroon/rose
  //   Boot Camp → same rose family as Locura (same-day companion event)
  //   Lab Night → teal, matching its own flyer branding
  //   X1        → premium gold, matching its black/white brand identity
  //   Classes   → the site's actual bright red brand color (red-600/500)
  // Kept as genuinely different colors rather than shades that look
  // similar against the same dark background.
  const accent = isLocura || isBootCamp
    ? { main: '#fb7185', badgeBg: '#4c0519', border30: 'rgba(251,113,133,0.35)', border50: 'rgba(251,113,133,0.55)', dateText: '#fda4af', dateTextDim: 'rgba(253,164,175,0.85)', cardBg: '#2a0a14', insetBg: '#1a0510' }
    : isInvasion
    ? { main: '#c084fc', badgeBg: '#3b0764', border30: 'rgba(192,132,252,0.35)', border50: 'rgba(192,132,252,0.55)', dateText: '#d8b4fe', dateTextDim: 'rgba(216,180,254,0.85)', cardBg: '#230845', insetBg: '#160530' }
    : isLabNight
    ? { main: '#2dd4bf', badgeBg: '#042f2e', border30: 'rgba(45,212,191,0.35)', border50: 'rgba(45,212,191,0.55)', dateText: '#5eead4', dateTextDim: 'rgba(94,234,212,0.85)', cardBg: '#0a1f1d', insetBg: '#051312' }
    : isX1
    ? { main: '#fbbf24', badgeBg: '#451a03', border30: 'rgba(251,191,36,0.35)', border50: 'rgba(251,191,36,0.55)', dateText: '#fde68a', dateTextDim: 'rgba(253,230,138,0.85)', cardBg: '#1c1a10', insetBg: '#100e08' }
    : { main: '#ef4444', badgeBg: '#450a0a', border30: 'rgba(239,68,68,0.35)', border50: 'rgba(239,68,68,0.55)', dateText: '#fca5a5', dateTextDim: 'rgba(252,165,165,0.85)', cardBg: '#2a0a0a', insetBg: '#1a0505' };

  const venueName = 'Dance Factory Tampa';
  const venueAddress = '334 Westshore Plaza A10';
  const cityState = 'Tampa, FL 33609';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress} ${cityState}`)}`;

  // Specific classes selected (e.g. "7:00 PM (Bachata Foundation), 8:00 PM
  // (Skills and Drills)") get their own prominent list rather than being
  // crammed into a compact grid cell — that's the whole point of showing
  // the customer exactly which classes they picked.
  const classList = (!isLocura && !isInvasion && !isBootCamp && !isLabNight && !isX1 && order.classesIncluded)
    ? order.classesIncluded.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const classListHtml = classList.length > 0 ? `
        <table width="100%" cellpadding="0" cellspacing="0" bgcolor="${accent.insetBg}" style="background:${accent.insetBg};border-radius:12px;padding:12px;margin-bottom:12px;"><tr><td>
          <p style="margin:0 0 6px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.45);">Classes Selected</p>
          ${classList.map((c) => `<p style="margin:0 0 3px;font-size:12px;font-weight:700;color:#ffffff;">&#9642; ${escapeHtml(c)}</p>`).join('')}
        </td></tr></table>` : '';

  // Renders one ticket visual — called once per ticket in the order, so a
  // "2 tickets" purchase shows two full ticket blocks, each with its own
  // QR code and Order # (each is independently scannable/checkable at
  // the door — see the multi-ticket fix in stripe-webhook.js).
  function renderTicketBlock(ticketId, ticketNumber) {
    const passUrl = `https://officialdancetheory.com/?ticket=${encodeURIComponent(ticketId)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&bgcolor=ffffff&color=1a0b2e&data=${encodeURIComponent(passUrl)}`;

    // Ticket info grid rows — DJ only for social events, Time only when
    // there isn't already a dedicated classes list showing that info.
    const infoCells = [
      ...(classList.length === 0 ? [{ label: 'Time', value: timeLabel }] : []),
      { label: 'Venue', value: venueName },
      ...(dj ? [{ label: 'DJ', value: dj }] : []),
      { label: 'Instructors', value: instructors },
    ];
    let infoGridHtml = '';
    for (let i = 0; i < infoCells.length; i += 2) {
      const a = infoCells[i];
      const b = infoCells[i + 1];
      infoGridHtml += `
        <tr>
          <td width="50%" style="padding:0 0 10px 0;vertical-align:top;">
            <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.45);">${escapeHtml(a.label)}</p>
            <p style="margin:0;font-size:12px;font-weight:700;color:#ffffff;">${escapeHtml(a.value)}</p>
          </td>
          ${b ? `<td width="50%" style="padding:0 0 10px 0;vertical-align:top;">
            <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:rgba(255,255,255,0.45);">${escapeHtml(b.label)}</p>
            <p style="margin:0;font-size:12px;font-weight:700;color:#ffffff;">${escapeHtml(b.value)}</p>
          </td>` : '<td width="50%"></td>'}
        </tr>`;
    }

    return `
    <table width="100%" cellpadding="0" cellspacing="0" bgcolor="${accent.cardBg}" style="background:${accent.cardBg};border-radius:16px;padding:18px;border:1px solid ${accent.border30};${ticketNumber > 1 ? 'margin-top:12px;' : ''}">
      <tr><td>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;"><tr>
          <td style="vertical-align:top;">
            <span style="font-size:9px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:#34d399;">&#10003; Order #${escapeHtml(ticketId)}</span>
            ${quantity > 1 ? `<br><span style="font-size:9px;font-weight:700;color:${accent.dateText};">Ticket ${ticketNumber} of ${quantity}</span>` : ''}
          </td>
          <td align="right" style="vertical-align:top;">
            <table cellpadding="0" cellspacing="0" bgcolor="${accent.badgeBg}" style="background:${accent.badgeBg};border:1px solid ${accent.border50};border-radius:10px;"><tr>
              <td align="center" style="padding:5px 10px;">
                <span style="display:block;font-size:15px;font-weight:900;color:${accent.dateText};line-height:1;white-space:nowrap;">${escapeHtml(dateBig)}</span>
                <span style="display:block;font-size:7px;font-weight:700;letter-spacing:0.1em;color:${accent.dateTextDim};text-transform:uppercase;margin-top:2px;">${escapeHtml(dateSmall)}</span>
              </td>
            </tr></table>
          </td>
        </tr></table>

        <p style="margin:0 0 12px;font-size:22px;font-weight:900;color:#ffffff;text-transform:uppercase;letter-spacing:0.01em;text-align:center;">${escapeHtml(eventTitle)}</p>

        ${classListHtml}
        <table width="100%" cellpadding="0" cellspacing="0" bgcolor="${accent.insetBg}" style="background:${accent.insetBg};border-radius:12px;padding:12px;margin-bottom:12px;">${infoGridHtml}</table>

        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px dashed rgba(255,255,255,0.2);padding-top:12px;"><tr>
          <td width="60" style="vertical-align:top;">
            <a href="${passUrl}"><img src="${qrUrl}" width="52" height="52" alt="Scan for digital pass" style="display:block;border-radius:6px;"></a>
          </td>
          <td style="vertical-align:top;padding-left:10px;">
            <p style="margin:0;font-size:11px;font-weight:700;color:#ffffff;">${escapeHtml(name)}</p>
            <p style="margin:0;font-size:9px;font-family:monospace;color:rgba(255,255,255,0.4);">${escapeHtml(ticketId)}</p>
          </td>
        </tr></table>
      </td></tr>
    </table>`;
  }

  const ticketBlocksHtml = ticketIds.map((id, idx) => renderTicketBlock(id, idx + 1)).join('');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Your ${escapeHtml(order.passName)} order — Official Dance Theory</title></head>
<body style="margin:0;padding:0;background:#0a0717;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;" bgcolor="#0a0717">
<table width="100%" cellpadding="0" cellspacing="0" bgcolor="#0a0717" style="background:#0a0717;padding:28px 12px;">
<tr><td align="center" bgcolor="#0a0717">
<table width="100%" style="max-width:440px;" cellpadding="0" cellspacing="0">

  <!-- One single card: greeting, ticket(s), payment, address — everything
       minimal and on one screen, no separate stacked sections. -->
  <tr><td bgcolor="#14102a" style="background:#14102a;border-radius:20px;padding:24px;border:1px solid rgba(255,255,255,0.08);">

    <!-- Greeting -->
    <p style="margin:0 0 4px;font-size:22px;font-weight:800;color:#ffffff;line-height:1.2;">Get ready to dance, <span style="color:${accent.main};">${escapeHtml(firstName)}</span>!</p>
    <p style="margin:0 0 18px;font-size:12px;color:rgba(255,255,255,0.55);">Your pass${quantity > 1 ? `es (${quantity} tickets)` : ''} for <strong style="color:#ffffff;">${escapeHtml(order.passName)}</strong> ${quantity > 1 ? 'are' : 'is'} confirmed.</p>

    <!-- Ticket(s) -->
    ${ticketBlocksHtml}

    <!-- Payment + Address, compact -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;"><tr>
      <td>
        <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:rgba(255,255,255,0.45);">Paid${quantity > 1 ? ` (${quantity} tickets)` : ''}</p>
        <p style="margin:0;font-size:15px;font-weight:800;color:${accent.main};font-family:monospace;">$${totalAmount}</p>
      </td>
      <td align="right" style="vertical-align:top;">
        <p style="margin:0;font-size:9px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:rgba(255,255,255,0.45);">Card via Stripe</p>
        <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.5);">Ref ${escapeHtml(order.stripePaymentIntentId || ticketIds[0])}</p>
      </td>
    </tr></table>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;border-top:1px solid rgba(255,255,255,0.08);padding-top:14px;"><tr>
      <td style="vertical-align:top;">
        <p style="margin:0;font-size:12px;font-weight:700;color:#ffffff;">${escapeHtml(venueName)}</p>
        <p style="margin:1px 0 0;font-size:11px;color:rgba(255,255,255,0.5);">${escapeHtml(venueAddress)}, ${escapeHtml(cityState)}</p>
      </td>
      <td align="right" style="vertical-align:top;white-space:nowrap;">
        <a href="${mapsUrl}" style="font-size:11px;font-weight:700;color:#67e8f9;text-decoration:none;">Directions &rarr;</a>
      </td>
    </tr></table>

    <p style="margin:16px 0 0;font-size:11px;color:rgba(255,255,255,0.35);text-align:center;">Questions? Just reply to this email. See you on the floor!</p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  const subject = `Your order for ${order.passName}${quantity > 1 ? ` (${quantity} tickets)` : ''} — Official Dance Theory`;
  return { subject, html };
}

// Sends the branded ticket confirmation email to the customer who just
// booked. Same fail-safe philosophy as the admin alert above: if Resend
// isn't configured, or the email address on file looks bogus, this quietly
// skips rather than blocking the booking or throwing an error Stripe would
// see as a failure and retry unnecessarily.
export async function sendCustomerConfirmationEmail(order) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = (order.customerEmail || '').trim();
  const looksLikeRealEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail) && toEmail !== 'unknown@example.com';

  if (!apiKey || !looksLikeRealEmail) {
    console.warn('Skipping customer confirmation email — RESEND_API_KEY not set or no valid customer email on file.');
    return;
  }

  const resend = new Resend(apiKey);
  const { subject, html } = buildOrderReceiptEmail(order);

  try {
    await resend.emails.send({
      from: 'Official Dance Theory <tickets@officialdancetheory.com>',
      to: toEmail,
      subject,
      html,
    });
  } catch (err) {
    // Never let an email failure break the booking flow — just log it.
    console.error('Failed to send customer confirmation email:', err);
  }
}

// Optional bonus channel: sends a push notification via ntfy.sh if
// NTFY_TOPIC is set. Completely skipped (no error) if not configured.
export async function sendBookingPushNotification(order) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;

  const amount = (order.totalAmountCents / 100).toFixed(2);
  const qty = order.quantity || 1;

  try {
    await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
      method: 'POST',
      headers: {
        Title: 'New Booking!',
        Priority: 'high',
        Tags: 'moneybag',
      },
      body: `${order.customerName} booked ${order.passName}${qty > 1 ? ` x${qty}` : ''} — $${amount}`,
    });
  } catch (err) {
    console.error('Failed to send ntfy push notification:', err);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// "Your pass is expiring soon" reminder — sent to an active member a few
// days before their Tier membership lapses, so they have a chance to
// renew before losing access. Triggered by the daily cron job in
// api/send-renewal-reminders.js, never by a customer action, so a
// missing config here just means reminders quietly don't go out (same
// fail-open pattern as the other emails in this file) rather than
// breaking anything.
export async function sendMembershipRenewalReminder(member) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('Skipping renewal reminder email — RESEND_API_KEY not set.');
    return;
  }

  const resend = new Resend(apiKey);
  const name = escapeHtml(member.name || 'there');
  const passName = escapeHtml(member.last_pass_name || 'your membership');
  const expiresDate = new Date(member.membership_expires_at).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const html = `
    <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; background:#0b0d12; color:#e5e7eb; border-radius:16px; overflow:hidden; border:1px solid #23262f;">
      <div style="background: linear-gradient(135deg,#dc2626,#7f1d1d); padding: 20px 24px;">
        <div style="color:#fff; font-size:16px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em;">Your Pass Is Expiring Soon</div>
      </div>
      <div style="padding: 24px;">
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#cbd5e1;">
          Hey ${name},
        </p>
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:#cbd5e1;">
          Your <strong style="color:#fff;">${passName}</strong> membership expires on
          <strong style="color:#fff;">${expiresDate}</strong>. Grab another one before then to keep your
          weekly classes and member perks (like 20% off socials) without any gap.
        </p>
        <div style="text-align:center; margin: 24px 0 8px;">
          <a href="https://officialdancetheory.com" style="display:inline-block; background:#dc2626; color:#fff; text-decoration:none; font-weight:800; font-size:13px; text-transform:uppercase; letter-spacing:0.03em; padding:14px 28px; border-radius:999px;">
            Renew My Pass
          </a>
        </div>
      </div>
      <div style="padding: 16px 24px; border-top:1px solid #23262f; text-align:center;">
        <p style="margin:0; font-size:11px; color:#64748b;">Official Dance Theory · officialdancetheory.com</p>
      </div>
    </div>
  `;

  try {
    await resend.emails.send({
      from: 'Official Dance Theory <tickets@officialdancetheory.com>',
      to: member.email,
      subject: `Your pass expires ${expiresDate} — renew to keep your spot`,
      html,
    });
  } catch (err) {
    console.error(`Failed to send renewal reminder to ${member.email}:`, err);
    throw err;
  }
}
