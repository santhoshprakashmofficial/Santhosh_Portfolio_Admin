/* IDE — the portfolio as a code editor: explorer, tabs, typing code, foldable JSON, command palette, status bar. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  var FILES = {
    home: { name: 'README.md', icon: 'information-circle', cls: 'md' },
    about: { name: 'about.md', icon: 'document-text', cls: 'md' },
    resume: { name: 'resume.json', icon: 'code-slash', cls: 'json' },
    portfolio: { name: 'projects.tsx', icon: 'logo-react', cls: 'tsx' },
    blog: { name: 'CHANGELOG.md', icon: 'newspaper', cls: 'md' },
    contact: { name: 'contact.ts', icon: 'mail', cls: 'ts' }
  };
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'file'; }
  function camel(s) { return slug(s).replace(/-([a-z0-9])/g, function (_, l) { return l.toUpperCase(); }); }
  function str(v) { return '<span class="sx-s">"' + esc(v) + '"</span>'; }
  function key(k) { return '<span class="sx-p">' + esc(k) + '</span>'; }
  function kw(k) { return '<span class="sx-k">' + k + '</span>'; }
  function fileHead(id, sub) {
    var f = FILES[id];
    return '<div class="ide-filehead" data-reveal><span class="ide-ficon ide-' + f.cls + '">' + C.icon(f.icon) + '</span><span>' + esc(f.name) + '</span>' + (sub ? '<em>' + esc(sub) + '</em>' : '') + '</div>';
  }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c), tools = list((c.resume.tools || {}).items);
    var loc = list(p.contacts).filter(function (x) { return /location/i.test(x.label) || /location/.test(x.icon); })[0];
    var code = kw('const') + ' <span class="sx-v">developer</span> <span class="sx-o">=</span> {\n' +
      '  ' + key('name') + ': ' + str(p.name) + ',\n' +
      '  ' + key('role') + ': ' + str(p.title) + ',\n' +
      (loc ? '  ' + key('location') + ': ' + str(loc.value) + ',\n' : '') +
      (tools.length ? '  ' + key('stack') + ': [' + tools.slice(0, 5).map(str).join(', ') + '],\n' : '') +
      '  ' + key('available') + ': <span class="sx-b">' + (on(av) ? 'true' : 'false') + '</span>,\n' +
      '  ' + key('hire') + ': () <span class="sx-o">=&gt;</span> ' + str('let’s talk') + ',\n' +
      '};\n\n' + kw('export default') + ' <span class="sx-v">developer</span>;';
    var shields = '';
    if (on(av) && av.text) shields += '<span class="ide-shield"><b>status</b><i class="ok">' + esc(av.text) + '</i></span>';
    tools.slice(0, 3).forEach(function (t) { shields += '<span class="ide-shield"><b>stack</b><i>' + esc(t) + '</i></span>'; });
    return '<section id="home" class="ide-file ide-hero">' + fileHead('home', 'preview') +
      '<div class="ide-split">' +
      '<div class="ide-pane ide-md" data-reveal>' +
      '<div class="ide-avatar"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"><span class="pf-pulse"></span></div>' +
      '<h1 class="ide-name"><span class="ide-hashmark">#</span> ' + esc(p.name) + '</h1>' +
      '<p class="ide-quote">&gt; currently: <span class="ide-typed">' + C.typed(p) + '</span></p>' +
      (p.tagline ? '<p class="ide-tagline">' + fmt(p.tagline) + '</p>' : '') +
      (shields ? '<div class="ide-shields">' + shields + '</div>' : '') +
      '<div class="ide-cta">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="ide-btn ide-btn-primary" href="#portfolio" data-magnetic>' + C.icon('play') + esc(p.primaryButton || 'View my work') + '</a>' : '') +
      (cv ? '<a class="ide-btn" href="' + esc(cv) + '" target="_blank" rel="noopener" data-magnetic>' + C.icon('download-outline') + esc(p.secondaryButton || 'Download CV') + '</a>' : '') +
      '<button class="ide-btn ide-btn-ghost" type="button" data-palette-open>' + C.icon('search') + 'Search <kbd>Ctrl</kbd><kbd>K</kbd></button>' +
      '</div></div>' +
      '<div class="ide-pane ide-codepane" data-reveal style="--d:.1s"><div class="ide-panetab">' + C.icon('logo-javascript') + 'developer.ts</div>' +
      '<pre class="ide-code"><code data-typecode>' + code + '</code></pre></div>' +
      '</div>' +
      (C.has(c.about.stats) ? '<div class="ide-stats">' + list(c.about.stats.items).map(function (s, i) {
        return '<div class="ide-stat" data-reveal data-tilt style="--d:' + (i * 0.06) + 's"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</div>' : '') +
      '</section>';
  }

  function about(c) {
    var a = c.about, out = '<section id="about" class="ide-file">' + fileHead('about');
    out += '<h2 class="ide-h2" data-reveal><span class="ide-hashmark">#</span> ' + esc(a.heading || 'About me') + '</h2>';
    out += '<div class="ide-prose" data-reveal>' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
    if (C.has(a.services)) {
      out += '<h3 class="ide-h3" data-reveal><span class="ide-hashmark">##</span> ' + esc(a.services.heading) + '</h3><div class="ide-ext">' + list(a.services.items).map(function (s, i) {
        return '<article class="ide-card ide-extcard" data-reveal data-tilt style="--d:' + (i * 0.06) + 's"><div class="ide-ext-top"><span class="ide-ext-icon">' + C.serviceIcon(s.icon, s.title, c.theme.tintIcons) + '</span><div><h4>' + esc(s.title) + '</h4><small>santhosh.' + esc(slug(s.title)) + '</small></div><span class="ide-installed">' + C.icon('checkmark') + 'Installed</span></div>' +
          '<div class="ide-clamp">' + fmt(s.text) + '</div><button class="ide-more" data-expand data-more="Show details ▾" data-less="Hide details ▴">Show details ▾</button></article>';
      }).join('') + '</div>';
    }
    if (C.has(a.highlights)) {
      out += '<h3 class="ide-h3" data-reveal><span class="ide-hashmark">##</span> ' + esc(a.highlights.heading) + '</h3><ul class="ide-todo" data-reveal>' +
        list(a.highlights.items).map(function (x, i) { return '<li style="--i:' + i + '"><span class="ide-check">' + C.icon('checkmark') + '</span><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>';
    }
    if (C.has(a.testimonials)) {
      out += '<h3 class="ide-h3" data-reveal><span class="ide-hashmark">##</span> ' + esc(a.testimonials.heading) + '</h3><div class="ide-ext">' + list(a.testimonials.items).map(function (t) {
        return '<figure class="ide-card ide-review" data-reveal><blockquote>' + fmt(t.text) + '</blockquote><figcaption><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy">' + esc(t.name) + ' <span>★★★★★</span></figcaption></figure>';
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      out += '<h3 class="ide-h3" data-reveal><span class="ide-hashmark">##</span> ' + esc(a.clients.heading) + '</h3><div class="ide-clients" data-reveal>' + list(a.clients.items).map(function (x) {
        return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">');
      }).join('') + '</div>';
    }
    return out + '</section>';
  }

  function jsonBlock(sec, label, isEdu) {
    if (!C.has(sec)) return '';
    return '<div class="ide-card ide-json" data-reveal><p class="ide-json-key">' + key('"' + camel(label) + '"') + ': [</p>' + list(sec.items).map(function (x, i) {
      var rows = [['title', x.title], [isEdu ? 'score' : 'company', isEdu ? x.score : String(x.organization || '').replace(/^@\s*/, '')], ['period', x.period], [isEdu ? 'school' : 'summary', C.plain(x.text)]]
        .filter(function (r) { return r[1]; });
      return '<details class="ide-fold"' + (i < 2 ? ' open' : '') + '><summary><span class="ide-caret">' + C.icon('chevron-forward') + '</span>{ ' + key('"title"') + ': ' + str(x.title) + ' <span class="ide-dots">…</span> }</summary>' +
        '<div class="ide-fold-body">' + rows.map(function (r, j) {
          var val = r[0] === 'company' && x.organizationUrl ? '<a href="' + esc(C.safeUrl(x.organizationUrl)) + '" target="_blank" rel="noopener">' + str(r[1]) + '</a>' : str(r[1]);
          return '<p>' + key('"' + r[0] + '"') + ': ' + val + (j < rows.length - 1 ? ',' : '') + '</p>';
        }).join('') + '</div></details>';
    }).join('') + '<p class="ide-json-key">]</p></div>';
  }

  function resume(c) {
    var r = c.resume, cv = C.resumeFile(c);
    var out = '<section id="resume" class="ide-file">' + fileHead('resume');
    out += '<h2 class="ide-h2" data-reveal><span class="ide-hashmark">{ }</span> ' + esc(r.heading || 'Resume') + '</h2>';
    out += '<p class="ide-hint" data-reveal>' + C.icon('information-circle-outline') + 'Click a line to fold or unfold it.</p>';
    out += '<div class="ide-two">' + jsonBlock(r.experience, r.experience.heading || 'experience', false) + jsonBlock(r.education, r.education.heading || 'education', true) + '</div>';
    if (C.has(r.skills)) {
      out += '<div class="ide-card ide-coverage" data-reveal><div class="ide-panelhead">' + C.icon('pulse') + 'Coverage report — ' + esc(r.skills.heading) + '</div><table><thead><tr><th>Skill</th><th>Level</th><th></th></tr></thead><tbody>' +
        list(r.skills.items).map(function (s) {
          var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
          return '<tr><td>' + esc(s.name) + '</td><td class="ide-cov"><span><i data-skill="' + v + '" style="width:' + v + '%"></i></span></td><td class="ide-pct' + (v >= 85 ? ' hi' : '') + '">' + v + '%</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (C.has(r.tools)) {
      out += '<div class="ide-card ide-pkg" data-reveal><div class="ide-panelhead">' + C.icon('cube-outline') + 'package.json — ' + esc(r.tools.heading) + '</div><pre class="ide-code"><code>' + key('"dependencies"') + ': {\n' +
        list(r.tools.items).map(function (t, i, arr) { return '  ' + key('"' + esc(slug(t)) + '"') + ': ' + str('^latest') + (i < arr.length - 1 ? ',' : ''); }).join('\n') + '\n}</code></pre></div>';
    }
    if (C.has(r.certifications)) {
      out += '<div class="ide-card" data-reveal><div class="ide-panelhead">' + C.icon('ribbon-outline') + esc(r.certifications.heading) + '</div><ul class="ide-list">' + list(r.certifications.items).map(function (x) {
        return '<li>' + C.icon('ribbon') + C.link(x.url, esc(x.title)) + '<small>' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</small></li>';
      }).join('') + '</ul></div>';
    }
    if (cv) out += '<a class="ide-btn ide-btn-primary ide-cv" data-reveal data-magnetic href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('document-text-outline') + esc((r.resumeButton || {}).text || 'View Resume') + '</a>';
    return out + '</section>';
  }

  function portfolio(c) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var out = '<section id="portfolio" class="ide-file">' + fileHead('portfolio');
    out += '<h2 class="ide-h2" data-reveal>' + kw('export function') + ' <span class="sx-f">' + esc(camel(pf.heading || 'Portfolio')) + '</span>()</h2>';
    if (pf.intro) out += '<p class="ide-comment" data-reveal>// ' + esc(pf.intro) + '</p>';
    if (cats.length > 1) {
      out += '<div class="ide-branches" data-pf-filters data-reveal>' + C.icon('git-branch-outline') + '<button class="active" data-pf-filter="all" aria-pressed="true">' + esc(slug(pf.allLabel || 'all')) + '</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(slug(x)) + '</button>'; }).join('') + '</div>';
    }
    out += '<div class="ide-projects">' + projects.map(function (p, i) {
      var tags = C.tags(p.tags);
      return '<article class="ide-card ide-project' + (p.featured ? ' ide-featured' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-reveal data-tilt style="--d:' + ((i % 3) * 0.06) + 's">' + C.link(p.url,
        '<div class="ide-ptab">' + C.icon('globe-outline') + '<span>' + esc(slug(p.title)) + '.live</span>' + C.icon('open-outline', 'ide-open') + '</div>' +
        '<div class="ide-pimg"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"><span class="ide-preview-btn">' + C.icon('eye-outline') + 'Open preview</span></div>' +
        '<div class="ide-pbody"><h3>' + esc(p.title) + '</h3><p class="ide-comment">// ' + esc(p.category) + (p.year ? ' · ' + esc(p.year) : '') + '</p>' +
        (p.description ? '<p class="ide-desc">' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<div class="ide-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (p.note ? '<p class="ide-note">' + C.icon('key-outline') + esc(p.note) + '</p>' : '') + '</div>') + '</article>';
    }).join('') + '</div>';
    return out + '</section>';
  }

  function blog(c) {
    var b = c.blog;
    return '<section id="blog" class="ide-file">' + fileHead('blog') + '<h2 class="ide-h2" data-reveal><span class="ide-hashmark">#</span> ' + esc(b.heading || 'Blog') + '</h2><ol class="ide-changelog">' +
      list(b.posts).map(function (p, i) {
        return '<li data-reveal>' + C.link(p.url, '<span class="ide-ver">v' + (list(b.posts).length - i) + '.0.0</span><div><h3>' + esc(p.title) + '</h3><p>' + fmt(p.excerpt) + '</p><small>' + C.formatDate(p.date) + ' · ' + esc(p.category) + '</small></div>' + C.icon('arrow-forward', 'ide-go')) + '</li>';
      }).join('') + '</ol></section>';
  }

  function contact(c) {
    var ct = c.contact, p = c.profile, f = ct.form || {}, email = C.email(c);
    var out = '<section id="contact" class="ide-file">' + fileHead('contact');
    out += '<h2 class="ide-h2" data-reveal>' + kw('async function') + ' <span class="sx-f">' + esc(camel(ct.heading || 'contact')) + '</span>()</h2>';
    if (ct.intro) out += '<p class="ide-comment ide-big" data-reveal>// ' + esc(ct.intro) + '</p>';
    out += '<div class="ide-two">';
    if (on(f)) {
      out += '<form action="https://api.web3forms.com/submit" method="POST" class="ide-card ide-form" data-form data-reveal data-success="' + esc(f.successMessage) + '" data-error="' + esc(f.errorMessage) + '">' +
        '<input type="hidden" name="access_key" value="' + esc(f.web3formsKey) + '"><input type="hidden" name="subject" value="' + esc(f.emailSubject) + '">' +
        '<input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">' +
        '<p>' + kw('await') + ' <span class="sx-f">sendMessage</span>({</p>' +
        '<label class="ide-field"><span>' + key('name') + ':</span><input class="ide-input" name="fullname" required data-form-input placeholder="' + esc(f.namePlaceholder) + '"></label>' +
        '<label class="ide-field"><span>' + key('email') + ':</span><input class="ide-input" type="email" name="email" required data-form-input placeholder="' + esc(f.emailPlaceholder) + '"></label>' +
        '<label class="ide-field ide-field-msg"><span>' + key('message') + ':</span><textarea class="ide-input" name="message" rows="4" required data-form-input placeholder="' + esc(f.messagePlaceholder) + '"></textarea></label>' +
        '<p>});</p><button class="ide-btn ide-btn-primary" type="submit" data-form-btn>' + C.icon('play') + '<span>' + esc(f.buttonText || 'Run') + '</span></button></form>';
    }
    out += '<div class="ide-card ide-contactinfo" data-reveal><div class="ide-panelhead">' + C.icon('person-circle-outline') + 'contact.json</div><ul class="ide-list">' + list(p.contacts).map(function (x) {
      return '<li>' + C.icon(x.icon) + '<small>' + esc(x.label) + '</small>' + C.link(x.link, esc(x.value)) + '</li>';
    }).join('') + '</ul><div class="ide-socials">' + list(p.socials).map(function (s) {
      return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" data-magnetic>' + C.icon(s.icon) + esc(s.label) + '</a>';
    }).join('') + '</div>' + (email ? '<button class="ide-btn ide-copy" type="button" data-copy="' + esc(email.value) + '">' + C.icon('copy-outline') + '<span>Copy email</span></button>' : '') + '</div>';
    out += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += '<div class="ide-card ide-map" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return out + '</section>';
  }

  function terminalPanel(c) {
    var n = list(c.portfolio.projects).length, tools = list((c.resume.tools || {}).items);
    var lines = [
      '<span class="sx-k">$</span> npm run build',
      '<span class="ok">✓</span> Compiled about.md, resume.json',
      '<span class="ok">✓</span> Bundled ' + n + ' live projects',
      tools.length ? '<span class="ok">✓</span> Linked ' + tools.length + ' tools: ' + esc(tools.slice(0, 4).join(', ')) + (tools.length > 4 ? '…' : '') : '',
      '<span class="ok">✓</span> 0 errors · 0 warnings',
      '<span class="sx-s">➜</span> Ready. ' + esc((c.profile.availability || {}).text || 'Open to new projects') + ' 🚀'
    ].filter(Boolean);
    return '<div class="ide-terminal" data-reveal><div class="ide-term-tabs"><span>PROBLEMS</span><span>OUTPUT</span><span class="active">TERMINAL</span><span class="ide-term-spacer"></span>' + C.icon('add') + C.icon('chevron-up') + '</div>' +
      '<div class="ide-term-body">' + lines.map(function (l, i) { return '<p style="--i:' + i + '">' + l + '</p>'; }).join('') + '<p class="ide-term-prompt" style="--i:' + lines.length + '"><span class="sx-k">$</span> <span class="ide-blink"></span></p></div></div>';
  }

  var T = {
    id: 'ide',
    label: 'IDE (Code Editor)',
    description: 'Your portfolio as a code editor: file explorer, tabs, code typing itself, foldable JSON and a Ctrl+K command palette.',
    mode: 'dark',
    font: 'mono',
    css: ['assets/css/ide.css'],
    scripts: ['assets/js/ide.js'],
    floatsClass: 'pf-floats-status',
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      var all = ['home'].concat(pages);
      var label = function (k) { return k === 'home' ? FILES.home.name : FILES[k].name; };
      var fileLink = function (k) { return '<a href="#' + k + '" data-file="' + esc(label(k)) + '"><span class="ide-ficon ide-f' + FILES[k].cls + '">' + C.icon(FILES[k].icon) + '</span><span>' + esc(label(k)) + '</span></a>'; };
      var user = slug((p.name || 'me').split(' ')[0]);
      return '<div class="ide-app">' +
        '<header class="ide-titlebar" data-header><span class="ide-dots"><i></i><i></i><i></i></span>' +
        '<button class="ide-burger" data-nav-toggle aria-label="Files" aria-expanded="false">' + C.icon('menu') + '</button>' +
        '<span class="ide-apptitle">' + esc(user) + ' — portfolio</span>' +
        '<button class="ide-search" type="button" data-palette-open>' + C.icon('search') + '<span>Search ' + esc(p.name) + '</span><kbd>Ctrl K</kbd></button>' +
        '<div class="ide-tactions">' + C.themeToggle(c, 'ide-icon-btn') + '</div></header>' +
        '<aside class="ide-activity" aria-hidden="true"><span class="active">' + C.icon('copy-outline') + '</span><span data-palette-open>' + C.icon('search-outline') + '</span><span>' + C.icon('git-branch-outline') + '</span><span>' + C.icon('extension-puzzle-outline') + '</span><span class="ide-act-bottom">' + C.icon('person-circle-outline') + '</span></aside>' +
        '<nav class="ide-explorer" data-nav data-spy aria-label="Files"><p class="ide-ex-title">EXPLORER</p><p class="ide-ex-folder">' + C.icon('chevron-down') + 'PORTFOLIO</p>' +
        all.map(fileLink).join('') +
        '<p class="ide-ex-folder ide-ex-sub">' + C.icon('chevron-down') + 'projects</p>' +
        list(c.portfolio.projects).slice(0, 8).map(function (x) { return C.link(x.url, '<span class="ide-ficon ide-fweb">' + C.icon('globe-outline') + '</span><span>' + esc(slug(x.title)) + '.live</span>', 'ide-ex-proj'); }).join('') +
        '<p class="ide-ex-title ide-ex-outline">OUTLINE</p><p class="ide-outline">' + C.icon('cube-outline') + esc(p.title) + '</p></nav>' +
        '<main class="ide-main"><div class="ide-tabs" data-spy>' + all.map(function (k) { return '<a href="#' + k + '"><span class="ide-ficon ide-f' + FILES[k].cls + '">' + C.icon(FILES[k].icon) + '</span>' + esc(label(k)) + '<i>' + C.icon('close') + '</i></a>'; }).join('') + '</div>' +
        '<div class="ide-crumbs">portfolio ' + C.icon('chevron-forward') + ' <span data-crumb>README.md</span></div>' +
        '<div class="ide-editor">' + hero(c, pages) + pages.map(function (k) { return fn[k](c); }).join('') + terminalPanel(c) +
        '<footer class="ide-footer">© <span data-year>' + C.year() + '</span> ' + esc(p.name) + (c.features.footerText ? ' · ' + esc(c.features.footerText) : '') + '</footer></div></main>' +
        '<footer class="ide-status"><span class="ide-st-branch">' + C.icon('git-branch-outline') + 'main</span><span>' + C.icon('sync-outline') + '</span><span class="ide-st-ok">' + C.icon('close-circle-outline') + '0 ' + C.icon('warning-outline') + '0</span>' +
        '<span class="ide-st-spacer"></span><span data-lncol>Ln 1, Col 1</span><span class="ide-st-hide">Spaces: 2</span><span class="ide-st-hide">UTF-8</span><span class="ide-st-hide">{ } ' + esc(p.title) + '</span><span>' + C.icon('notifications-outline') + '</span></footer>' +
        '</div>' +
        '<div class="ide-palette" data-palette hidden><div class="ide-pal-box" role="dialog" aria-label="Command palette"><div class="ide-pal-input">' + C.icon('search') + '<input type="text" placeholder="Type to search sections, projects and actions…" data-palette-input aria-label="Search"></div><ul data-palette-list></ul><p class="ide-pal-foot"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</p></div></div>' +
        C.dataScript(c);
    }
  };
  C.templates[T.id] = T;
  return T;
});
