// Admin inbox: list messages, mark read / unread, delete, send a test notification.
const { send, body, authed } = require('./_lib');
const inbox = require('./_inbox');

module.exports = async (req, res) => {
  if (!authed(req)) return send(res, 401, { error: 'Not logged in' });
  const ch = inbox.channels();

  try {
    if (req.method === 'GET') {
      const messages = await inbox.list();
      return send(res, 200, { channels: ch, messages, unread: messages.filter((m) => !m.read).length });
    }

    if (req.method === 'POST') {
      const b = await body(req);
      if (b.action === 'test') {
        const result = await inbox.notify({ name: 'Test from your Admin', email: 'test@example.com', message: 'If you can read this, notifications are working. 🎉' }, 'Portfolio');
        return send(res, 200, { channels: ch, notified: result });
      }
      if (b.action === 'telegramChats') return send(res, 200, { chats: await inbox.telegramChats() });
      if (ch.inbox === 'none') return send(res, 400, { error: 'Inbox storage is not set up yet.' });
      let all = await inbox.list();
      const ids = new Set([].concat(b.ids || b.id || []));
      if (b.action === 'read' || b.action === 'unread') all.forEach((m) => { if (ids.has(m.id)) m.read = b.action === 'read'; });
      else if (b.action === 'readAll') all.forEach((m) => { m.read = true; });
      else if (b.action === 'delete') all = all.filter((m) => !ids.has(m.id));
      else return send(res, 400, { error: 'Unknown action' });
      await inbox.save(all);
      return send(res, 200, { channels: ch, messages: all, unread: all.filter((m) => !m.read).length });
    }

    send(res, 405, { error: 'Method not allowed' });
  } catch (e) {
    send(res, 500, { error: e.message, channels: ch });
  }
};
