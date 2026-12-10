const { config, send, body, checkPassword, makeToken } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
  if (!config().password) {
    return send(res, 500, { error: 'ADMIN_PASSWORD is not set. Add it in Vercel → Settings → Environment Variables, then redeploy.' });
  }
  const { password } = await body(req);
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return send(res, 401, { error: 'Wrong password' });
  }
  send(res, 200, { token: makeToken() });
};
