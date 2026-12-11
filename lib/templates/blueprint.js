/* Blueprint — engineering drawing: grid paper, crosshair cursor with live coordinates, circuit traces drawn on scroll, dimension lines and title blocks. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;
  function n2(n) { return String(n).padStart(2, '0'); }
  function initials(name) { return String(name || '').split(/\s+/).filter(Boolean).slice(0, 3).map(function (w) { return w[0]; }).join('').toUpperCase(); }

  function sheet(id, n, label, title, inner) {
    return '<section id="' + id + '" class="bp-sheet">' +
      '<div class="bp-sheet-head" data-reveal><span class="bp-tag">SHEET ' + n2(n) + '</span><span class="bp-rule"></span><span class="bp-ref">REF: ' + esc(String(label).toUpperCase()) + '</span></div>' +
      '<h2 class="bp-h2" data-reveal>' + esc(title) + '</h2>' + inner + '</section>';
  }
  function dim(text) { return '<div class="bp-dim" data-reveal><i></i><span>' + esc(text) + '</span><i></i></div>'; }

  function circuit() {
    // decorative PCB-style traces that "draw" themselves when revealed
    return '<svg class="bp-circuit" viewBox="0 0 520 420" fill="none" aria-hidden="true" data-reveal>' +
      '<g class="bp-traces">' +
      '<path d="M20 60 H160 L200 100 H330"/><path d="M20 140 H110 L150 180 H260 L300 140 H500"/>' +
      '<path d="M60 400 V300 L100 260 H220"/><path d="M500 260 H400 L360 300 V400"/>' +
      '<path d="M330 100 V40 H460"/><path d="M260 180 V230 L300 270 H340"/>' +
      '</g><g class="bp-pads">' +
      '<circle cx="330" cy="100" r="6"/><circle cx="500" cy="140" r="6"/><circle cx="220" cy="260" r="6"/><circle cx="460" cy="40" r="6"/><circle cx="340" cy="270" r="6"/><circle cx="20" cy="60" r="6"/><circle cx="20" cy="140" r="6"/>' +
      '</g><rect class="bp-chip" x="190" y="300" width="130" height="80" rx="4"/>' +
      '<g class="bp-pins"><path d="M205 300 v-12 M225 300 v-12 M245 300 v-12 M265 300 v-12 M285 300 v-12 M305 300 v-12 M205 380 v12 M225 380 v12 M245 380 v12 M265 380 v12 M285 380 v12 M305 380 v12"/></g>' +
      '<text x="255" y="346" text-anchor="middle">CPU-' + C.year() + '</text>' +
      '<circle class="bp-pulse" r="4"><animateMotion dur="5s" repeatCount="indefinite" path="M20 140 H110 L150 180 H260 L300 140 H500"/></circle>' +
      '<circle class="bp-pulse" r="4"><animateMotion dur="4s" begin="1.2s" repeatCount="indefinite" path="M20 60 H160 L200 100 H330 V40 H460"/></circle>' +
      '</svg>';
  }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    return '<section id="home" class="bp-hero">' +
      '<div class="bp-hero-text">' +
      (on(av) && av.text ? '<p class="bp-avail" data-reveal><span class="pf-pulse"></span>' + esc(av.text) + '</p>' : '') +
      '<p class="bp-kicker" data-reveal>PROJECT: PORTFOLIO · REV ' + C.year() + '.A</p>' +
      '<h1 class="bp-name" data-reveal>' + esc(p.name) + '</h1>' +
      dim('ROLE ⟶ ' + (list(p.roles)[0] || p.title || '')) +
      '<p class="bp-role" data-reveal><span class="bp-label">SPEC:</span> ' + C.typed(p) + '</p>' +
      (p.tagline ? '<p class="bp-tagline" data-reveal>' + fmt(p.tagline) + '</p>' : '') +
      '<div class="bp-cta" data-reveal>' +
      (pages.indexOf('portfolio') > -1 ? '<a class="bp-btn bp-btn-primary" href="#portfolio" data-magnetic>' + esc(p.primaryButton || 'View my work') + ' →</a>' : '') +
      (cv ? '<a class="bp-btn" href="' + esc(cv) + '" target="_blank" rel="noopener" data-magnetic>' + esc(p.secondaryButton || 'Download CV') + '</a>' : '') +
      '</div></div>' +
      '<div class="bp-hero-art">' +
      '<figure class="bp-portrait" data-reveal data-tilt><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '" width="260" height="260"><figcaption>FIG. 01 — ' + esc(initials(p.name)) + ' / ELEVATION</figcaption>' +
      '<span class="bp-corner bp-c1"></span><span class="bp-corner bp-c2"></span><span class="bp-corner bp-c3"></span><span class="bp-corner bp-c4"></span></figure>' +
      circuit() + '</div></section>';
  }

  function stats(c) {
    if (!C.has(c.about.stats)) return '';
    return '<div class="bp-stats">' + list(c.about.stats.items).map(function (s, i) {
      return '<div class="bp-stat" data-reveal data-tilt style="--d:' + (i * 0.08) + 's"><span class="bp-label">M-' + n2(i + 1) + '</span><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
    }).join('') + '</div>';
  }

  function about(c, n) {
    var a = c.about, inner = '<div class="bp-text" data-reveal>' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>' + stats(c);
    if (C.has(a.services)) {
      inner += dim('COMPONENTS · ' + list(a.services.items).length + ' UNITS') + '<div class="bp-parts">' + list(a.services.items).map(function (s, i) {
        return '<article class="bp-part" data-reveal data-tilt><div class="bp-part-top"><span class="bp-label">PART NO. ' + n2(i + 1) + '-' + String.fromCharCode(65 + i) + '</span>' + C.serviceIcon(s.icon, s.title, true, 'bp-icon') + '</div><h3>' + esc(s.title) + '</h3><div class="bp-clamp">' + fmt(s.text) + '</div><button class="bp-more" data-expand data-more="+ Expand spec" data-less="− Collapse">+ Expand spec</button></article>';
      }).join('') + '</div>';
    }
    if (C.has(a.highlights)) {
      inner += dim('NOTES') + '<ol class="bp-notes" data-reveal>' + list(a.highlights.items).map(function (x) { return '<li><span>' + fmt(x) + '</span></li>'; }).join('') + '</ol>';
    }
    if (C.has(a.testimonials)) {
      inner += dim('FIELD REPORTS') + '<div class="bp-parts">' + list(a.testimonials.items).map(function (t) {
        return '<figure class="bp-part" data-reveal><blockquote>“' + fmt(t.text) + '”</blockquote><figcaption>— ' + esc(t.name) + '</figcaption></figure>';
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      inner += '<div class="bp-clients" data-reveal>' + list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>';
    }
    return sheet('about', n, C.pageLabel(c, 'about'), a.heading || 'About me', inner);
  }

  function timeline(sec, label, isEdu) {
    if (!C.has(sec)) return '';
    return '<div class="bp-col"><h3 class="bp-h3" data-reveal>' + esc(label) + '</h3><ol class="bp-timeline">' + list(sec.items).map(function (x) {
      return '<li data-reveal><span class="bp-node"></span><span class="bp-label">' + esc(x.period) + '</span><h4>' + esc(x.title) + '</h4>' +
        (isEdu ? (x.score ? '<span class="bp-badge">' + esc(x.score) + '</span>' : '') : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'bp-org') : '')) +
        (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</li>';
    }).join('') + '</ol></div>';
  }

  function resume(c, n) {
    var r = c.resume, cv = C.resumeFile(c);
    var inner = '<div class="bp-two">' + timeline(r.experience, (r.experience || {}).title || 'Experience', false) + timeline(r.education, (r.education || {}).title || 'Education', true) + '</div>';
    if (C.has(r.skills)) {
      inner += dim('TOLERANCES · SKILL LEVEL %') + '<ul class="bp-gauges">' + list(r.skills.items).map(function (s) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<li data-reveal><svg viewBox="0 0 120 70" aria-hidden="true"><path class="bp-g-bg" d="M10 62 A50 50 0 0 1 110 62"/><path class="bp-g-fg" d="M10 62 A50 50 0 0 1 110 62" pathLength="100" style="--v:' + v + '"/></svg><strong>' + v + '<small>%</small></strong><span>' + esc(s.name) + '</span></li>';
      }).join('') + '</ul>';
    }
    if (C.has(r.tools)) {
      inner += dim('BILL OF MATERIALS') + '<table class="bp-bom" data-reveal><thead><tr><th>#</th><th>Item</th><th>Qty</th></tr></thead><tbody>' + list(r.tools.items).map(function (t, i) {
        return '<tr><td>' + n2(i + 1) + '</td><td>' + esc(t) + '</td><td>1</td></tr>';
      }).join('') + '</tbody></table>';
    }
    if (C.has(r.certifications)) {
      inner += dim('CERTIFICATIONS') + '<ul class="bp-notes bp-certs">' + list(r.certifications.items).map(function (x) {
        return '<li><span>' + C.link(x.url, esc(x.title)) + ' <span class="bp-label">' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</span></span></li>';
      }).join('') + '</ul>';
    }
    if (cv) inner += '<a class="bp-btn bp-btn-primary bp-cv" href="' + esc(cv) + '" target="_blank" rel="noopener" data-magnetic>' + esc((r.resumeButton || {}).text || 'View resume') + ' ↗</a>';
    return sheet('resume', n, C.pageLabel(c, 'resume'), r.heading || 'Resume', inner);
  }

  function portfolio(c, n) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var inner = (pf.intro ? '<p class="bp-intro" data-reveal>' + esc(pf.intro) + '</p>' : '');
    if (cats.length > 1) {
      inner += '<div class="bp-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + '</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>';
    }
    inner += '<div class="bp-projects">' + projects.map(function (p, i) {
      var tags = C.tags(p.tags);
      return '<article class="bp-project" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-tilt>' + C.link(p.url,
        '<div class="bp-pimg"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"><span class="bp-scan"></span></div>' +
        '<div class="bp-titleblock"><div><span class="bp-label">TITLE</span><h3>' + esc(p.title) + '</h3></div>' +
        '<div class="bp-tb-row"><span><span class="bp-label">DWG NO.</span>' + n2(i + 1) + '</span><span><span class="bp-label">TYPE</span>' + esc(p.category) + '</span>' + (p.year ? '<span><span class="bp-label">DATE</span>' + esc(p.year) + '</span>' : '') + '</div>' +
        (p.description ? '<p>' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<p class="bp-ptags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>' : '') +
        (p.note ? '<p class="bp-note">' + esc(p.note) + '</p>' : '') + '</div>') + '</article>';
    }).join('') + '</div>';
    return sheet('portfolio', n, C.pageLabel(c, 'portfolio'), pf.heading || 'Portfolio', inner);
  }

  function blog(c, n) {
    var b = c.blog;
    return sheet('blog', n, C.pageLabel(c, 'blog'), b.heading || 'Blog', '<div class="bp-posts">' + list(b.posts).map(function (p, i) {
      return '<article class="bp-post" data-reveal data-tilt>' + C.link(p.url, '<span class="bp-label">LOG ' + n2(i + 1) + ' · ' + esc(p.date) + ' · ' + esc(p.category) + '</span><h3>' + esc(p.title) + '</h3><p>' + esc(C.plain(p.excerpt)) + '</p><span class="bp-read">Read →</span>') + '</article>';
    }).join('') + '</div>');
  }

  function contact(c, n) {
    var ct = c.contact, p = c.profile, f = ct.form || {};
    var inner = (ct.intro ? '<p class="bp-intro" data-reveal>' + esc(ct.intro) + '</p>' : '') + '<div class="bp-two">';
    inner += '<div data-reveal><ul class="bp-cinfo">' + list(p.contacts).map(function (x) {
      return '<li><span class="bp-cicon">' + C.icon(x.icon) + '</span><span><span class="bp-label">' + esc(x.label) + '</span>' + C.link(x.link, esc(x.value)) + '</span></li>';
    }).join('') + '</ul><div class="bp-socials">' + list(p.socials).map(function (s) {
      return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '" data-magnetic>' + C.icon(s.icon) + '</a>';
    }).join('') + '</div></div>';
    if (on(f)) {
      inner += '<form action="https://api.web3forms.com/submit" method="POST" class="bp-form" data-form data-reveal data-success="' + esc(f.successMessage) + '" data-error="' + esc(f.errorMessage) + '">' +
        '<span class="bp-form-tag">CHANGE REQUEST FORM</span>' +
        '<input type="hidden" name="access_key" value="' + esc(f.web3formsKey) + '"><input type="hidden" name="subject" value="' + esc(f.emailSubject) + '"><input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off">' +
        '<label><span class="bp-label">Name</span><input class="bp-input" name="fullname" required data-form-input placeholder="' + esc(f.namePlaceholder) + '"></label>' +
        '<label><span class="bp-label">Email</span><input class="bp-input" type="email" name="email" required data-form-input placeholder="' + esc(f.emailPlaceholder) + '"></label>' +
        '<label><span class="bp-label">Message</span><textarea class="bp-input" name="message" rows="4" required data-form-input placeholder="' + esc(f.messagePlaceholder) + '"></textarea></label>' +
        '<button class="bp-btn bp-btn-primary" type="submit" data-form-btn>' + C.icon('paper-plane') + '<span>' + esc(f.buttonText || 'Send') + '</span></button></form>';
    }
    inner += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) inner += '<div class="bp-map" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return sheet('contact', n, C.pageLabel(c, 'contact'), ct.heading || 'Contact', inner);
  }

  var T = {
    id: 'blueprint',
    label: 'Blueprint',
    description: 'An engineering drawing: grid paper, a crosshair cursor with live X/Y coordinates, circuit traces that draw themselves and title-block project cards.',
    mode: 'dark',
    font: 'tech',
    css: ['assets/css/blueprint.css'],
    scripts: ['assets/js/blueprint.js'],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      return '<div class="bp-grid" aria-hidden="true"></div>' +
        '<div class="bp-cross" data-cross aria-hidden="true"><i class="bp-cx"></i><i class="bp-cy"></i><span data-cross-label>X 0000 · Y 0000</span></div>' +
        '<header class="bp-header" data-header><div class="bp-wrap bp-header-in">' +
        '<a href="#home" class="bp-logo"><span class="bp-logo-mark">' + esc(initials(p.name)) + '</span><span class="bp-logo-text">' + esc(p.name) + '</span></a>' +
        '<nav class="bp-nav" data-nav data-spy>' + pages.map(function (k, i) { return '<a href="#' + k + '"><small>' + n2(i + 1) + '</small>' + esc(C.pageLabel(c, k)) + '</a>'; }).join('') + '</nav>' +
        '<div class="bp-actions">' + C.themeToggle(c, 'bp-icon-btn') +
        '<button class="bp-icon-btn bp-burger" data-nav-toggle aria-label="Menu" aria-expanded="false">' + C.icon('menu') + '</button></div></div></header>' +
        '<main class="bp-wrap bp-frame"><span class="bp-ruler bp-ruler-x" aria-hidden="true"></span><span class="bp-ruler bp-ruler-y" aria-hidden="true"></span>' +
        hero(c, pages) + pages.map(function (k, i) { return fn[k](c, i + 1); }).join('') +
        '<footer class="bp-footer" data-reveal><div><span class="bp-label">DRAWN BY</span>' + esc(p.name) + '</div><div><span class="bp-label">SCALE</span>1 : 1</div><div><span class="bp-label">DATE</span><span data-year>' + C.year() + '</span></div><div><span class="bp-label">SHEET</span>' + n2(pages.length) + ' OF ' + n2(pages.length) + '</div>' +
        (c.features.footerText ? '<div class="bp-foot-wide"><span class="bp-label">NOTE</span>' + esc(c.features.footerText) + '</div>' : '') + '</footer></main>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
