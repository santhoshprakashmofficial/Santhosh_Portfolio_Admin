/* Hacker Shell — CRT terminal with matrix rain, a boot sequence and a real command line visitors can type into. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x'; }
  function n2(n) { return String(n).padStart(2, '0'); }
  function bar(v) { var f = Math.round(v / 5); return '<span class="sh-bar-on">' + '█'.repeat(f) + '</span><span class="sh-bar-off">' + '░'.repeat(20 - f) + '</span>'; }
  function panel(id, n, label, inner, cls) {
    return '<section id="' + id + '" class="sh-wrap sh-section"><div class="sh-panel ' + (cls || '') + '" data-reveal><span class="sh-legend">[ ' + n2(n) + ' :: ' + esc(String(label).toUpperCase()) + ' ]</span>' + inner + '</div></section>';
  }
  function cmd(t) { return '<p class="sh-cmd"><span class="sh-ps">root@portfolio:~#</span> ' + esc(t) + '</p>'; }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    var user = slug((p.name || 'guest').split(' ')[0]);
    var chips = ['help', 'about', 'skills', 'projects', 'contact'].map(function (x) { return '<button type="button" data-shell-run="' + x + '">' + x + '</button>'; }).join('');
    return '<section id="home" class="sh-wrap sh-hero">' +
      '<div class="sh-hero-text">' +
      (on(av) && av.text ? '<p class="sh-status" data-reveal><span class="pf-pulse"></span>STATUS: ' + esc(av.text.toUpperCase()) + '</p>' : '') +
      '<p class="sh-hello" data-reveal>&gt; ACCESS GRANTED. WELCOME TO</p>' +
      '<h1 class="sh-name" data-reveal data-text="' + esc(p.name) + '">' + esc(p.name) + '</h1>' +
      '<p class="sh-role" data-reveal>&gt; ' + C.typed(p) + '</p>' +
      (p.tagline ? '<p class="sh-tagline" data-reveal>' + fmt(p.tagline) + '</p>' : '') +
      '<div class="sh-cta" data-reveal>' +
      (pages.indexOf('portfolio') > -1 ? '<a class="sh-btn sh-btn-primary" href="#portfolio" data-magnetic>[ ' + esc((p.primaryButton || 'View my work').toUpperCase()) + ' ]</a>' : '') +
      (cv ? '<a class="sh-btn" href="' + esc(cv) + '" target="_blank" rel="noopener" data-magnetic>[ ' + esc((p.secondaryButton || 'Download CV').toUpperCase()) + ' ]</a>' : '') +
      '</div></div>' +
      '<div class="sh-term" data-reveal data-shell>' +
      '<div class="sh-term-bar"><span>●</span><span>●</span><span>●</span><b>' + esc(user) + '@portfolio: ~ — interactive</b></div>' +
      '<div class="sh-term-out" data-shell-out aria-live="polite">' +
      '<p class="sh-dim">Portfolio OS v' + C.year() + '.1 — tty1</p>' +
      '<p>Hi! I\'m <b>' + esc(p.name) + '</b>. This terminal really works.</p>' +
      '<p>Type <b class="sh-hl">help</b> and press Enter, or tap a command below.</p>' +
      '</div>' +
      '<form class="sh-term-in" data-shell-form autocomplete="off"><label><span class="sh-ps">guest@' + esc(user) + ':~$</span><input data-shell-input type="text" spellcheck="false" autocapitalize="off" aria-label="Type a command" placeholder="type a command…"></label></form>' +
      '<div class="sh-chips">' + chips + '</div>' +
      '</div>' +
      '</section>';
  }

  function stats(c) {
    if (!C.has(c.about.stats)) return '';
    return '<section class="sh-wrap sh-stats">' + list(c.about.stats.items).map(function (s, i) {
      return '<div class="sh-stat" data-reveal data-tilt style="--d:' + (i * 0.07) + 's"><span class="sh-dim">PROC_' + n2(i + 1) + '</span><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
    }).join('') + '</section>';
  }

  function about(c, n) {
    var a = c.about, inner = cmd('cat about.txt') + '<div class="sh-text">' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
    if (C.has(a.services)) {
      inner += cmd('lsmod | grep services') + '<div class="sh-mods">' + list(a.services.items).map(function (s, i) {
        return '<article class="sh-mod" data-tilt><div class="sh-mod-top">' + C.serviceIcon(s.icon, s.title, true, 'sh-icon') + '<span class="sh-ok">[ LOADED ]</span></div><h3>' + esc(s.title) + '</h3><div class="sh-clamp">' + fmt(s.text) + '</div><button class="sh-more" data-expand data-more="--more" data-less="--less">--more</button></article>';
      }).join('') + '</div>';
    }
    if (C.has(a.highlights)) {
      inner += cmd('cat achievements.log') + '<ul class="sh-checks">' + list(a.highlights.items).map(function (x) { return '<li><span class="sh-ok">[ OK ]</span><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>';
    }
    if (C.has(a.testimonials)) {
      inner += cmd('cat feedback/*') + '<div class="sh-mods">' + list(a.testimonials.items).map(function (t) {
        return '<figure class="sh-mod"><blockquote>"' + fmt(t.text) + '"</blockquote><figcaption>— ' + esc(t.name) + '</figcaption></figure>';
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      inner += cmd('ls clients/') + '<div class="sh-clients">' + list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>';
    }
    return panel('about', n, C.pageLabel(c, 'about'), '<h2 class="sh-h2">' + esc(a.heading || 'About me') + '</h2>' + inner);
  }

  function log(sec, file, isEdu) {
    if (!C.has(sec)) return '';
    return '<div class="sh-log">' + cmd('cat /var/log/' + file) + list(sec.items).map(function (x) {
      var meta = isEdu ? (x.score ? ' <span class="sh-hl">[' + esc(x.score) + ']</span>' : '') : (x.organization ? ' ' + C.link(x.organizationUrl, esc(x.organization), 'sh-hl') : '');
      return '<div class="sh-log-row"><span class="sh-dim">[' + esc(x.period) + ']</span><div><h4>' + esc(x.title) + meta + '</h4>' + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</div></div>';
    }).join('') + '</div>';
  }

  function resume(c, n) {
    var r = c.resume, cv = C.resumeFile(c);
    var inner = '<h2 class="sh-h2">' + esc(r.heading || 'Resume') + '</h2><div class="sh-two">' + log(r.experience, 'career.log', false) + log(r.education, 'education.log', true) + '</div>';
    if (C.has(r.skills)) {
      inner += cmd('./skills --benchmark') + '<ul class="sh-bars">' + list(r.skills.items).map(function (s) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<li><span class="sh-bar-name">' + esc(s.name) + '</span><span class="sh-bar">[' + bar(v) + ']</span><span class="sh-hl">' + v + '%</span></li>';
      }).join('') + '</ul>';
    }
    if (C.has(r.tools)) {
      inner += cmd('ls /usr/local/bin') + '<ul class="sh-ls">' + list(r.tools.items).map(function (t) { return '<li>' + esc(slug(t)) + '</li>'; }).join('') + '</ul>';
    }
    if (C.has(r.certifications)) {
      inner += cmd('ls ~/certificates') + '<ul class="sh-checks">' + list(r.certifications.items).map(function (x) {
        return '<li><span class="sh-ok">[CERT]</span><span>' + C.link(x.url, esc(x.title)) + ' <span class="sh-dim">— ' + esc(x.issuer) + (x.year ? ', ' + esc(x.year) : '') + '</span></span></li>';
      }).join('') + '</ul>';
    }
    if (cv) inner += '<a class="sh-btn sh-btn-primary sh-cv" href="' + esc(cv) + '" target="_blank" rel="noopener" data-magnetic>[ OPEN ' + esc(String((r.resumeButton || {}).text || 'resume').toUpperCase()) + ' ]</a>';
    return panel('resume', n, C.pageLabel(c, 'resume'), inner);
  }

  function portfolio(c, n) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var inner = '<h2 class="sh-h2">' + esc(pf.heading || 'Portfolio') + '</h2>' + (pf.intro ? '<p class="sh-dim">// ' + esc(pf.intro) + '</p>' : '');
    if (cats.length > 1) {
      inner += '<div class="sh-filters" data-pf-filters><span class="sh-ps">$ ls projects</span><button class="active" data-pf-filter="all" aria-pressed="true">--all</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">--' + esc(slug(x)) + '</button>'; }).join('') + '</div>';
    }
    inner += '<div class="sh-projects">' + projects.map(function (p, i) {
      var tags = C.tags(p.tags);
      return '<article class="sh-project' + (p.featured ? ' sh-featured' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-tilt>' + C.link(p.url,
        '<div class="sh-pimg"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"><span class="sh-pid">PID ' + (1000 + i * 37) + '</span></div>' +
        '<div class="sh-pbody"><h3>' + esc(p.title) + '</h3><p class="sh-dim">' + esc(p.category) + (p.year ? ' · ' + esc(p.year) : '') + '</p>' +
        (p.description ? '<p class="sh-desc">' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<p class="sh-tags">' + tags.map(function (t) { return '#' + esc(slug(t)); }).join(' ') + '</p>' : '') +
        (p.note ? '<p class="sh-note">' + esc(p.note) + '</p>' : '') +
        (p.url ? '<span class="sh-run">&gt; open ↗</span>' : '') + '</div>') + '</article>';
    }).join('') + '</div>';
    return panel('portfolio', n, C.pageLabel(c, 'portfolio'), inner);
  }

  function blog(c, n) {
    var b = c.blog;
    return panel('blog', n, C.pageLabel(c, 'blog'), '<h2 class="sh-h2">' + esc(b.heading || 'Blog') + '</h2>' + cmd('tail -n 10 blog.log') + '<ul class="sh-posts">' +
      list(b.posts).map(function (p) {
        return '<li>' + C.link(p.url, '<span class="sh-dim">' + esc(p.date) + '</span><span><strong>' + esc(p.title) + '</strong><small>' + esc(C.plain(p.excerpt)) + '</small></span><span class="sh-hl">' + esc(p.category) + '</span>') + '</li>';
      }).join('') + '</ul>');
  }

  function contact(c, n) {
    var ct = c.contact, p = c.profile, f = ct.form || {};
    var inner = '<h2 class="sh-h2">' + esc(ct.heading || 'Contact') + '</h2>' + (ct.intro ? '<p class="sh-big">&gt; ' + esc(ct.intro) + '<span class="sh-cursor"></span></p>' : '');
    inner += '<div class="sh-two">';
    inner += '<div>' + cmd('cat contact.cfg') + '<ul class="sh-cfg">' + list(p.contacts).map(function (x) {
      return '<li><span class="sh-dim">' + esc(slug(x.label).toUpperCase()) + '=</span>' + C.link(x.link, esc(x.value)) + '</li>';
    }).join('') + '</ul><div class="sh-socials">' + list(p.socials).map(function (s) {
      return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" data-magnetic>' + C.icon(s.icon) + '<span>' + esc(s.label) + '</span></a>';
    }).join('') + '</div></div>';
    if (on(f)) {
      inner += '<form action="https://api.web3forms.com/submit" method="POST" class="sh-form" data-form data-success="' + esc(f.successMessage) + '" data-error="' + esc(f.errorMessage) + '">' + cmd('./send_message.sh') +
        '<input type="hidden" name="access_key" value="' + esc(f.web3formsKey) + '"><input type="hidden" name="subject" value="' + esc(f.emailSubject) + '"><input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">' +
        '<label><span>name&gt;</span><input class="sh-input" name="fullname" required data-form-input placeholder="' + esc(f.namePlaceholder) + '"></label>' +
        '<label><span>email&gt;</span><input class="sh-input" type="email" name="email" required data-form-input placeholder="' + esc(f.emailPlaceholder) + '"></label>' +
        '<label class="sh-msg"><span>msg&gt;</span><textarea class="sh-input" name="message" rows="4" required data-form-input placeholder="' + esc(f.messagePlaceholder) + '"></textarea></label>' +
        '<button class="sh-btn sh-btn-primary" type="submit" data-form-btn><span>[ ' + esc(String(f.buttonText || 'Send').toUpperCase()) + ' ]</span></button></form>';
    }
    inner += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) inner += '<div class="sh-map"><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return panel('contact', n, C.pageLabel(c, 'contact'), inner);
  }

  var T = {
    id: 'shell',
    label: 'Hacker Shell',
    description: 'Matrix code rain, a boot-up sequence and a working terminal: visitors type commands like help, projects or contact.',
    mode: 'dark',
    font: 'crt',
    css: ['assets/css/shell.css'],
    scripts: ['assets/js/shell.js'],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      var user = slug((p.name || 'guest').split(' ')[0]);
      var tools = list((c.resume.tools || {}).items);
      var boot = ['Initialising portfolio kernel…', 'Mounting /home/' + user, 'Loading modules: ' + (tools.slice(0, 4).join(', ') || 'core'), 'Starting network services', 'Decrypting profile: ' + (p.name || ''), 'All systems operational'];
      return '<canvas class="sh-rain" data-rain aria-hidden="true"></canvas><div class="sh-crt" aria-hidden="true"></div>' +
        '<div class="sh-boot" data-boot aria-hidden="true"><div class="sh-boot-in">' + boot.map(function (l, i) { return '<p style="--i:' + i + '"><span class="sh-ok">[  OK  ]</span> ' + esc(l) + '</p>'; }).join('') +
        '<div class="sh-boot-bar"><i></i></div><p class="sh-dim sh-boot-skip">press any key or tap to skip</p></div></div>' +
        '<header class="sh-header" data-header><div class="sh-wrap sh-header-in">' +
        '<a href="#home" class="sh-logo">[ ' + esc(user) + '@portfolio ]<span class="sh-cursor"></span></a>' +
        '<nav class="sh-nav" data-nav data-spy>' + pages.map(function (k) { return '<a href="#' + k + '">./' + esc(slug(C.pageLabel(c, k))) + '</a>'; }).join('') + '</nav>' +
        '<div class="sh-actions">' + C.themeToggle(c, 'sh-icon-btn') +
        '<button class="sh-icon-btn sh-burger" data-nav-toggle aria-label="Menu" aria-expanded="false">' + C.icon('menu') + '</button></div></div></header>' +
        '<main>' + hero(c, pages) + stats(c) + pages.map(function (k, i) { return fn[k](c, i + 1); }).join('') + '</main>' +
        '<footer class="sh-wrap sh-footer"><span>$ logout — connection to ' + esc(user) + '@portfolio closed.</span><span>© <span data-year>' + C.year() + '</span> ' + esc(p.name) + (c.features.footerText ? ' · ' + esc(c.features.footerText) : '') + '</span></footer>' +
        C.dataScript(c);
    }
  };
  C.templates[T.id] = T;
  return T;
});
