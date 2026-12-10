// Local editing:  npm run dev   →  http://localhost:3000/admin/
// "Publish" here writes straight into content.json and assets/uploads/ on your computer.
const http = require('http');
const fs = require('fs');
const path = require('path');

process.env.LOCAL_ADMIN = '1';
if (!process.env.ADMIN_PASSWORD) process.env.ADMIN_PASSWORD = 'admin';

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.txt': 'text/plain'
};

const routes = {};
for (const f of fs.readdirSync(path.join(ROOT, 'api'))) {
  if (f.endsWith('.js') && !f.startsWith('_')) routes['/api/' + f.slice(0, -3)] = path.join(ROOT, 'api', f);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let p = decodeURIComponent(url.pathname);

  if (routes[p]) {
    try { await require(routes[p])(req, res); } catch (e) { res.statusCode = 500; res.end(String(e)); }
    return;
  }

  if (p === '/' || p === '/index.html') {
    delete require.cache[require.resolve('./lib/render')];
    const { render } = require('./lib/render');
    const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));
    res.setHeader('Content-Type', TYPES['.html']);
    return res.end(render(content));
  }
  if (p === '/admin') { res.statusCode = 302; res.setHeader('Location', '/admin/'); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';

  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.statusCode = 404; return res.end('Not found');
  }
  res.setHeader('Content-Type', TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => {
  console.log('\n  Site:  http://localhost:' + PORT + '/');
  console.log('  Admin: http://localhost:' + PORT + '/admin/   (password: ' +
    (process.env.ADMIN_PASSWORD === 'admin' ? 'admin' : 'your ADMIN_PASSWORD') + ')\n');
});
