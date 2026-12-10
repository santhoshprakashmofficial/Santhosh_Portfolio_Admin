// Shared helpers for the admin API. Files starting with "_" are not exposed as routes by Vercel.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TOKEN_HOURS = 12;

const env = (k, d = '') => (process.env[k] || d).trim();

function config() {
  const repo = env('GITHUB_REPO').replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/+$/, '');
  return {
    password: env('ADMIN_PASSWORD'),
    secret: env('ADMIN_SECRET') || env('ADMIN_PASSWORD'),
    local: env('LOCAL_ADMIN') === '1',
    token: env('GITHUB_TOKEN'),
    repo,
    branch: env('GITHUB_BRANCH', 'main'),
    dir: env('GITHUB_DIR').replace(/^\/+|\/+$/g, '')
  };
}

function mode() {
  const c = config();
  if (c.local) return 'local';
  if (c.token && /^[\w.-]+\/[\w.-]+$/.test(c.repo)) return 'github';
  return 'none';
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}

// ---------- auth ----------
const sign = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest('hex');

function makeToken() {
  const exp = String(Date.now() + TOKEN_HOURS * 3600 * 1000);
  return exp + '.' + sign(exp, config().secret);
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function checkPassword(pw) {
  const c = config();
  if (!c.password) return false;
  return safeEqual(sign(String(pw || ''), 'pw'), sign(c.password, 'pw'));
}

function authed(req) {
  const c = config();
  if (!c.secret) return false;
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp, c.secret));
}

// ---------- GitHub ----------
async function gh(method, url, data) {
  const c = config();
  const res = await fetch('https://api.github.com/repos/' + c.repo + url, {
    method,
    headers: {
      Authorization: 'Bearer ' + c.token,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'portfolio-admin',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(data ? { 'Content-Type': 'application/json' } : {})
    },
    body: data ? JSON.stringify(data) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error('GitHub ' + res.status + ': ' + (json.message || res.statusText));
    err.status = res.status;
    throw err;
  }
  return json;
}

const repoPath = (p) => { const d = config().dir; return d ? d + '/' + p : p; };

async function readContentFromGitHub() {
  const c = config();
  const file = await gh('GET', '/contents/' + encodeURI(repoPath('content.json')) + '?ref=' + encodeURIComponent(c.branch));
  return JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
}

// Recent saves of content.json (for "Version history")
async function listHistory() {
  const c = config();
  const commits = await gh('GET', '/commits?sha=' + encodeURIComponent(c.branch) + '&path=' + encodeURIComponent(repoPath('content.json')) + '&per_page=25');
  return commits.map((x) => ({ sha: x.sha, message: (x.commit.message || '').split('\n')[0], date: x.commit.author && x.commit.author.date }));
}

async function readContentAt(sha) {
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) throw new Error('Bad version id');
  const file = await gh('GET', '/contents/' + encodeURI(repoPath('content.json')) + '?ref=' + sha);
  return JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
}

// Commits several files in ONE commit, so Vercel redeploys only once.
async function commitFiles(files, message) {
  const c = config();
  const ref = await gh('GET', '/git/ref/heads/' + encodeURIComponent(c.branch));
  const parent = ref.object.sha;
  const commit = await gh('GET', '/git/commits/' + parent);
  const tree = [];
  for (const f of files) {
    const blob = await gh('POST', '/git/blobs', { content: f.base64, encoding: 'base64' });
    tree.push({ path: repoPath(f.path), mode: '100644', type: 'blob', sha: blob.sha });
  }
  const newTree = await gh('POST', '/git/trees', { base_tree: commit.tree.sha, tree });
  const newCommit = await gh('POST', '/git/commits', { message, tree: newTree.sha, parents: [parent] });
  await gh('PATCH', '/git/refs/heads/' + encodeURIComponent(c.branch), { sha: newCommit.sha });
  return newCommit.sha;
}

// ---------- local mode (npm run dev) ----------
function writeLocal(files) {
  for (const f of files) {
    const target = path.join(ROOT, f.path);
    if (!target.startsWith(ROOT + path.sep)) throw new Error('Bad path');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, Buffer.from(f.base64, 'base64'));
  }
}

module.exports = { ROOT, config, mode, send, body, makeToken, checkPassword, authed, readContentFromGitHub, listHistory, readContentAt, commitFiles, writeLocal };
