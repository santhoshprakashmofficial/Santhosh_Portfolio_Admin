/* Editorial — elegant magazine layout: big serif type, numbered sections, hover image previews. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function section(id, n, label, title, inner, intro) {
    return '<section id="' + id + '" class="ed-section ed-wrap">' +
      '<div class="ed-label" data-reveal><span class="ed-num">' + String(n).padStart(2, '0') + '</span><span>' + esc(label) + '</span></div>' +
      '<div class="ed-body"><h2 class="ed-h2" data-reveal>' + esc(title) + '</h2>' + (intro ? '<p class="ed-intro" data-reveal>' + fmt(intro) + '</p>' : '') + inner + '</div></section>';
  }

  function arrow() { return '<span class="ed-arrow">' + C.icon('arrow-up-outline') + '</span>'; }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    var loc = list(p.contacts).filter(function (x) { return /location/i.test(x.label) || /location/.test(x.icon); })[0];
    var ticker = list((c.resume.tools || {}).items).concat(list(p.roles));
    var tick = ticker.map(function (t) { return '<span>' + esc(t) + '</span><i>✦</i>'; }).join('');
    return '<section id="home" class="ed-hero ed-wrap">' +
      '<div class="ed-hero-top" data-reveal>' +
      (on(av) && av.text ? '<span class="ed-avail"><span class="pf-pulse"></span>' + esc(av.text) + '</span>' : '<span></span>') +
      (loc ? '<span class="ed-loc">' + C.icon('location-outline') + esc(loc.value) + '</span>' : '') +
      '</div>' +
      '<h1 class="ed-name" data-reveal style="--d:.05s">' + esc(p.name) + '</h1>' +
      '<div class="ed-hero-grid">' +
      '<div class="ed-hero-copy" data-reveal style="--d:.15s">' +
      '<p class="ed-role">' + C.typed(p) + '</p>' +
      (p.tagline ? '<p class="ed-tagline">' + fmt(p.tagline) + '</p>' : '') +
      '<div class="ed-cta">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="ed-btn ed-btn-solid" href="#portfolio">' + esc(p.primaryButton || 'View my work') + arrow() + '</a>' : '') +
      (cv ? '<a class="ed-btn" href="' + esc(cv) + '" target="_blank" rel="noopener">' + esc(p.secondaryButton || 'Download CV') + arrow() + '</a>' : '') +
      '</div></div>' +
      '<figure class="ed-portrait" data-reveal style="--d:.25s"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"><figcaption>' + esc(p.title) + '</figcaption></figure>' +
      '</div>' +
      (ticker.length ? '<div class="ed-ticker" aria-hidden="true"><div class="ed-ticker-track">' + tick + tick + '</div></div>' : '') +
      '</section>';
  }

  function about(c, n) {
    var a = c.about, inner = '';
    var paras = list(a.paragraphs);
    if (paras.length) inner += '<p class="ed-lead" data-reveal>' + fmt(paras[0]) + '</p>';
    if (paras.length > 1) inner += '<div class="ed-cols" data-reveal>' + paras.slice(1).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
    if (C.has(a.stats)) {
      inner += '<div class="ed-stats">' + list(a.stats.items).map(function (s, i) {
        return '<div data-reveal style="--d:' + (i * 0.06) + 's"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span><em>' + esc(s.suffix) + '</em></strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</div>';
    }
    if (C.has(a.services)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(a.services.heading) + '</h3><ol class="ed-services">' + list(a.services.items).map(function (s, i) {
        return '<li class="ed-service" data-reveal><span class="ed-svc-n">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div class="ed-svc-head">' + C.serviceIcon(s.icon, s.title, c.theme.tintIcons, 'ed-svc-icon') + '<h4>' + esc(s.title) + '</h4></div>' +
          '<div class="ed-svc-text"><div class="ed-clamp">' + fmt(s.text) + '</div><button class="ed-more" data-expand data-more="Read more +" data-less="Show less −">Read more +</button></div></li>';
      }).join('') + '</ol>';
    }
    if (C.has(a.highlights)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(a.highlights.heading) + '</h3><ul class="ed-highlights">' +
        list(a.highlights.items).map(function (x) { return '<li data-reveal><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>';
    }
    if (C.has(a.testimonials)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(a.testimonials.heading) + '</h3><div class="ed-quotes">' + list(a.testimonials.items).map(function (t) {
        return '<figure data-reveal><blockquote>“' + fmt(t.text) + '”</blockquote><figcaption><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy">' + esc(t.name) + '</figcaption></figure>';
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(a.clients.heading) + '</h3><div class="ed-clients" data-reveal>' +
        list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>';
    }
    return section('about', n, C.pageLabel(c, 'about'), a.heading || 'About me', inner);
  }

  function rows(sec, isEdu) {
    if (!C.has(sec)) return '';
    return '<h3 class="ed-h3" data-reveal>' + esc(sec.heading) + '</h3><ol class="ed-rows">' + list(sec.items).map(function (x) {
      var right = isEdu ? (x.score ? '<span class="ed-score">' + esc(x.score) + '</span>' : '') : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'ed-org') : '');
      return '<li data-reveal><span class="ed-period">' + esc(x.period) + '</span><div><h4>' + esc(x.title) + '</h4>' + right + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }

  function resume(c, n) {
    var r = c.resume, inner = rows(r.experience, false) + rows(r.education, true), cv = C.resumeFile(c);
    if (C.has(r.skills)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(r.skills.heading) + '</h3><ul class="ed-skills">' + list(r.skills.items).map(function (s) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<li data-reveal><div><span>' + esc(s.name) + '</span><b>' + v + '</b></div><i><i data-skill="' + v + '" style="width:' + v + '%"></i></i></li>';
      }).join('') + '</ul>';
    }
    if (C.has(r.tools)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(r.tools.heading) + '</h3><ul class="ed-tools" data-reveal>' +
        list(r.tools.items).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    }
    if (C.has(r.certifications)) {
      inner += '<h3 class="ed-h3" data-reveal>' + esc(r.certifications.heading) + '</h3><ol class="ed-rows">' + list(r.certifications.items).map(function (x) {
        return '<li data-reveal><span class="ed-period">' + esc(x.year) + '</span><div><h4>' + C.link(x.url, esc(x.title)) + '</h4><span class="ed-org">' + esc(x.issuer) + '</span></div></li>';
      }).join('') + '</ol>';
    }
    if (cv) inner += '<a class="ed-btn ed-btn-solid ed-cv" data-reveal href="' + esc(cv) + '" target="_blank" rel="noopener">' + esc((r.resumeButton || {}).text || 'View Resume') + arrow() + '</a>';
    return section('resume', n, C.pageLabel(c, 'resume'), r.heading || 'Resume', inner);
  }

  function portfolio(c, n) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var featured = projects.filter(function (p) { return p.featured; });
    var rest = projects.filter(function (p) { return !p.featured; });
    var inner = '';
    if (cats.length > 1) {
      inner += '<div class="ed-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + '<sup>' + projects.length + '</sup></button>' +
        cats.map(function (x) {
          var count = projects.filter(function (p) { return String(p.category || '').trim().toLowerCase() === x.toLowerCase(); }).length;
          return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + '<sup>' + count + '</sup></button>';
        }).join('') + '</div>';
    }
    function cat(p) { return esc(String(p.category || '').trim().toLowerCase()); }
    if (featured.length) {
      inner += '<div class="ed-featured">' + featured.map(function (p) {
        return '<article class="ed-feat" data-pf-item data-cat="' + cat(p) + '" data-reveal>' + C.link(p.url,
          '<div class="ed-feat-img"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"></div>' +
          '<div class="ed-feat-cap"><div><h3>' + esc(p.title) + '</h3><span>' + esc(p.category) + (p.year ? ' — ' + esc(p.year) : '') + '</span></div>' + arrow() + '</div>' +
          (p.description ? '<p class="ed-desc">' + fmt(p.description) + '</p>' : '') +
          (p.note ? '<p class="ed-note">' + esc(p.note) + '</p>' : '')) + '</article>';
      }).join('') + '</div>';
    }
    if (rest.length) {
      inner += '<ol class="ed-work">' + rest.map(function (p, i) {
        var tags = C.tags(p.tags);
        return '<li class="ed-work-row" data-pf-item data-cat="' + cat(p) + '" data-follow-src="' + esc(asset(p.image)) + '" data-reveal>' + C.link(p.url,
          '<span class="ed-work-n">' + String(i + 1 + featured.length).padStart(2, '0') + '</span>' +
          '<img class="ed-work-thumb" src="' + esc(asset(p.image)) + '" alt="" loading="lazy">' +
          '<span class="ed-work-title">' + esc(p.title) + (p.note ? '<small>' + esc(p.note) + '</small>' : '') + (p.description ? '<small>' + esc(C.plain(p.description)) + '</small>' : '') + '</span>' +
          '<span class="ed-work-cat">' + esc(p.category) + (tags.length ? '<small>' + tags.map(esc).join(' · ') + '</small>' : '') + '</span>' +
          '<span class="ed-work-year">' + esc(p.year) + '</span>' + arrow()) + '</li>';
      }).join('') + '</ol>';
    }
    inner += '<div class="ed-follow" data-follow-img aria-hidden="true"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""></div>';
    return section('portfolio', n, C.pageLabel(c, 'portfolio'), pf.heading || 'Portfolio', inner, pf.intro);
  }

  function blog(c, n) {
    var b = c.blog;
    var inner = '<ol class="ed-work ed-blog">' + list(b.posts).map(function (p) {
      return '<li class="ed-work-row" data-follow-src="' + esc(asset(p.image)) + '" data-reveal>' + C.link(p.url,
        '<span class="ed-work-n">' + C.formatDate(p.date) + '</span><img class="ed-work-thumb" src="' + esc(asset(p.image)) + '" alt="" loading="lazy">' +
        '<span class="ed-work-title">' + esc(p.title) + '<small>' + esc(C.plain(p.excerpt)) + '</small></span><span class="ed-work-cat">' + esc(p.category) + '</span><span class="ed-work-year"></span>' + arrow()) + '</li>';
    }).join('') + '</ol>';
    return section('blog', n, C.pageLabel(c, 'blog'), b.heading || 'Blog', inner);
  }

  function contact(c, n) {
    var ct = c.contact, p = c.profile, email = C.email(c);
    var inner = '<p class="ed-big" data-reveal>' + esc(ct.intro || 'Have a project in mind? Let’s make it real.') + '</p>';
    if (email) inner += '<a class="ed-email" data-reveal href="' + esc(email.link) + '">' + esc(email.value) + arrow() + '</a>';
    inner += '<div class="ed-contact">';
    inner += '<ul class="ed-details" data-reveal>' + list(p.contacts).map(function (x) {
      return '<li><span>' + esc(x.label) + '</span>' + C.link(x.link, esc(x.value)) + '</li>';
    }).join('') + '<li><span>Social</span><div class="ed-social-links">' + list(p.socials).map(function (s) {
      return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener">' + esc(s.label || s.icon) + ' ↗</a>';
    }).join('') + '</div></li></ul>';
    if (on(ct.form)) inner += '<div class="ed-form-wrap" data-reveal><h3>' + esc(ct.form.heading) + '</h3>' + C.form(ct.form, { form: 'ed-form', row: 'ed-form-row', input: 'ed-input', button: 'ed-btn ed-btn-solid' }) + '</div>';
    inner += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) inner += '<div class="ed-map" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return section('contact', n, C.pageLabel(c, 'contact'), ct.heading || 'Contact', inner);
  }

  var T = {
    id: 'editorial',
    label: 'Editorial',
    description: 'Elegant magazine style: big serif headlines, numbered sections, hover previews.',
    mode: 'light',
    font: 'serif',
    css: ['assets/css/editorial.css'],
    scripts: [],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      return '<header class="ed-header" data-header><div class="ed-wrap ed-header-in">' +
        '<a href="#home" class="ed-brand">' + esc(p.name) + '<i>.</i></a>' +
        '<nav class="ed-nav" data-nav data-spy>' + pages.map(function (k, i) { return '<a href="#' + k + '"><sup>0' + (i + 1) + '</sup>' + esc(C.pageLabel(c, k)) + '</a>'; }).join('') + '</nav>' +
        '<div class="ed-actions">' + C.themeToggle(c, 'ed-icon-btn') +
        '<button class="ed-icon-btn ed-burger" data-nav-toggle aria-label="Menu" aria-expanded="false"><span></span><span></span></button></div>' +
        '</div></header>' +
        '<main>' + hero(c, pages) + pages.map(function (k, i) { return fn[k](c, i + 1); }).join('') + '</main>' +
        '<footer class="ed-footer"><div class="ed-wrap"><p class="ed-footer-name" style="--chars:' + Math.max(8, String(p.name || '').length) + '">' + esc(p.name) + '</p>' +
        '<div class="ed-footer-row"><span>© <span data-year>' + C.year() + '</span>' + (c.features.footerText ? ' — ' + esc(c.features.footerText) : '') + '</span>' +
        '<a href="#home">Back to top ↑</a></div></div></footer>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
