// Saves content.json (+ any newly uploaded images / PDFs) in one commit.
const { mode, send, body, authed, commitFiles, writeLocal } = require('./_lib');

const UPLOAD_PATH = /^assets\/uploads\/[a-z0-9][a-z0-9._-]{0,120}\.(webp|png|jpe?g|gif|svg|ico|pdf)$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
  if (!authed(req)) return send(res, 401, { error: 'Please log in again' });

  const m = mode();
  if (m === 'none') {
    return send(res, 400, { error: 'Publishing is not set up yet. Add GITHUB_TOKEN and GITHUB_REPO in Vercel (see README), or use "Download content.json".' });
  }

  const { content, files = [], message } = await body(req);
  if (!content || typeof content !== 'object' || !content.profile || !content.pages) {
    return send(res, 400, { error: 'Content looks invalid, nothing was saved.' });
  }
  if (!Array.isArray(files) || files.length > 30) return send(res, 400, { error: 'Too many files at once' });
  for (const f of files) {
    if (!f || !UPLOAD_PATH.test(f.path) || typeof f.base64 !== 'string') {
      return send(res, 400, { error: 'Bad file: ' + (f && f.path) });
    }
  }

  const all = [
    ...files,
    { path: 'content.json', base64: Buffer.from(JSON.stringify(content, null, 2) + '\n').toString('base64') }
  ];

  try {
    if (m === 'local') {
      writeLocal(all);
      return send(res, 200, { ok: true, mode: m });
    }
    const sha = await commitFiles(all, (message || 'Update portfolio content').slice(0, 200) + ' (via admin)');
    send(res, 200, { ok: true, mode: m, commit: sha });
  } catch (e) {
    const hint = e.status === 401 || e.status === 403
      ? ' — check that GITHUB_TOKEN is valid and has "Contents: Read and write" access to the repo.'
      : e.status === 404 ? ' — check GITHUB_REPO, GITHUB_BRANCH and GITHUB_DIR.' : '';
    send(res, 500, { error: e.message + hint });
  }
};
