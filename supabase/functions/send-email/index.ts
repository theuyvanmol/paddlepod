// PaddlePod booking emails (Supabase Edge Function "send-email").
// The website calls this with {type: 'booking' | 'cancel', id: <booking id>} after a booking is made or cancelled.
// The function looks the booking up itself and only ever emails the address on that booking, once per type,
// so it cannot be used to send anything else. Written in plain JavaScript so it also runs in tests.
//
// Secrets (Supabase > Edge Functions > Secrets):
//   RESEND_API_KEY  your Resend API key (never put this in the website code)
//   EMAIL_FROM      e.g.  PaddlePod <bookings@paddlepod.co.uk>   (domain verified in Resend)
//   OFFICE_EMAIL    optional: copied in when a booking needs the office to check it
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.

const env = (k) => (globalThis.Deno ? Deno.env.get(k) : process.env[k]) || '';
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const VENUE = {
  killingworth: ['Killingworth', 'Silverbirch Drive, Camperdown Industrial Estate, NE12 5AB'],
  shiremoor: ['Shiremoor', 'Algernon Industrial Estate, New York Road, NE27 0NB'],
};
const money = (p) => (p ? '£' + (p / 100).toFixed(2) : 'No charge');
const longDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

async function rest(path, opt = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(env('SUPABASE_URL') + '/rest/v1/' + path, {
    method: opt.method || 'GET',
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  if (!r.ok) throw new Error('database ' + r.status + ' ' + (await r.text()));
  return r.json();
}

export function compose(type, b, family) {
  const [vName, vAddr] = VENUE[b.venue_id] || [b.venue_id, ''];
  const name = (b.contact && b.contact.name) || (family && family.parent_name) || '';
  const who = (b.swimmers || []).map((s) => s.name).filter(Boolean).join(', ');
  const time = String(b.time).slice(0, 5);
  const site = env('SITE_URL') || 'https://paddlepod.co.uk';
  const rows = [
    ['Session', b.title], ['When', longDate(b.date) + ' at ' + time], ['Where', vName + (vAddr ? ', ' + vAddr : '')],
    who ? ['Swimmers', who] : null, b.adults ? ['Adults', String(b.adults)] : null, ['Reference', b.ref],
    type === 'booking' ? ['Price', money(b.price_pence)] : null,
  ].filter(Boolean);
  const hello = name ? 'Hi ' + name.split(' ')[0] + ',' : 'Hello,';
  let subject, intro, outro;
  if (type === 'cancel') {
    subject = 'Booking cancelled: ' + b.title + ', ' + longDate(b.date);
    intro = 'Your booking has been cancelled. Here are the details for your records.';
    outro = 'If this was a mistake, you can book again on our website or reply to this email.';
  } else if (b.status === 'check') {
    subject = 'Booking received: ' + b.title + ', ' + longDate(b.date);
    intro = 'Thanks for booking. We have your place, and our office will check one detail before the first session. We will be in touch if anything needs to change.';
    outro = 'You can see your bookings any time in your PaddlePod account.';
  } else {
    subject = 'Booking confirmed: ' + b.title + ', ' + longDate(b.date);
    intro = 'Thanks for booking with PaddlePod. Your place is confirmed.';
    outro = 'Please arrive 10 minutes early. You can see or cancel your bookings in your PaddlePod account.';
  }
  const text = [hello, '', intro, '', ...rows.map(([k, v]) => k + ': ' + v), '', outro, '', 'PaddlePod', site + '/account/'].join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#f3f7f9;font-family:Arial,Helvetica,sans-serif;color:#00223a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#00223a;padding:20px 24px;color:#ffffff;font-size:24px;font-weight:bold">PaddlePod</td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 12px;font-size:16px">${esc(hello)}</p>
<p style="margin:0 0 18px;font-size:16px;line-height:1.5">${esc(intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">
${rows.map(([k, v]) => `<tr><td style="padding:8px 0;border-top:1px solid #e5e9ee;color:#5b6b7a;width:110px;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;border-top:1px solid #e5e9ee;font-weight:bold">${esc(v)}</td></tr>`).join('')}
</table>
<p style="margin:18px 0 22px;font-size:15px;line-height:1.5">${esc(outro)}</p>
<a href="${esc(site)}/account/" style="display:inline-block;background:#00223a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold">My PaddlePod account</a>
</td></tr>
<tr><td style="padding:16px 24px;background:#f3f7f9;font-size:12px;color:#5b6b7a">PaddlePod · Swim. Eat. Play. All under one roof.</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html, text };
}

export async function handle(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  let input;
  try { input = await req.json(); } catch { return json({ error: 'bad request' }, 400); }
  const type = input && input.type, id = input && input.id;
  if (!['booking', 'cancel'].includes(type) || !/^[0-9a-f-]{36}$/.test(String(id))) return json({ error: 'bad request' }, 400);

  const [b] = await rest('bookings?id=eq.' + id + '&select=*');
  if (!b) return json({ error: 'not found' }, 404);
  if ((b.emails || []).includes(type)) return json({ ok: true, skipped: 'already sent' });
  if (type === 'cancel' && b.status !== 'cancelled') return json({ ok: true, skipped: 'not cancelled' });
  if (type === 'booking' && (Date.now() - new Date(b.created_at).getTime() > 30 * 60 * 1000)) return json({ ok: true, skipped: 'too old' });

  let family = null;
  if (b.family_id) [family] = await rest('families?id=eq.' + b.family_id + '&select=parent_name,email');
  const to = (b.contact && b.contact.email) || (family && family.email);
  if (!to) return json({ ok: true, skipped: 'no email address' });

  const m = compose(type, b, family);
  const msg = { from: env('EMAIL_FROM') || 'PaddlePod <onboarding@resend.dev>', to: [to], subject: m.subject, html: m.html, text: m.text };
  if (type === 'booking' && b.status === 'check' && env('OFFICE_EMAIL')) msg.bcc = [env('OFFICE_EMAIL')];
  if (env('OFFICE_EMAIL')) msg.reply_to = env('OFFICE_EMAIL');

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env('RESEND_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify(msg),
  });
  if (!r.ok) return json({ error: 'email not sent', detail: await r.text() }, 502);
  await rest('bookings?id=eq.' + id, { method: 'PATCH', body: { emails: [...(b.emails || []), type] } });
  return json({ ok: true });
}

if (globalThis.Deno) Deno.serve(handle);
