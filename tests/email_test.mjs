// Tests the send-email function with a fake database and a fake Resend. Run: node tests/email_test.mjs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const dir = mkdtempSync(tmpdir() + '/em-');
writeFileSync(dir + '/f.mjs', readFileSync(new URL('../supabase/functions/send-email/index.ts', import.meta.url)));
Object.assign(process.env, { SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_ROLE_KEY: 'srk', RESEND_API_KEY: 're_test', EMAIL_FROM: 'PaddlePod <bookings@paddlepod.co.uk>', OFFICE_EMAIL: 'office@paddlepod.co.uk' });
const { handle, compose } = await import(dir + '/f.mjs');
const id = '11111111-2222-3333-4444-555555555555';
let booking, sent = [], patched = [];
globalThis.fetch = async (url, o = {}) => {
  if (url.startsWith('https://api.resend.com')) { sent.push(JSON.parse(o.body)); if (o.headers.Authorization !== 'Bearer re_test') throw new Error('no key'); return new Response('{"id":"x"}'); }
  if (url.includes('/rest/v1/bookings') && o.method === 'PATCH') { patched.push(JSON.parse(o.body)); Object.assign(booking, JSON.parse(o.body)); return new Response('[]'); }
  if (url.includes('/rest/v1/bookings')) return new Response(JSON.stringify(booking && url.includes(booking.id) ? [booking] : []));
  if (url.includes('/rest/v1/families')) return new Response('[{"parent_name":"Sarah Live","email":"sarah@example.com"}]');
  throw new Error('unexpected ' + url);
};
const call = (body) => handle(new Request('https://fn.test', { method: 'POST', body: JSON.stringify(body) })).then(async (r) => ({ status: r.status, body: await r.json() }));
let pass = 0, fail = 0; const ok = (n, c, d = '') => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n, d); };
booking = { id, ref: 'PP-ABC123', kind: 'lesson', venue_id: 'killingworth', date: '2027-01-12', time: '09:30:00', title: 'Toddlers 18–30 months', swimmers: [{ name: 'Ava' }], adults: 0, contact: { name: 'Guest Parent', email: 'guest@example.com' }, price_pence: 1450, status: 'confirmed', emails: [], created_at: new Date().toISOString() };
let r = await call({ type: 'booking', id });
ok('booking email sent', r.status === 200 && sent.length === 1, JSON.stringify(r.body));
ok('sent to the address on the booking', sent[0].to[0] === 'guest@example.com');
ok('subject says confirmed', /^Booking confirmed: Toddlers/.test(sent[0].subject), sent[0].subject);
ok('details in the email', sent[0].text.includes('PP-ABC123') && sent[0].text.includes('£14.50') && sent[0].text.includes('Silverbirch Drive'));
ok('replies go to the office', sent[0].reply_to === 'office@paddlepod.co.uk');
ok('recorded as sent', patched.length === 1 && booking.emails.includes('booking'));
r = await call({ type: 'booking', id });
ok('never sent twice', sent.length === 1 && r.body.skipped === 'already sent');
r = await call({ type: 'cancel', id });
ok('no cancel email for a live booking', sent.length === 1 && r.body.skipped === 'not cancelled');
booking.status = 'cancelled'; r = await call({ type: 'cancel', id });
ok('cancel email sent', sent.length === 2 && /^Booking cancelled/.test(sent[1].subject));
booking = { ...booking, id: id.replace('1111', '9999'), status: 'check', emails: [], contact: {}, family_id: 'f1' };
r = await call({ type: 'booking', id: booking.id });
ok('signed-in parent emailed at the family address', sent[2] && sent[2].to[0] === 'sarah@example.com');
ok('office copied when a booking needs checking', sent[2] && sent[2].bcc && sent[2].bcc[0] === 'office@paddlepod.co.uk' && /Booking received/.test(sent[2].subject));
booking = { ...booking, id: id.replace('1111', '8888'), emails: [], created_at: '2026-01-01T00:00:00Z' };
r = await call({ type: 'booking', id: booking.id });
ok('old bookings not re-sent', r.body.skipped === 'too old' && sent.length === 3);
r = await call({ type: 'booking', id: 'not-an-id' });
ok('bad input refused', r.status === 400);
r = await call({ type: 'spam', id });
ok('unknown type refused', r.status === 400);
const m = compose('booking', { ...booking, title: '<script>x</script>' }, null);
ok('html is escaped', !m.html.includes('<script>x') && m.html.includes('&lt;script&gt;'));
writeFileSync('/tmp/email_preview.html', compose('booking', { ...booking, status: 'confirmed', contact: { name: 'Sarah Live' } }, null).html);
console.log(`\n${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
