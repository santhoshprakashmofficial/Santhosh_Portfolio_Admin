// Contact-form inbox + notifications. Files starting with "_" are not exposed as routes by Vercel.
//
// Storage (for the Admin → Inbox):
//   • On Vercel: Upstash Redis (free). Add it from Vercel → Storage / Marketplace → "Upstash for Redis"
//     and connect it to this project. That sets KV_REST_API_URL and KV_REST_API_TOKEN automatically.
//     (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN also work.)
//   • Local (npm run dev): saved to .data/messages.json
//
// WhatsApp (CallMeBot, free for personal notifications):  WHATSAPP_PHONE, CALLMEBOT_API_KEY
// Email backup from the server (optional, Resend):          RESEND_API_KEY, NOTIFY_EMAIL, (RESEND_FROM)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ROOT, config } = require('./_lib');

const env = (k) => (process.env[k] || '').trim();
const KEY = 'pf:messages';
const MAX_KEEP = 500;
const LOCAL_FILE = path.join(ROOT, '.data', 'messages.json');

// ---------------- storage ----------------
function redisCfg() {
  const url = env('KV_REST_API_URL') || env('UPSTASH_REDIS_REST_URL');
  const token = env('KV_REST_API_TOKEN') || env('UPSTASH_REDIS_REST_TOKEN');
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

function storage() {
  if (redisCfg()) return 'redis';
  if (config().local) return 'local';
  return 'none';
}

async function redis(commands) {
  const r = redisCfg();
  const res = await fetch(r.url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + r.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error('Redis error ' + res.status);
  const out = await res.json();
  const bad = out.find((x) => x && x.error);
  if (bad) throw new Error('Redis: ' + bad.error);
  return out.map((x) => x.result);
}

function readLocal() {
  try { return JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8')); } catch { return []; }
}
function writeLocal(list) {
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(list.slice(0, MAX_KEEP), null, 2));
}

async function list() {
  const s = storage();
  if (s === 'redis') {
    const [items] = await redis([['LRANGE', KEY, '0', String(MAX_KEEP - 1)]]);
    return (items || []).map((x) => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean);
  }
  if (s === 'local') return readLocal();
  return [];
}

async function add(msg) {
  const s = storage();
  if (s === 'redis') { await redis([['LPUSH', KEY, JSON.stringify(msg)], ['LTRIM', KEY, '0', String(MAX_KEEP - 1)]]); return true; }
  if (s === 'local') { const l = readLocal(); l.unshift(msg); writeLocal(l); return true; }
  return false;
}

async function save(all) {
  const s = storage();
  if (s === 'redis') {
    const cmds = [['DEL', KEY]];
    if (all.length) cmds.push(['RPUSH', KEY, ...all.slice(0, MAX_KEEP).map((m) => JSON.stringify(m))]);
    await redis(cmds);
  } else if (s === 'local') writeLocal(all);
}

// Simple per-IP limit so nobody can flood your WhatsApp: 5 messages / 10 minutes.
const memHits = new Map();
async function allowed(ip) {
  const id = crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 16);
  if (storage() === 'redis') {
    const [n] = await redis([['INCR', 'pf:rl:' + id]]);
    if (Number(n) === 1) await redis([['EXPIRE', 'pf:rl:' + id, '600']]);
    return Number(n) <= 5;
  }
  const now = Date.now(), hits = (memHits.get(id) || []).filter((t) => now - t < 600000);
  hits.push(now); memHits.set(id, hits);
  return hits.length <= 5;
}

// ---------------- notifications ----------------
function channels() {
  return {
    whatsapp: Boolean(env('WHATSAPP_PHONE') && env('CALLMEBOT_API_KEY')),
    email: Boolean(env('RESEND_API_KEY') && env('NOTIFY_EMAIL')),
    inbox: storage()
  };
}

async function whatsapp(text) {
  const phone = env('WHATSAPP_PHONE').replace(/[^\d+]/g, '');
  const key = env('CALLMEBOT_API_KEY');
  if (!phone || !key) return 'off';
  const url = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(phone) +
    '&text=' + encodeURIComponent(text.slice(0, 1500)) + '&apikey=' + encodeURIComponent(key);
  const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
  const body = await res.text();
  const ok = /queued|sent|success/i.test(body);
  const bad = /error|invalid|not\s+(?:allowed|activated|valid)/i.test(body.slice(0, 600));
  if (!res.ok || (bad && !ok)) {
    throw new Error('WhatsApp (CallMeBot) said: ' + body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160));
  }
  return 'sent';
}

const escHtml = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function email(subject, msg) {
  const key = env('RESEND_API_KEY'), to = env('NOTIFY_EMAIL');
  if (!key || !to) return 'off';
  const html = '<div style="font-family:system-ui,Arial,sans-serif;max-width:560px">' +
    '<h2 style="margin:0 0 12px">New message from your portfolio</h2>' +
    '<p><b>Name:</b> ' + escHtml(msg.name) + '<br><b>Email:</b> <a href="mailto:' + escHtml(msg.email) + '">' + escHtml(msg.email) + '</a></p>' +
    '<div style="white-space:pre-wrap;padding:14px;background:#f4f4f5;border-radius:8px">' + escHtml(msg.message) + '</div>' +
    '<p style="color:#71717a;font-size:12px">Reply to this email to answer ' + escHtml(msg.name) + ' directly.</p></div>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('RESEND_FROM') || 'Portfolio <onboarding@resend.dev>',
      to: to.split(',').map((x) => x.trim()).filter(Boolean),
      reply_to: msg.email,
      subject, html,
      text: 'From: ' + msg.name + ' <' + msg.email + '>\n\n' + msg.message
    }),
    signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw new Error('Email (Resend) failed: ' + (await res.text()).slice(0, 160));
  return 'sent';
}

async function notify(msg, siteName) {
  const text = '📩 *New message — ' + (siteName || 'Portfolio') + '*\n\n' +
    '*Name:* ' + msg.name + '\n*Email:* ' + msg.email + '\n\n' + msg.message.slice(0, 1200) +
    (msg.message.length > 1200 ? '…' : '') + '\n\n— reply: mailto:' + msg.email;
  const subject = 'New message from ' + msg.name + ' — ' + (siteName || 'Portfolio');
  const [w, e] = await Promise.allSettled([whatsapp(text), email(subject, msg)]);
  const res = (r) => (r.status === 'fulfilled' ? r.value : 'failed: ' + r.reason.message);
  return { whatsapp: res(w), email: res(e) };
}

module.exports = { storage, list, add, save, allowed, channels, notify };
