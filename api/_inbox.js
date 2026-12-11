// Contact-form inbox + notifications. Files starting with "_" are not exposed as routes by Vercel.
//
// Storage (for the Admin → Inbox):
//   • On Vercel: Upstash Redis (free). Add it from Vercel → Storage / Marketplace → "Upstash for Redis"
//     and connect it to this project. That sets KV_REST_API_URL and KV_REST_API_TOKEN automatically.
//     (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN also work.)
//   • Local (npm run dev): saved to .data/messages.json
//
// WhatsApp (Meta Cloud API, Green-API or CallMeBot) and Telegram: see the functions below.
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
    whatsapp: waProvider() || false,
    telegram: Boolean(env('TELEGRAM_BOT_TOKEN') && env('TELEGRAM_CHAT_ID')),
    email: Boolean(env('RESEND_API_KEY') && env('NOTIFY_EMAIL')),
    inbox: storage()
  };
}

// WhatsApp: works with whichever provider you set up (first match wins).
//   1. Meta WhatsApp Cloud API (official):  WA_CLOUD_TOKEN, WA_PHONE_NUMBER_ID, WHATSAPP_PHONE  [+ WA_TEMPLATE]
//   2. Green-API (your spare WhatsApp number): GREEN_API_INSTANCE, GREEN_API_TOKEN, WHATSAPP_PHONE [+ GREEN_API_URL]
//   3. CallMeBot (free, when sign-ups are open): CALLMEBOT_API_KEY, WHATSAPP_PHONE
function waProvider() {
  const to = env('WHATSAPP_PHONE');
  if (!to) return null;
  if (env('WA_CLOUD_TOKEN') && env('WA_PHONE_NUMBER_ID')) return 'meta';
  if (env('GREEN_API_INSTANCE') && env('GREEN_API_TOKEN')) return 'greenapi';
  if (env('CALLMEBOT_API_KEY')) return 'callmebot';
  return null;
}
const digits = (s) => String(s || '').replace(/\D/g, '');
const flat = (s, n) => String(s || '').replace(/[\r\n\t]+/g, ' ').replace(/ {4,}/g, '   ').trim().slice(0, n) || '-';

async function whatsapp(text, msg) {
  const p = waProvider();
  if (!p) return 'off';
  const to = digits(env('WHATSAPP_PHONE'));

  if (p === 'meta') {
    const url = 'https://graph.facebook.com/' + (env('WA_GRAPH_VERSION') || 'v25.0') + '/' + env('WA_PHONE_NUMBER_ID') + '/messages';
    const tpl = env('WA_TEMPLATE');
    const payload = tpl
      ? { messaging_product: 'whatsapp', to, type: 'template', template: { name: tpl, language: { code: env('WA_TEMPLATE_LANG') || 'en' },
          components: tpl === 'hello_world' ? [] : [{ type: 'body', parameters: [
            { type: 'text', text: flat(msg.name, 60) }, { type: 'text', text: flat(msg.email, 100) }, { type: 'text', text: flat(msg.message, 900) }] }] } }
      : { messaging_product: 'whatsapp', to, type: 'text', text: { body: text.slice(0, 4000), preview_url: false } };
    const res = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + env('WA_CLOUD_TOKEN'), 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(9000) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.error) {
      const e = j.error || {};
      const hint = e.code === 131047 || /24 hours|re-engage/i.test(e.message || '') ? ' (outside the 24-hour window: set WA_TEMPLATE to an approved template)' : e.code === 190 ? ' (token expired: use a permanent System User token)' : '';
      throw new Error('WhatsApp (Meta) said: ' + (e.message || 'HTTP ' + res.status).slice(0, 160) + hint);
    }
    return 'sent';
  }

  if (p === 'greenapi') {
    const base = (env('GREEN_API_URL') || 'https://api.green-api.com').replace(/\/+$/, '');
    const url = base + '/waInstance' + env('GREEN_API_INSTANCE') + '/sendMessage/' + env('GREEN_API_TOKEN');
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatId: to + '@c.us', message: text.slice(0, 4000) }), signal: AbortSignal.timeout(9000) });
    const body = await res.text();
    if (!res.ok || !/idMessage/.test(body)) throw new Error('WhatsApp (Green-API) said: ' + (body || 'HTTP ' + res.status).replace(/\s+/g, ' ').slice(0, 160));
    return 'sent';
  }

  const url = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent('+' + to) +
    '&text=' + encodeURIComponent(text.slice(0, 1500)) + '&apikey=' + encodeURIComponent(env('CALLMEBOT_API_KEY'));
  const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
  const body = await res.text();
  const ok = /queued|sent|success/i.test(body);
  const bad = /error|invalid|not\s+(?:allowed|activated|valid)/i.test(body.slice(0, 600));
  if (!res.ok || (bad && !ok)) {
    throw new Error('WhatsApp (CallMeBot) said: ' + body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160));
  }
  return 'sent';
}

// Telegram (free, instant, no limits): TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
async function telegram(text) {
  const token = env('TELEGRAM_BOT_TOKEN'), chat = env('TELEGRAM_CHAT_ID');
  if (!token || !chat) return 'off';
  const res = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text: text.replace(/\*/g, '').slice(0, 4000), disable_web_page_preview: true }),
    signal: AbortSignal.timeout(9000)
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.ok) throw new Error('Telegram said: ' + (j.description || 'HTTP ' + res.status).slice(0, 160));
  return 'sent';
}

// Helper for the Admin: find your Telegram chat id after you message your bot.
async function telegramChats() {
  const token = env('TELEGRAM_BOT_TOKEN');
  if (!token) throw new Error('Add TELEGRAM_BOT_TOKEN in Vercel first, then redeploy.');
  const res = await fetch('https://api.telegram.org/bot' + token + '/getUpdates', { signal: AbortSignal.timeout(9000) });
  const j = await res.json().catch(() => ({}));
  if (!j.ok) throw new Error('Telegram said: ' + (j.description || 'HTTP ' + res.status));
  const seen = {};
  (j.result || []).forEach((u) => {
    const c = (u.message || u.channel_post || u.my_chat_member || {}).chat;
    if (c) seen[c.id] = { id: String(c.id), name: c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || '' };
  });
  return Object.values(seen);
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
  const [w, t, e] = await Promise.allSettled([whatsapp(text, msg), telegram(text), email(subject, msg)]);
  const res = (r) => (r.status === 'fulfilled' ? r.value : 'failed: ' + r.reason.message);
  return { whatsapp: res(w), telegram: res(t), email: res(e) };
}

module.exports = { storage, list, add, save, allowed, channels, notify, telegramChats };
