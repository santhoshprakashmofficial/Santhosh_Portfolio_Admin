// Public endpoint used by the contact form: saves the message to the Admin inbox
// and notifies you on WhatsApp (and email, if Resend is set up).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ROOT, send, body } = require('./_lib');
const inbox = require('./_inbox');

function siteName() {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
    return (c.profile && c.profile.name) || (c.site && c.site.title) || 'Portfolio';
  } catch { return 'Portfolio'; }
}
const clean = (s, max) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') return send(res, 405, { success: false, error: 'POST only' });

  const b = await body(req);
  // Honeypot: bots tick the hidden "botcheck" box. Pretend it worked.
  if (b.botcheck) return send(res, 200, { success: true });

  const msg = {
    id: Date.now().toString(36) + crypto.randomBytes(3).toString('hex'),
    name: clean(b.name || b.fullname, 120),
    email: clean(b.email, 200),
    message: clean(b.message, 5000),
    page: clean(b.page, 300),
    at: new Date().toISOString(),
    read: false
  };
  if (!msg.name || !msg.message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(msg.email)) {
    return send(res, 400, { success: false, error: 'Please fill in your name, a valid email and a message.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  try {
    if (!(await inbox.allowed(ip))) return send(res, 429, { success: false, error: 'Too many messages. Please try again in a few minutes.' });
  } catch { /* if the limiter fails, still accept the message */ }

  let saved = false, saveError = null;
  try { saved = await inbox.add(msg); } catch (e) { saveError = e.message; }

  const site = siteName();
  const notified = await inbox.notify(msg, site === 'Portfolio' ? (clean(b.site, 80) || site) : site);
  const delivered = saved || notified.whatsapp === 'sent' || notified.telegram === 'sent' || notified.email === 'sent';
  send(res, delivered ? 200 : 502, {
    success: delivered,
    saved, notified,
    ...(saveError ? { saveError } : {}),
    ...(delivered ? {} : { error: 'The message could not be delivered.' })
  });
};
