// Version history: list earlier saves, or fetch the content of one of them.
const { mode, send, authed, listHistory, readContentAt } = require('./_lib');

module.exports = async (req, res) => {
  if (!authed(req)) return send(res, 401, { error: 'Please log in again' });
  if (mode() !== 'github') return send(res, 200, { available: false, items: [] });
  try {
    const sha = new URL(req.url, 'http://x').searchParams.get('sha');
    if (sha) return send(res, 200, { content: await readContentAt(sha) });
    send(res, 200, { available: true, items: await listHistory() });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
};
