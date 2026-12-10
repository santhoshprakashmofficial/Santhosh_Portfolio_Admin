/* Bento — trendy tile grid: everything at a glance, with rings, marquees and a live clock. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function tile(cls, inner, extra) {
    return '<div class="bt-tile ' + cls + '" data-reveal data-spotlight' + (extra || '') + '>' + inner + '</div>';
  }
  function label(icon, text) { return '<p class="bt-label">' + C.icon(icon) + esc(text) + '</p>'; }
  function head(eyebrow, title, intro) {
    return '<div class="bt-head" data-reveal><span class="bt-eyebrow">' + esc(eyebrow) + '</span><h2>' + esc(title) + '</h2>' + (intro ? '<p>' + fmt(intro) + '</p>' : '') + '</div>';
  }

  function hero(c, pages) {
    var p = c.profile, a = c.about, r = c.resume, av = p.availability || {}, cv = C.resumeFile(c), out = '';
    var loc = list(p.contacts).filter(function (x) { return /location/i.test(x.label) || /location/.test(x.icon); })[0];

    out += tile('bt-c-8 bt-r-2 bt-intro',
      (on(av) && av.text ? '<span class="bt-badge"><span class="pf-pulse"></span>' + esc(av.text) + '</span>' : '') +
      '<h1 class="bt-name">' + esc(p.name) + '</h1>' +
      '<p class="bt-role">' + C.typed(p) + '</p>' +
      (p.tagline ? '<p class="bt-tagline">' + fmt(p.tagline) + '</p>' : '') +
      '<div class="bt-cta">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="bt-btn bt-btn-primary" href="#portfolio">' + esc(p.primaryButton || 'View my work') + C.icon('arrow-forward') + '</a>' : '') +
      (cv ? '<a class="bt-btn" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('download-outline') + esc(p.secondaryButton || 'Download CV') + '</a>' : '') +
      '</div>');

    out += tile('bt-c-4 bt-r-2 bt-photo',
      '<img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"><div class="bt-photo-cap"><strong>' + esc(p.title) + '</strong></div>');

    if (C.has(a.stats)) {
      out += list(a.stats.items).slice(0, 4).map(function (s) {
        return tile('bt-c-3 bt-stat', '<strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span><em>' + esc(s.suffix) + '</em></strong><span>' + esc(s.label) + '</span>');
      }).join('');
    }

    if (C.has(r.tools)) {
      var t = list(r.tools.items), half = Math.ceil(t.length / 2);
      var row = function (arr) { var h = arr.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(''); return '<div class="bt-mq"><div class="bt-mq-track">' + h + h + h + '</div></div>'; };
      out += tile('bt-c-7 bt-tools', label('layers-outline', r.tools.heading) + row(t.slice(0, half)) + '<div class="bt-rev">' + row(t.slice(half).length ? t.slice(half) : t) + '</div>');
    }

    out += tile('bt-c-5 bt-where',
      label('location-outline', loc ? loc.label : 'Location') +
      '<p class="bt-where-city">' + esc(loc ? loc.value : '') + '</p>' +
      '<p class="bt-clock">' + C.icon('time-outline') + '<span data-clock data-tz="' + esc(p.timezone || 'Asia/Kolkata') + '">--:--</span><small>local time</small></p>' +
      '<div class="bt-globe" aria-hidden="true"></div>');

    var email = C.email(c);
    out += tile('bt-c-4 bt-socials', label('share-social-outline', 'Find me on') + '<div class="bt-social-grid">' + list(p.socials).map(function (s) {
      return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label || s.icon) + '">' + C.icon(s.icon) + '<span>' + esc(s.label) + '</span></a>';
    }).join('') + '</div>' +
      (email ? '<a class="bt-hello" href="' + esc(email.link) + '"><span><small>Say hello</small>' + esc(email.value) + '</span>' + C.icon('arrow-forward') + '</a>' : ''));

    var paras = list(a.paragraphs);
    if (paras.length) out += tile('bt-c-8 bt-about', label('person-outline', a.heading || 'About me') + '<p class="bt-about-lead">' + fmt(paras[0]) + '</p>' + paras.slice(1).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join(''));

    return '<section id="home" class="bt-wrap bt-hero"><div class="bt-grid">' + out + '</div></section>';
  }

  function about(c) {
    var a = c.about, out = '';
    var more = [];
    if (C.has(a.services)) {
      out += head(C.pageLabel(c, 'about'), a.services.heading) + '<div class="bt-grid">' + list(a.services.items).map(function (s, i) {
        return tile('bt-c-6 bt-service', '<div class="bt-svc-top"><span class="bt-svc-icon">' + C.serviceIcon(s.icon, s.title, c.theme.tintIcons) + '</span><span class="bt-svc-n">0' + (i + 1) + '</span></div>' +
          '<h3>' + esc(s.title) + '</h3><div class="bt-clamp">' + fmt(s.text) + '</div><button class="bt-more" data-expand data-more="Read more" data-less="Show less">Read more</button>');
      }).join('') + '</div>';
    }
    var row = '';
    if (more.length) row += tile('bt-c-6 bt-text', more.map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join(''));
    if (C.has(a.highlights)) {
      row += tile((more.length ? 'bt-c-6' : 'bt-c-12') + ' bt-highlights', label('trophy-outline', a.highlights.heading) + '<ul>' +
        list(a.highlights.items).map(function (x) { return '<li>' + C.icon('checkmark') + '<span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>');
    }
    if (row) out += '<div class="bt-grid bt-gap-top">' + row + '</div>';
    if (C.has(a.testimonials)) {
      out += '<div class="bt-grid bt-gap-top">' + list(a.testimonials.items).map(function (t) {
        return tile('bt-c-6 bt-quote', C.icon('chatbubble-ellipses-outline', 'bt-quote-icon') + '<blockquote>' + fmt(t.text) + '</blockquote><div class="bt-quote-by"><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy"><span>' + esc(t.name) + '</span></div>');
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      out += '<div class="bt-grid bt-gap-top">' + tile('bt-c-12 bt-clients', label('people-outline', a.clients.heading) + '<div class="bt-logos">' +
        list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>') + '</div>';
    }
    return out ? '<section id="about" class="bt-wrap bt-section">' + out + '</section>' : '<span id="about"></span>';
  }

  function tl(sec, icon, isEdu, cls) {
    if (!C.has(sec)) return '';
    return tile(cls + ' bt-tl', label(icon, sec.heading) + '<ol>' + list(sec.items).map(function (x) {
      var meta = isEdu ? (x.score ? '<span class="bt-chip">' + esc(x.score) + '</span>' : '') : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'bt-org') : '');
      return '<li><div class="bt-tl-top"><h4>' + esc(x.title) + '</h4><span class="bt-period">' + esc(x.period) + '</span></div>' + meta + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</li>';
    }).join('') + '</ol>');
  }

  function resume(c) {
    var r = c.resume, cv = C.resumeFile(c), out = '';
    var hasExp = C.has(r.experience), hasEdu = C.has(r.education);
    out += tl(r.experience, 'briefcase-outline', false, hasEdu ? 'bt-c-6' : 'bt-c-12');
    out += tl(r.education, 'school-outline', true, hasExp ? 'bt-c-6' : 'bt-c-12');
    if (C.has(r.skills)) {
      out += tile('bt-c-12 bt-skills', label('sparkles-outline', r.skills.heading) + '<div class="bt-rings">' + list(r.skills.items).map(function (s) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<div class="bt-ring-item"><div class="bt-ring" style="--p:' + v + '"><span>' + v + '<small>%</small></span></div><p>' + esc(s.name) + '</p></div>';
      }).join('') + '</div>');
    }
    if (C.has(r.certifications)) {
      out += list(r.certifications.items).map(function (x) {
        return tile('bt-c-4 bt-cert', label('ribbon-outline', r.certifications.heading) + '<h4>' + C.link(x.url, esc(x.title)) + '</h4><p>' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</p>');
      }).join('');
    }
    if (cv) out += tile('bt-c-12 bt-cv', '<div><h3>' + esc((r.resumeButton || {}).text || 'View Resume') + '</h3><p>The full resume as a PDF.</p></div><a class="bt-btn bt-btn-primary" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('document-text-outline') + 'Open PDF</a>');
    return '<section id="resume" class="bt-wrap bt-section">' + head(C.pageLabel(c, 'resume'), r.heading || 'Resume') + '<div class="bt-grid">' + out + '</div></section>';
  }

  function portfolio(c) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var out = '<section id="portfolio" class="bt-wrap bt-section">' + head(C.pageLabel(c, 'portfolio'), pf.heading || 'Portfolio', pf.intro);
    if (cats.length > 1) {
      out += '<div class="bt-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + '</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>';
    }
    out += '<div class="bt-projects">' + projects.map(function (p) {
      var tags = C.tags(p.tags);
      var inner = '<img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy">' +
        '<div class="bt-proj-info"><span class="bt-proj-cat">' + esc(p.category) + (p.year ? ' · ' + esc(p.year) : '') + '</span><h3>' + esc(p.title) + '</h3>' +
        (p.description ? '<p>' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<div class="bt-proj-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (p.note ? '<p class="bt-proj-note">' + C.icon('key-outline') + esc(p.note) + '</p>' : '') + '</div>' +
        '<span class="bt-proj-go">' + C.icon('arrow-up-outline') + '</span>';
      return '<article class="bt-project' + (p.featured ? ' bt-proj-big' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-reveal>' + C.link(p.url, inner) + '</article>';
    }).join('') + '</div></section>';
    return out;
  }

  function blog(c) {
    var b = c.blog;
    return '<section id="blog" class="bt-wrap bt-section">' + head(C.pageLabel(c, 'blog'), b.heading || 'Blog') + '<div class="bt-grid">' +
      list(b.posts).map(function (p) {
        return tile('bt-c-4 bt-post', C.link(p.url, '<div class="bt-post-img"><img src="' + esc(asset(p.image)) + '" alt="" loading="lazy"></div><span class="bt-proj-cat">' + esc(p.category) + ' · ' + C.formatDate(p.date) + '</span><h3>' + esc(p.title) + '</h3><p>' + fmt(p.excerpt) + '</p>'));
      }).join('') + '</div></section>';
  }

  function contact(c) {
    var ct = c.contact, p = c.profile, email = C.email(c), out = '';
    out += tile('bt-c-12 bt-cta-tile',
      '<div><span class="bt-eyebrow">' + esc(C.pageLabel(c, 'contact')) + '</span><h2>' + esc(ct.intro || 'Have a project in mind? Let’s talk.') + '</h2></div>' +
      (email ? '<a class="bt-btn bt-btn-primary bt-btn-lg" href="' + esc(email.link) + '">' + C.icon('mail-outline') + esc(email.value) + '</a>' : ''));
    out += tile('bt-c-5 bt-info', label('call-outline', ct.heading || 'Contact') + '<ul>' + list(p.contacts).map(function (x) {
      return '<li>' + C.link(x.link, '<span class="bt-info-icon">' + C.icon(x.icon) + '</span><span><small>' + esc(x.label) + '</small>' + esc(x.value) + '</span>') + '</li>';
    }).join('') + '</ul>');
    if (on(ct.form)) out += tile('bt-c-7 bt-form-tile', label('chatbubbles-outline', ct.form.heading) + C.form(ct.form, { form: 'bt-form', row: 'bt-form-row', input: 'bt-input', button: 'bt-btn bt-btn-primary' }));
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += tile('bt-c-12 bt-map', '<iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe>');
    return '<section id="contact" class="bt-wrap bt-section"><div class="bt-grid">' + out + '</div></section>';
  }

  var T = {
    id: 'bento',
    label: 'Bento',
    description: 'Trendy tile grid with skill rings, live clock and a project mosaic.',
    mode: 'dark',
    font: 'grotesk',
    css: ['assets/css/bento.css'],
    scripts: [],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      return '<header class="bt-header" data-header><div class="bt-bar">' +
        '<a href="#home" class="bt-logo"><span>' + esc(C.initials(p.name)) + '</span>' + esc((p.name || '').split(' ')[0]) + '</a>' +
        '<nav class="bt-nav" data-nav data-spy>' + pages.map(function (k) { return '<a href="#' + k + '">' + esc(C.pageLabel(c, k)) + '</a>'; }).join('') + '</nav>' +
        '<div class="bt-actions">' + C.themeToggle(c, 'bt-icon-btn') +
        (pages.indexOf('contact') > -1 ? '<a class="bt-btn bt-btn-primary bt-btn-sm bt-talk" href="#contact">' + esc(c.contact.navButton || 'Hire me') + '</a>' : '') +
        '<button class="bt-icon-btn bt-burger" data-nav-toggle aria-label="Menu" aria-expanded="false">' + C.icon('menu-outline') + '</button></div>' +
        '</div></header>' +
        '<main>' + hero(c, pages) + pages.map(function (k) { return fn[k](c); }).join('') + '</main>' +
        '<footer class="bt-wrap bt-footer"><span>© <span data-year>' + C.year() + '</span> ' + esc(p.name) + '</span><span>' + esc(c.features.footerText || '') + '</span></footer>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
