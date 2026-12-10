// Builds the site into ./dist  (Vercel runs this automatically: see vercel.json)
const fs = require('fs');
const path = require('path');
const { render } = require('./lib/render');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function notFound(content) {
  const name = (content.profile && content.profile.name) || 'Home';
  const accent = (content.theme && content.theme.accent) || '#ffdb70';
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Page not found</title><meta name="robots" content="noindex"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0d;color:#eee;font-family:system-ui,sans-serif;text-align:center;padding:24px}' +
    'h1{font-size:clamp(80px,18vw,160px);margin:0;line-height:1;background:linear-gradient(120deg,' + accent + ',#fff);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    'p{color:#9a9aa5;margin:12px 0 28px}a{display:inline-block;padding:14px 26px;border-radius:99px;background:' + accent + ';color:#111;text-decoration:none;font-weight:600}</style></head>' +
    '<body><div><h1>404</h1><p>This page doesn\'t exist.</p><a href="/">Back to ' + name.replace(/[<>&"]/g, '') + '</a></div></body></html>';
}

function build() {
  const content = JSON.parse(fs.readFileSync(path.join(ROOT, 'content.json'), 'utf8'));

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
  copyDir(path.join(ROOT, 'admin'), path.join(OUT, 'admin'));
  copyDir(path.join(ROOT, 'lib'), path.join(OUT, 'lib'));
  fs.copyFileSync(path.join(ROOT, 'content.json'), path.join(OUT, 'content.json'));

  fs.writeFileSync(path.join(OUT, 'index.html'), render(content));
  // friendly 404 page in the same theme
  fs.writeFileSync(path.join(OUT, '404.html'), notFound(content));

  const url = ((content.site && content.site.url) || '').replace(/\/+$/, '');
  fs.writeFileSync(path.join(OUT, 'robots.txt'),
    'User-agent: *\nAllow: /\nDisallow: /admin/\n' + (url ? 'Sitemap: ' + url + '/sitemap.xml\n' : ''));
  if (url) {
    fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      '  <url><loc>' + url + '/</loc><lastmod>' + new Date().toISOString().slice(0, 10) + '</lastmod></url>\n</urlset>\n');
  }
  console.log('Built portfolio into dist/');
}

if (require.main === module) build();
module.exports = { build };
