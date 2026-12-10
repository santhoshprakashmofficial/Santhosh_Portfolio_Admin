/* Neo-Brutal — loud, playful and confident: thick borders, hard shadows, colour blocks and stickers. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function head(n, label, title, intro) {
    return '<div class="nb-head" data-reveal><span class="nb-tag">' + String(n).padStart(2, '0') + ' / ' + esc(label) + '</span><h2>' + esc(title) + '</h2>' + (intro ? '<p>' + fmt(intro) + '</p>' : '') + '</div>';
  }

  function badge(text) {
    var t = String(text || 'Available').toUpperCase();
    if (t.length > 40) t = 'AVAILABLE FOR WORK';
    var ring = (t + ' ✦ ').repeat(t.length < 20 ? 2 : 1);
    return '<div class="nb-badge" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><path id="nbCircle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>' +
      '<text><textPath href="#nbCircle" textLength="485" lengthAdjust="spacing">' + esc(ring) + '</textPath></text></svg><span>' + C.icon('flash') + '</span></div>';
  }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    return '<section id="home" class="nb-wrap nb-hero">' +
      '<div class="nb-hero-text">' +
      '<span class="nb-sticker" data-reveal>👋 Hi there, I\'m</span>' +
      '<h1 class="nb-name" data-reveal style="--d:.05s">' + esc(p.name) + '</h1>' +
      '<p class="nb-role" data-reveal style="--d:.1s"><mark>' + C.typed(p) + '</mark></p>' +
      (p.tagline ? '<p class="nb-tagline" data-reveal style="--d:.15s">' + fmt(p.tagline) + '</p>' : '') +
      '<div class="nb-cta" data-reveal style="--d:.2s">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="nb-btn nb-btn-a" href="#portfolio">' + esc(p.primaryButton || 'View my work') + C.icon('arrow-forward') + '</a>' : '') +
      (cv ? '<a class="nb-btn" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('download-outline') + esc(p.secondaryButton || 'Download CV') + '</a>' : '') +
      '</div></div>' +
      '<div class="nb-hero-art" data-reveal style="--d:.1s">' +
      '<div class="nb-photo"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"></div>' +
      (on(av) && av.text ? badge(av.text) : '') +
      '<span class="nb-chip nb-chip-1">' + esc(p.title) + '</span>' +
      '<ul class="nb-hero-socials">' + list(p.socials).map(function (s) { return '<li><a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '">' + C.icon(s.icon) + '</a></li>'; }).join('') + '</ul>' +
      '</div></section>';
  }

  function band(c) {
    var items = list((c.resume.tools || {}).items).concat(list(c.profile.roles));
    if (!items.length) return '';
    var h = items.map(function (t) { return '<span>' + esc(t) + '</span><i>✱</i>'; }).join('');
    return '<div class="nb-band" aria-hidden="true"><div class="nb-band-track">' + h + h + '</div></div>';
  }

  function about(c, n) {
    var a = c.about, out = '<section id="about" class="nb-wrap nb-section">' + head(n, C.pageLabel(c, 'about'), a.heading || 'About me');
    out += '<div class="nb-about"><div class="nb-card nb-about-text" data-reveal>' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
    if (C.has(a.stats)) {
      out += '<div class="nb-stats">' + list(a.stats.items).map(function (s, i) {
        return '<div class="nb-card nb-stat nb-fill-' + (i % 4) + '" data-reveal style="--d:' + (i * 0.06) + 's"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</div>';
    }
    out += '</div>';
    if (C.has(a.services)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(a.services.heading) + '</h3><div class="nb-services">' + list(a.services.items).map(function (s, i) {
        return '<article class="nb-card nb-service" data-reveal style="--d:' + (i * 0.06) + 's"><div class="nb-svc-top nb-fill-' + (i % 4) + '"><span class="nb-svc-icon">' + C.serviceIcon(s.icon, s.title, false) + '</span><span class="nb-num">' + String(i + 1).padStart(2, '0') + '</span></div>' +
          '<div class="nb-svc-body"><h4>' + esc(s.title) + '</h4><div class="nb-clamp">' + fmt(s.text) + '</div><button class="nb-more" data-expand data-more="Read more ↓" data-less="Show less ↑">Read more ↓</button></div></article>';
      }).join('') + '</div>';
    }
    if (C.has(a.highlights)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(a.highlights.heading) + '</h3><ul class="nb-card nb-checks" data-reveal>' +
        list(a.highlights.items).map(function (x) { return '<li><span class="nb-check">' + C.icon('checkmark-sharp') + '</span><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>';
    }
    if (C.has(a.testimonials)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(a.testimonials.heading) + '</h3><div class="nb-services">' + list(a.testimonials.items).map(function (t, i) {
        return '<figure class="nb-card nb-quote nb-fill-' + ((i + 1) % 4) + '" data-reveal><blockquote>“' + fmt(t.text) + '”</blockquote><figcaption><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy">' + esc(t.name) + '</figcaption></figure>';
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(a.clients.heading) + '</h3><div class="nb-card nb-clients" data-reveal>' +
        list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>';
    }
    return out + '</section>';
  }

  function timeline(sec, isEdu) {
    if (!C.has(sec)) return '';
    return '<div class="nb-col"><h3 class="nb-h3" data-reveal>' + esc(sec.heading) + '</h3><ol class="nb-tl">' + list(sec.items).map(function (x) {
      var meta = isEdu ? (x.score ? '<span class="nb-pill">' + esc(x.score) + '</span>' : '') : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'nb-org') : '');
      return '<li class="nb-card" data-reveal><span class="nb-period">' + esc(x.period) + '</span><h4>' + esc(x.title) + '</h4>' + meta + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</li>';
    }).join('') + '</ol></div>';
  }

  function resume(c, n) {
    var r = c.resume, cv = C.resumeFile(c);
    var out = '<section id="resume" class="nb-wrap nb-section">' + head(n, C.pageLabel(c, 'resume'), r.heading || 'Resume');
    out += '<div class="nb-two">' + timeline(r.experience, false) + timeline(r.education, true) + '</div>';
    if (C.has(r.skills)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(r.skills.heading) + '</h3><ul class="nb-card nb-skills" data-reveal>' + list(r.skills.items).map(function (s, i) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<li><div><span>' + esc(s.name) + '</span><b>' + v + '%</b></div><span class="nb-meter"><i class="nb-fill-' + (i % 3) + '" data-skill="' + v + '" style="width:' + v + '%"></i></span></li>';
      }).join('') + '</ul>';
    }
    if (C.has(r.tools)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(r.tools.heading) + '</h3><ul class="nb-tools" data-reveal>' +
        list(r.tools.items).map(function (t, i) { return '<li class="nb-fill-' + (i % 4) + '">' + esc(t) + '</li>'; }).join('') + '</ul>';
    }
    if (C.has(r.certifications)) {
      out += '<h3 class="nb-h3" data-reveal>' + esc(r.certifications.heading) + '</h3><div class="nb-certs">' + list(r.certifications.items).map(function (x) {
        return '<div class="nb-card nb-cert" data-reveal>' + C.icon('ribbon') + '<div><h4>' + C.link(x.url, esc(x.title)) + '</h4><p>' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</p></div></div>';
      }).join('') + '</div>';
    }
    if (cv) out += '<div class="nb-cv" data-reveal><a class="nb-btn nb-btn-b" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('document-text') + esc((r.resumeButton || {}).text || 'View Resume') + '</a></div>';
    return out + '</section>';
  }

  function portfolio(c, n) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var out = '<section id="portfolio" class="nb-wrap nb-section">' + head(n, C.pageLabel(c, 'portfolio'), pf.heading || 'Portfolio', pf.intro);
    if (cats.length > 1) {
      out += '<div class="nb-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + '</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>';
    }
    out += '<div class="nb-projects">' + projects.map(function (p, i) {
      var tags = C.tags(p.tags);
      return '<article class="nb-card nb-project' + (p.featured ? ' nb-featured' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-reveal>' + C.link(p.url,
        '<div class="nb-proj-img"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"><span class="nb-proj-cat nb-fill-' + (i % 4) + '">' + esc(p.category) + '</span></div>' +
        '<div class="nb-proj-body"><div class="nb-proj-title"><h3>' + esc(p.title) + '</h3><span class="nb-arrow">' + C.icon('arrow-up') + '</span></div>' +
        (p.year ? '<p class="nb-year">' + esc(p.year) + '</p>' : '') +
        (p.description ? '<p class="nb-desc">' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<div class="nb-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (p.note ? '<p class="nb-note">🔑 ' + esc(p.note) + '</p>' : '') +
        (p.featured && p.url ? '<span class="nb-visit">Visit live site ' + C.icon('arrow-forward') + '</span>' : '') + '</div>') + '</article>';
    }).join('') + '</div>';
    return out + '</section>';
  }

  function blog(c, n) {
    var b = c.blog;
    return '<section id="blog" class="nb-wrap nb-section">' + head(n, C.pageLabel(c, 'blog'), b.heading || 'Blog') + '<div class="nb-blog">' +
      list(b.posts).map(function (p, i) {
        return '<article class="nb-card nb-post" data-reveal>' + C.link(p.url, '<div class="nb-post-img"><img src="' + esc(asset(p.image)) + '" alt="" loading="lazy"></div><div class="nb-post-body"><div class="nb-post-meta"><span class="nb-pill nb-fill-' + (i % 4) + '">' + esc(p.category) + '</span><span>' + C.formatDate(p.date) + '</span></div><h3>' + esc(p.title) + '</h3><p>' + fmt(p.excerpt) + '</p></div>') + '</article>';
      }).join('') + '</div></section>';
  }

  function contact(c, n) {
    var ct = c.contact, p = c.profile, email = C.email(c);
    var out = '<section id="contact" class="nb-wrap nb-section">' + head(n, C.pageLabel(c, 'contact'), ct.heading || 'Contact');
    out += '<div class="nb-card nb-cta-block nb-fill-1" data-reveal><h2>' + esc(ct.intro || 'Let’s work together!') + '</h2>' +
      (email ? '<a class="nb-btn nb-btn-ink" href="' + esc(email.link) + '">' + C.icon('mail') + esc(email.value) + '</a>' : '') + '</div>';
    out += '<div class="nb-contact"><ul class="nb-info">' + list(p.contacts).map(function (x, i) {
      return '<li class="nb-card" data-reveal>' + C.link(x.link, '<span class="nb-info-icon nb-fill-' + (i % 4) + '">' + C.icon(x.icon) + '</span><span><small>' + esc(x.label) + '</small>' + esc(x.value) + '</span>') + '</li>';
    }).join('') + '</ul>';
    if (on(ct.form)) out += '<div class="nb-card nb-form-card" data-reveal><h3>' + esc(ct.form.heading) + '</h3>' + C.form(ct.form, { form: 'nb-form', row: 'nb-form-row', input: 'nb-input', button: 'nb-btn nb-btn-a' }) + '</div>';
    out += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += '<div class="nb-card nb-map" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return out + '</section>';
  }

  var T = {
    id: 'brutal',
    label: 'Neo-Brutal',
    description: 'Bold and playful: thick outlines, hard shadows, colour blocks, stickers and a spinning badge.',
    mode: 'light',
    font: 'archivo',
    css: ['assets/css/brutal.css'],
    scripts: [],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      return '<header class="nb-header" data-header><div class="nb-wrap nb-header-in">' +
        '<a href="#home" class="nb-logo"><span>' + esc(C.initials(p.name)) + '</span><b>' + esc((p.name || '').split(' ')[0]) + '</b></a>' +
        '<nav class="nb-nav" data-nav data-spy>' + pages.map(function (k) { return '<a href="#' + k + '">' + esc(C.pageLabel(c, k)) + '</a>'; }).join('') + '</nav>' +
        '<div class="nb-actions">' + C.themeToggle(c, 'nb-icon-btn') +
        (pages.indexOf('contact') > -1 ? '<a class="nb-btn nb-btn-a nb-btn-sm nb-hire" href="#contact">' + esc(c.contact.navButton || 'Hire me') + '</a>' : '') +
        '<button class="nb-icon-btn nb-burger" data-nav-toggle aria-label="Menu" aria-expanded="false">' + C.icon('menu') + '</button></div>' +
        '</div></header>' +
        '<main>' + hero(c, pages) + band(c) + pages.map(function (k, i) { return fn[k](c, i + 1); }).join('') + '</main>' +
        '<footer class="nb-footer"><div class="nb-wrap nb-footer-in"><p class="nb-footer-big">' + esc(p.name) + '</p>' +
        '<div class="nb-footer-row"><span>© <span data-year>' + C.year() + '</span>' + (c.features.footerText ? ' · ' + esc(c.features.footerText) : '') + '</span><a href="#home">Back to top ↑</a></div></div></footer>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
