/*
 * Shared pieces for every template: helpers, defaults, colours, fonts and the page <head>.
 * Works in the browser (admin preview) and in Node (build on Vercel).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PortfolioCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var C = { templates: {} };

  C.PAGE_ORDER = ['about', 'resume', 'portfolio', 'blog', 'contact'];

  // ---------- colour presets ----------
  C.PALETTES = [
    { id: 'gold', label: 'Gold', accent: '#ffdb70', accent2: '#ff9f43' },
    { id: 'ocean', label: 'Ocean', accent: '#38bdf8', accent2: '#6366f1' },
    { id: 'emerald', label: 'Emerald', accent: '#34d399', accent2: '#06b6d4' },
    { id: 'violet', label: 'Violet', accent: '#a78bfa', accent2: '#ec4899' },
    { id: 'sunset', label: 'Sunset', accent: '#fb923c', accent2: '#f43f5e' },
    { id: 'rose', label: 'Rose', accent: '#f472b6', accent2: '#a855f7' },
    { id: 'lime', label: 'Lime', accent: '#a3e635', accent2: '#22c55e' },
    { id: 'crimson', label: 'Crimson', accent: '#f87171', accent2: '#fb7185' },
    { id: 'royal', label: 'Royal', accent: '#818cf8', accent2: '#22d3ee' },
    { id: 'mono', label: 'Mono', accent: '#e4e4e7', accent2: '#a1a1aa' }
  ];

  // ---------- font pairs ----------
  C.FONTS = {
    poppins: { label: 'Poppins', head: 'Poppins', body: 'Poppins', families: ['Poppins:wght@300;400;500;600;700'] },
    jakarta: { label: 'Plus Jakarta Sans', head: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', families: ['Plus+Jakarta+Sans:wght@300;400;500;600;700;800'] },
    grotesk: { label: 'Space Grotesk + Inter', head: 'Space Grotesk', body: 'Inter', families: ['Space+Grotesk:wght@400;500;600;700', 'Inter:wght@300;400;500;600'] },
    serif: { label: 'Fraunces + Inter (elegant)', head: 'Fraunces', body: 'Inter', families: ['Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600', 'Inter:wght@300;400;500;600'] },
    playfair: { label: 'Playfair Display + DM Sans', head: 'Playfair Display', body: 'DM Sans', families: ['Playfair+Display:ital,wght@0,400..800;1,400..700', 'DM+Sans:wght@300;400;500;600'] },
    outfit: { label: 'Outfit', head: 'Outfit', body: 'Outfit', families: ['Outfit:wght@300;400;500;600;700;800'] },
    manrope: { label: 'Manrope', head: 'Manrope', body: 'Manrope', families: ['Manrope:wght@300;400;500;600;700;800'] },
    sora: { label: 'Sora + Inter', head: 'Sora', body: 'Inter', families: ['Sora:wght@400;500;600;700', 'Inter:wght@300;400;500;600'] },
    swiss: { label: 'Inter Tight (Swiss)', head: 'Inter Tight', body: 'Inter', families: ['Inter+Tight:wght@400;500;600;700;800;900', 'Inter:wght@300;400;500;600'] },
    archivo: { label: 'Archivo (bold & chunky)', head: 'Archivo', body: 'Archivo', families: ['Archivo:wght@400;500;600;700;800;900'] },
    jost: { label: 'Jost (geometric, Bauhaus)', head: 'Jost', body: 'Jost', families: ['Jost:wght@300;400;500;600;700;800;900'] },
    retro: { label: 'Righteous + DM Sans (retro)', head: 'Righteous', body: 'DM Sans', families: ['Righteous', 'DM+Sans:wght@300;400;500;600;700'] },
    cyber: { label: 'Orbitron + Rajdhani (cyber)', head: 'Orbitron', body: 'Rajdhani', families: ['Orbitron:wght@500;600;700;800;900', 'Rajdhani:wght@400;500;600;700'] },
    raw: { label: 'Archivo + Space Mono (raw)', head: 'Archivo', body: 'Space Mono', families: ['Archivo:wght@400;600;800;900', 'Space+Mono:ital,wght@0,400;0,700;1,400'] },
    crt: { label: 'VT323 + IBM Plex Mono (retro CRT)', head: 'VT323', body: 'IBM Plex Mono', families: ['VT323', 'IBM+Plex+Mono:wght@400;500;600;700'] },
    tech: { label: 'Share Tech Mono + Barlow (technical)', head: 'Share Tech Mono', body: 'Barlow', families: ['Share+Tech+Mono', 'Barlow:wght@400;500;600;700'] },
    mono: { label: 'JetBrains Mono + Inter (developer)', head: 'JetBrains Mono', body: 'Inter', families: ['JetBrains+Mono:wght@400;500;600;700', 'Inter:wght@300;400;500;600'] }
  };

  C.RADIUS = {
    rounded: { lg: '28px', md: '18px', sm: '12px', pill: '999px' },
    soft: { lg: '16px', md: '12px', sm: '8px', pill: '999px' },
    sharp: { lg: '4px', md: '3px', sm: '2px', pill: '4px' }
  };

  // ---------- text helpers ----------
  var esc = C.esc = function (v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  var safeUrl = C.safeUrl = function (u) {
    u = String(u == null ? '' : u).trim();
    if (!u) return '';
    if (/^(javascript|data|vbscript):/i.test(u)) return '#';
    return u;
  };

  var asset = C.asset = function (p) {
    p = String(p == null ? '' : p).trim();
    if (!p) return '';
    if (/^(https?:)?\/\//i.test(p) || /^data:image\//i.test(p) || /^data:application\/pdf/i.test(p) || /^blob:/i.test(p)) return p;
    p = p.replace(/^\.?\//, '');
    return './' + p.split('/').map(encodeURIComponent).join('/');
  };

  // **bold**, *italic*, [text](url), newline -> <br>
  C.fmt = function (text) {
    var s = esc(text);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
      return '<a href="' + esc(safeUrl(u.replace(/&amp;/g, '&'))) + '" target="_blank" rel="noopener">' + t + '</a>';
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    return s.replace(/\r\n/g, '\n').replace(/\n/g, '<br>');
  };

  C.plain = function (text) {
    return String(text == null ? '' : text).replace(/\*\*|\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  };

  C.on = function (section) { return !!section && section.enabled !== false; };
  C.list = function (a) { return Array.isArray(a) ? a : []; };
  C.has = function (section, key) { return C.on(section) && C.list(section[key || 'items']).length > 0; };

  C.icon = function (name, cls) { return '<ion-icon name="' + esc(name || 'ellipse-outline') + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true"></ion-icon>'; };

  C.link = function (url, inner, cls, extra) {
    url = safeUrl(url);
    if (!url) return '<span' + (cls ? ' class="' + cls + '"' : '') + '>' + inner + '</span>';
    var ext = /^https?:/i.test(url);
    return '<a href="' + esc(url) + '"' + (cls ? ' class="' + cls + '"' : '') + (ext ? ' target="_blank" rel="noopener"' : '') + (extra || '') + '>' + inner + '</a>';
  };

  C.initials = function (name) {
    return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || 'ME';
  };

  C.formatDate = function (iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return esc(iso);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  };

  C.mapSrc = function (v) {
    v = String(v || '').trim();
    var m = v.match(/src=["']([^"']+)["']/i);
    if (m) v = m[1];
    return /^https:\/\//i.test(v) ? v : '';
  };

  C.tags = function (t) {
    if (Array.isArray(t)) return t.filter(Boolean);
    return String(t || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  };

  // A service icon: tinted to the accent colour, or shown as-is
  C.serviceIcon = function (src, alt, tint, cls) {
    if (!src) return '';
    var u = asset(src);
    if (tint) return '<span class="pf-tint ' + (cls || '') + '" role="img" aria-label="' + esc(alt) + '" style="-webkit-mask-image:url(\'' + esc(u) + '\');mask-image:url(\'' + esc(u) + '\')"></span>';
    return '<img class="' + (cls || '') + '" src="' + esc(u) + '" alt="' + esc(alt) + '" loading="lazy">';
  };

  // ---------- colours ----------
  C.hexToRgb = function (hex) {
    var m = String(hex || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return null;
    var h = m[1];
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };

  function lum(rgb) {
    var a = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  // ---------- defaults so older content.json files keep working ----------
  var DEFAULTS = {
    theme: {
      template: 'classic', mode: 'dark', allowToggle: true, palette: 'gold',
      accent: '#ffdb70', accent2: '#ff9f43', font: 'auto', corners: 'rounded',
      tintIcons: true, animations: true, customCss: ''
    },
    features: {
      backToTop: true, scrollProgress: true,
      whatsapp: { enabled: false, number: '', message: 'Hi! I saw your portfolio and would like to talk.' },
      footerText: ''
    },
    contact: { form: { successTitle: 'Message sent!', againText: 'Send another message' } }
  };

  function fill(target, defs) {
    Object.keys(defs).forEach(function (k) {
      if (target[k] === undefined) target[k] = JSON.parse(JSON.stringify(defs[k]));
      else if (defs[k] && typeof defs[k] === 'object' && !Array.isArray(defs[k]) && target[k] && typeof target[k] === 'object') fill(target[k], defs[k]);
    });
    return target;
  }

  C.normalize = function (content) {
    var c = JSON.parse(JSON.stringify(content || {}));
    c.site = c.site || {};
    c.profile = c.profile || {};
    c.pages = c.pages || {};
    c.about = c.about || {};
    c.resume = c.resume || {};
    c.portfolio = c.portfolio || {};
    c.blog = c.blog || {};
    c.contact = c.contact || {};
    var defs = JSON.parse(JSON.stringify(DEFAULTS));
    if (!c.theme && c.site.accentColor) defs.theme.accent = c.site.accentColor;
    fill(c, defs);
    return c;
  };

  C.enabledPages = function (c) {
    var pages = c.pages || {};
    var out = C.PAGE_ORDER.filter(function (k) { return pages[k] ? pages[k].enabled !== false : k !== 'blog'; });
    return out.length ? out : ['about'];
  };
  C.pageLabel = function (c, k) { return ((c.pages || {})[k] || {}).label || (k.charAt(0).toUpperCase() + k.slice(1)); };

  C.categories = function (projects) {
    var cats = [];
    C.list(projects).forEach(function (p) {
      var x = String(p.category || '').trim();
      if (x && cats.map(function (y) { return y.toLowerCase(); }).indexOf(x.toLowerCase()) === -1) cats.push(x);
    });
    return cats;
  };

  C.resumeFile = function (c) {
    var b = (c.resume || {}).resumeButton || {};
    return b.file ? asset(b.file) : '';
  };

  C.email = function (c) {
    var e = C.list((c.profile || {}).contacts).filter(function (x) { return /^mailto:/i.test(x.link || ''); })[0];
    return e ? { value: e.value, link: e.link } : null;
  };

  // Web3Forms contact form, same markup hooks for every template
  C.form = function (f, cls) {
    cls = cls || {};
    return '<form action="https://api.web3forms.com/submit" method="POST" class="' + (cls.form || 'pf-form') + '" data-form data-success="' + esc(f.successMessage) + '" data-error="' + esc(f.errorMessage) + '">' +
      '<input type="hidden" name="access_key" value="' + esc(f.web3formsKey) + '">' +
      '<input type="hidden" name="subject" value="' + esc(f.emailSubject) + '">' +
      '<input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">' +
      '<div class="' + (cls.row || 'pf-form-row') + '">' +
      '<input type="text" name="fullname" class="' + (cls.input || 'pf-input') + '" placeholder="' + esc(f.namePlaceholder) + '" required data-form-input aria-label="' + esc(f.namePlaceholder) + '">' +
      '<input type="email" name="email" class="' + (cls.input || 'pf-input') + '" placeholder="' + esc(f.emailPlaceholder) + '" required data-form-input aria-label="' + esc(f.emailPlaceholder) + '"></div>' +
      '<textarea name="message" class="' + (cls.input || 'pf-input') + '" rows="5" placeholder="' + esc(f.messagePlaceholder) + '" required data-form-input aria-label="' + esc(f.messagePlaceholder) + '"></textarea>' +
      '<button class="' + (cls.button || 'pf-btn pf-btn-primary') + '" type="submit" data-form-btn>' + C.icon('paper-plane-outline') + '<span>' + esc(f.buttonText || 'Send Message') + '</span></button>' +
      '</form>';
  };

  // ---------- <head> + wrapper shared by all templates ----------
  C.page = function (content, tpl, bodyHtml, opts) {
    opts = opts || {};
    var c = content, site = c.site, th = c.theme, ft = c.features;
    var a1 = C.hexToRgb(th.accent) || [255, 219, 112];
    var a2 = C.hexToRgb(th.accent2) || a1;
    var L = lum(a1), onAccent = (L + 0.05) / 0.056 >= 1.05 / (L + 0.05) ? '#111114' : '#ffffff';
    var fontKey = th.font && th.font !== 'auto' && C.FONTS[th.font] ? th.font : tpl.font;
    var font = C.FONTS[fontKey] || C.FONTS.poppins;
    var rad = C.RADIUS[th.corners] || C.RADIUS.rounded;
    var mode = th.mode === 'light' ? 'light' : th.mode === 'system' ? 'system' : 'dark';
    var initial = mode === 'system' ? (tpl.mode || 'dark') : mode;

    var base = (site.url || '').replace(/\/+$/, '');
    var abs = function (p) { var a = asset(p); return base && a.indexOf('./') === 0 ? base + a.slice(1) : a; };
    var title = site.title || (c.profile.name || 'Portfolio');
    var desc = C.plain(site.description);
    var ga = String(site.googleAnalyticsId || '').trim();

    var vars = ':root{' +
      '--accent:' + th.accent + ';--accent-2:' + th.accent2 + ';' +
      '--accent-rgb:' + a1.join(',') + ';--accent-2-rgb:' + a2.join(',') + ';' +
      '--on-accent:' + onAccent + ';' +
      '--font-head:"' + font.head + '",system-ui,sans-serif;--font-body:"' + font.body + '",system-ui,sans-serif;' +
      '--r-lg:' + rad.lg + ';--r-md:' + rad.md + ';--r-sm:' + rad.sm + ';--r-pill:' + rad.pill + ';' +
      '}';

    var themeScript = '(function(){var d=document.documentElement;d.className=d.className.replace("no-js","js");' +
      'var m=' + JSON.stringify(mode) + ';' +
      (th.allowToggle && !opts.preview ? 'try{var s=localStorage.getItem("pf-theme");if(s==="light"||s==="dark")m=s;}catch(e){}' : '') +
      'if(m==="system")m=window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";' +
      'd.setAttribute("data-theme",m);})();';

    var css = ['assets/css/common.css'].concat(tpl.css);
    var custom = String(th.customCss || '').replace(/<\/style/gi, '<\\/style');

    var head = '<!DOCTYPE html>\n<html lang="en" class="no-js' + (th.animations === false ? ' no-anim' : '') + '" data-theme="' + initial + '" data-template="' + tpl.id + '"' + (opts.preview ? ' data-preview' : '') + '>\n<head>\n' +
      '<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      (opts.baseHref ? '<base href="' + esc(opts.baseHref) + '">\n' : '') +
      '<title>' + esc(title) + '</title>\n' +
      '<meta name="description" content="' + esc(desc) + '">\n' +
      (site.keywords ? '<meta name="keywords" content="' + esc(site.keywords) + '">\n' : '') +
      '<meta name="author" content="' + esc(c.profile.name) + '">\n' +
      '<meta name="theme-color" content="' + esc(th.accent) + '">\n' +
      (base ? '<link rel="canonical" href="' + esc(base + '/') + '">\n' : '') +
      '<meta property="og:type" content="website">\n<meta property="og:title" content="' + esc(title) + '">\n' +
      '<meta property="og:description" content="' + esc(desc) + '">\n' +
      (base ? '<meta property="og:url" content="' + esc(base + '/') + '">\n' : '') +
      (site.shareImage ? '<meta property="og:image" content="' + esc(abs(site.shareImage)) + '">\n' : '') +
      '<meta name="twitter:card" content="summary_large_image">\n' +
      (site.favicon ? '<link rel="icon" href="' + esc(asset(site.favicon)) + '">\n' : '') +
      '<script>' + themeScript + '</script>\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      '<link href="https://fonts.googleapis.com/css2?' + font.families.map(function (f) { return 'family=' + f; }).join('&') + '&display=swap" rel="stylesheet">\n' +
      css.map(function (h) { return '<link rel="stylesheet" href="' + esc(asset(h)) + '">\n'; }).join('') +
      '<style>' + vars + custom + '</style>\n' +
      '<script type="application/ld+json">' + JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Person', name: c.profile.name, jobTitle: c.profile.title,
        url: base || undefined, image: c.profile.avatar ? abs(c.profile.avatar) : undefined,
        sameAs: C.list(c.profile.socials).map(function (s) { return s.url; }).filter(function (u) { return /^https?:/.test(u || ''); })
      }).replace(/</g, '\\u003c') + '</script>\n' +
      (ga && /^[A-Z0-9-]+$/i.test(ga) && !opts.preview
        ? '<script async src="https://www.googletagmanager.com/gtag/js?id=' + esc(ga) + '"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","' + esc(ga) + '");</script>\n'
        : '') +
      '</head>\n';

    var extras = '';
    if (ft.scrollProgress) extras += '<div class="pf-progress" data-progress aria-hidden="true"></div>';
    var floats = '';
    if (tpl.floatingToggle && th.allowToggle) floats += '<button class="pf-fab pf-fab-theme" data-theme-toggle aria-label="Switch light / dark mode">' + C.icon('moon-outline', 'pf-moon') + C.icon('sunny-outline', 'pf-sun') + '</button>';
    if (ft.backToTop) floats += '<button class="pf-fab pf-fab-top" data-to-top aria-label="Back to top">' + C.icon('arrow-up-outline') + '</button>';
    var wa = ft.whatsapp || {};
    var waNum = String(wa.number || '').replace(/[^\d]/g, '');
    if (wa.enabled && waNum) {
      floats += '<a class="pf-fab pf-fab-wa" href="https://wa.me/' + waNum + (wa.message ? '?text=' + encodeURIComponent(wa.message) : '') + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + C.icon('logo-whatsapp') + '</a>';
    }

    var cf = ((c.contact || {}).form) || {};
    return head + '<body class="tpl-' + tpl.id + (tpl.kit ? ' k-body' : '') + '" data-sent-title="' + esc(cf.successTitle || 'Message sent!') + '" data-sent-again="' + esc(cf.againText || 'Send another message') + '" data-site-name="' + esc((c.profile || {}).name || '') + '">\n' + extras + bodyHtml +
      '\n<div class="pf-floats' + (tpl.floatsClass ? ' ' + tpl.floatsClass : '') + '">' + floats + '</div>' +
      '\n<div class="pf-toast" data-toast role="status" aria-live="polite">' + C.icon('checkmark-circle', 'pf-toast-ok') + C.icon('alert-circle', 'pf-toast-err') + '<span data-toast-text></span></div>\n' +
      (tpl.scripts || []).map(function (s) { return '<script src="' + esc(asset(s)) + '"></script>\n'; }).join('') +
      '<script src="./assets/js/features.js"></script>\n' +
      '<script type="module" src="https://unpkg.com/ionicons@8.0.13/dist/ionicons/ionicons.esm.js"></script>\n' +
      '<script nomodule src="https://unpkg.com/ionicons@8.0.13/dist/ionicons/ionicons.js"></script>\n' +
      '</body>\n</html>\n';
  };

  // Theme toggle button used inside template navbars
  C.themeToggle = function (c, cls) {
    if (!c.theme.allowToggle) return '';
    return '<button class="' + (cls || 'pf-theme-btn') + '" data-theme-toggle aria-label="Switch light / dark mode">' + C.icon('moon-outline', 'pf-moon') + C.icon('sunny-outline', 'pf-sun') + '</button>';
  };

  C.typed = function (p) {
    var roles = C.list(p.roles).filter(Boolean);
    if (!roles.length) return esc(p.title);
    return '<span class="pf-typed" data-typed=\'' + esc(JSON.stringify(roles)) + '\'>' + esc(roles[0]) + '</span>';
  };

  C.year = function () { return new Date().getFullYear(); };

  // Plain data for interactive scripts (IDE command palette, Hacker Shell commands)
  C.dataScript = function (c) {
    var p = c.profile, r = c.resume, a = c.about;
    var data = {
      name: p.name, title: p.title, tagline: C.plain(p.tagline), roles: C.list(p.roles),
      about: C.list(a.paragraphs).map(C.plain), highlights: C.on(a.highlights) ? C.list(a.highlights.items).map(C.plain) : [],
      services: C.on(a.services) ? C.list(a.services.items).map(function (s) { return s.title; }) : [],
      stats: C.on(a.stats) ? C.list(a.stats.items).map(function (s) { return { value: s.value + (s.suffix || ''), label: s.label }; }) : [],
      skills: C.on(r.skills) ? C.list(r.skills.items).map(function (s) { return { name: s.name, percent: s.percent }; }) : [],
      tools: C.on(r.tools) ? C.list(r.tools.items) : [],
      experience: C.on(r.experience) ? C.list(r.experience.items).map(function (x) { return { title: x.title, org: String(x.organization || '').replace(/^@\s*/, ''), period: x.period }; }) : [],
      education: C.on(r.education) ? C.list(r.education.items).map(function (x) { return { title: x.title, school: C.plain(x.text), period: x.period, score: x.score }; }) : [],
      projects: C.list(c.portfolio.projects).map(function (x) { return { title: x.title, category: x.category, url: x.url }; }),
      posts: C.list(c.blog.posts).map(function (x) { return { title: x.title, url: x.url }; }),
      contacts: C.list(p.contacts).map(function (x) { return { label: x.label, value: x.value, link: x.link }; }),
      socials: C.list(p.socials).map(function (x) { return { label: x.label, url: x.url }; }),
      resume: C.resumeFile(c), pages: C.enabledPages(c)
    };
    return '<script type="application/json" id="pf-data">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>';
  };

  // short fake commit hash from text (Terminal template)
  C.hash = function (str) {
    var h = 2166136261;
    String(str).split('').forEach(function (ch) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); });
    return ('0000000' + (h >>> 0).toString(16)).slice(-7);
  };

  return C;
});
