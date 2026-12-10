// Returns the latest saved content (straight from GitHub, so it is fresh even before Vercel finishes redeploying).
const fs = require('fs');
const path = require('path');
const { ROOT, mode, send, authed, readContentFromGitHub } = require('./_lib');

module.exports = async (req, res) => {
  if (!authed(req)) return send(res, 401, { error: 'Please log in again' });
  try {
    if (mode() === 'github') return send(res, 200, { content: await readContentFromGitHub(), source: 'github' });
    const file = path.join(ROOT, 'content.json');
    return send(res, 200, { content: JSON.parse(fs.readFileSync(file, 'utf8')), source: 'file' });
  } catch (e) {
    send(res, 500, { error: e.message });
  }
};
