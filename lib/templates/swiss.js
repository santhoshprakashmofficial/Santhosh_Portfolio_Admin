/* Swiss — International Typographic Style: strict grid, huge sans type, colour blocks, duotone images. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function n2(n) { return String(n).padStart(2, '0'); }
  function head(n, label, title) {
    return '<header class="sw-head" data-reveal><span class="sw-idx">' + n2(n) + '</span><span class="sw-label">' + esc(label) + '</span><h2>' + esc(title) + '</h2></header>';
  }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    var loc = list(p.contacts).filter(function (x) { return /location/i.test(x.label) || /location/.test(x.icon); })[0];
    var words = String(p.name || '').split(/\s+/).filter(Boolean);
    return '<section id="home" class="sw-hero">' +
      '<div class="sw-hero-main sw-pad">' +
      '<p class="sw-kicker" data-reveal>' + esc(p.title) + '</p>' +
      '<h1 class="sw-name" data-reveal style="--d:.05s">' + words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join(' ') + '</h1>' +
      (p.tagline ? '<p class="sw-tagline" data-reveal style="--d:.1s">' + fmt(p.tagline) + '</p>' : '') +
      '<div class="sw-cta" data-reveal style="--d:.15s">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="sw-btn sw-btn-solid" href="#portfolio">' + esc(p.primaryButton || 'View my work') + C.icon('arrow-down') + '</a>' : '') +
      (cv ? '<a class="sw-btn" href="' + esc(cv) + '" target="_blank" rel="noopener">' + esc(p.secondaryButton || 'Download CV') + C.icon('arrow-forward') + '</a>' : '') +
      '</div></div>' +
      '<div class="sw-hero-side">' +
      '<figure class="sw-photo"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"></figure>' +
      '<div class="sw-role"><span>Now</span><strong>' + C.typed(p) + '</strong></div>' +
      '</div>' +
      '<dl class="sw-facts sw-pad">' +
      '<div><dt>Role</dt><dd>' + esc(p.title) + '</dd></div>' +
      (loc ? '<div><dt>Based in</dt><dd>' + esc(loc.value) + '</dd></div>' : '') +
      (on(av) && av.text ? '<div><dt>Status</dt><dd><span class="pf-pulse"></span> ' + esc(av.text) + '</dd></div>' : '') +
      '<div><dt>Elsewhere</dt><dd class="sw-soc">' + list(p.socials).map(function (s) { return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener">' + esc(s.label || s.icon) + '</a>'; }).join(' / ') + '</dd></div>' +
      '</dl></section>';
  }

  function about(c, n) {
    var a = c.about, out = '<section id="about" class="sw-section sw-pad">' + head(n, C.pageLabel(c, 'about'), a.heading || 'About me');
    var paras = list(a.paragraphs);
    out += '<div class="sw-grid"><div class="sw-span-4 sw-lead" data-reveal>' + (paras[0] ? fmt(paras[0]) : '') + '</div>' +
      '<div class="sw-span-8 sw-cols" data-reveal>' + paras.slice(1).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div></div>';
    if (C.has(a.stats)) {
      out += '<div class="sw-stats">' + list(a.stats.items).map(function (s, i) {
        return '<div class="sw-stat' + (i === 0 ? ' sw-stat-hi' : '') + '" data-reveal style="--d:' + (i * 0.06) + 's"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</div>';
    }
    if (C.has(a.services)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(a.services.heading) + '</h3><div class="sw-services">' + list(a.services.items).map(function (s, i) {
        return '<article class="sw-service" data-reveal style="--d:' + (i * 0.06) + 's"><span class="sw-svc-n">' + n2(i + 1) + '</span>' + C.serviceIcon(s.icon, s.title, true, 'sw-svc-icon') +
          '<h4>' + esc(s.title) + '</h4><div class="sw-clamp">' + fmt(s.text) + '</div><button class="sw-more" data-expand data-more="More +" data-less="Less −">More +</button></article>';
      }).join('') + '</div>';
    }
    if (C.has(a.highlights)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(a.highlights.heading) + '</h3><ol class="sw-list">' +
        list(a.highlights.items).map(function (x, i) { return '<li data-reveal><span>' + n2(i + 1) + '</span><p>' + fmt(x) + '</p></li>'; }).join('') + '</ol>';
    }
    if (C.has(a.testimonials)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(a.testimonials.heading) + '</h3><div class="sw-quotes">' + list(a.testimonials.items).map(function (t) {
        return '<figure data-reveal><blockquote>' + fmt(t.text) + '</blockquote><figcaption>— ' + esc(t.name) + '</figcaption></figure>';
      }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(a.clients.heading) + '</h3><div class="sw-clients" data-reveal>' +
        list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>';
    }
    return out + '</section>';
  }

  function table(sec, isEdu) {
    if (!C.has(sec)) return '';
    return '<h3 class="sw-h3" data-reveal>' + esc(sec.heading) + '</h3><div class="sw-table">' + list(sec.items).map(function (x) {
      var right = isEdu ? esc(x.score || '') : (x.organization ? C.link(x.organizationUrl, esc(String(x.organization).replace(/^@\s*/, ''))) : '');
      return '<div class="sw-row" data-reveal><span class="sw-c1">' + esc(x.period) + '</span><div class="sw-c2"><h4>' + esc(x.title) + '</h4>' + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</div><span class="sw-c3">' + right + '</span></div>';
    }).join('') + '</div>';
  }

  function resume(c, n) {
    var r = c.resume, cv = C.resumeFile(c), out = '<section id="resume" class="sw-section sw-pad">' + head(n, C.pageLabel(c, 'resume'), r.heading || 'Resume');
    out += table(r.experience, false) + table(r.education, true);
    if (C.has(r.skills)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(r.skills.heading) + '</h3><ul class="sw-skills">' + list(r.skills.items).map(function (s) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<li data-reveal><span class="sw-skill-v">' + v + '</span><div><span>' + esc(s.name) + '</span><i><i data-skill="' + v + '" style="width:' + v + '%"></i></i></div></li>';
      }).join('') + '</ul>';
    }
    if (C.has(r.tools)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(r.tools.heading) + '</h3><p class="sw-tools" data-reveal>' + list(r.tools.items).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join(' <i>/</i> ') + '</p>';
    }
    if (C.has(r.certifications)) {
      out += '<h3 class="sw-h3" data-reveal>' + esc(r.certifications.heading) + '</h3><div class="sw-table">' + list(r.certifications.items).map(function (x) {
        return '<div class="sw-row" data-reveal><span class="sw-c1">' + esc(x.year) + '</span><div class="sw-c2"><h4>' + C.link(x.url, esc(x.title)) + '</h4></div><span class="sw-c3">' + esc(x.issuer) + '</span></div>';
      }).join('') + '</div>';
    }
    if (cv) out += '<a class="sw-btn sw-btn-solid sw-cv" data-reveal href="' + esc(cv) + '" target="_blank" rel="noopener">' + esc((r.resumeButton || {}).text || 'View Resume') + C.icon('arrow-forward') + '</a>';
    return out + '</section>';
  }

  function portfolio(c, n) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var out = '<section id="portfolio" class="sw-section sw-pad">' + head(n, C.pageLabel(c, 'portfolio'), pf.heading || 'Portfolio');
    if (pf.intro) out += '<p class="sw-intro" data-reveal>' + fmt(pf.intro) + '</p>';
    if (cats.length > 1) {
      out += '<div class="sw-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + ' <sup>' + projects.length + '</sup></button>' +
        cats.map(function (x) {
          var count = projects.filter(function (p) { return String(p.category || '').trim().toLowerCase() === x.toLowerCase(); }).length;
          return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + ' <sup>' + count + '</sup></button>';
        }).join('') + '</div>';
    }
    out += '<div class="sw-projects">' + projects.map(function (p, i) {
      var tags = C.tags(p.tags);
      return '<article class="sw-project' + (p.featured ? ' sw-featured' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-reveal>' + C.link(p.url,
        '<div class="sw-proj-img"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"></div>' +
        '<div class="sw-proj-cap"><span class="sw-proj-n">P/' + n2(i + 1) + '</span><h3>' + esc(p.title) + '</h3><span class="sw-proj-cat">' + esc(p.category) + (p.year ? ', ' + esc(p.year) : '') + '</span></div>' +
        (p.description ? '<p class="sw-desc">' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<p class="sw-tags">' + tags.map(esc).join(' · ') + '</p>' : '') +
        (p.note ? '<p class="sw-note">' + esc(p.note) + '</p>' : '')) + '</article>';
    }).join('') + '</div>';
    return out + '</section>';
  }

  function blog(c, n) {
    var b = c.blog;
    return '<section id="blog" class="sw-section sw-pad">' + head(n, C.pageLabel(c, 'blog'), b.heading || 'Blog') + '<div class="sw-table sw-blog">' +
      list(b.posts).map(function (p) {
        return '<div class="sw-row" data-reveal>' + C.link(p.url, '<span class="sw-c1">' + C.formatDate(p.date) + '</span><div class="sw-c2"><h4>' + esc(p.title) + '</h4><p>' + fmt(p.excerpt) + '</p></div><span class="sw-c3">' + esc(p.category) + '</span>', 'sw-row-link') + '</div>';
      }).join('') + '</div></section>';
  }

  function contact(c, n) {
    var ct = c.contact, p = c.profile, email = C.email(c);
    var out = '<section id="contact" class="sw-section sw-contact">' +
      '<div class="sw-pad">' + head(n, C.pageLabel(c, 'contact'), ct.heading || 'Contact') +
      '<p class="sw-big" data-reveal>' + esc(ct.intro || 'Let’s work together.') + '</p>' +
      (email ? '<a class="sw-email" data-reveal href="' + esc(email.link) + '">' + esc(email.value) + C.icon('arrow-forward') + '</a>' : '') +
      '<div class="sw-grid sw-contact-grid">' +
      '<dl class="sw-span-4 sw-details" data-reveal>' + list(p.contacts).map(function (x) { return '<div><dt>' + esc(x.label) + '</dt><dd>' + C.link(x.link, esc(x.value)) + '</dd></div>'; }).join('') + '</dl>' +
      (on(ct.form) ? '<div class="sw-span-8" data-reveal><h3 class="sw-form-title">' + esc(ct.form.heading) + '</h3>' + C.form(ct.form, { form: 'sw-form', row: 'sw-form-row', input: 'sw-input', button: 'sw-btn sw-btn-ink' }) + '</div>' : '') +
      '</div></div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += '<div class="sw-map" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return out + '</section>';
  }

  var T = {
    id: 'swiss',
    label: 'Swiss',
    description: 'International poster style: strict grid, giant type, bold colour blocks and duotone images.',
    mode: 'light',
    font: 'swiss',
    css: ['assets/css/swiss.css'],
    scripts: [],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      return '<header class="sw-header" data-header><div class="sw-header-in sw-pad">' +
        '<a href="#home" class="sw-brand"><span class="sw-mark"></span><span class="sw-brand-txt">' + esc(p.name) + '</span></a>' +
        '<nav class="sw-nav" data-nav data-spy>' + pages.map(function (k, i) { return '<a href="#' + k + '"><em>' + n2(i + 1) + '</em>' + esc(C.pageLabel(c, k)) + '</a>'; }).join('') + '</nav>' +
        '<div class="sw-actions">' + C.themeToggle(c, 'sw-icon-btn') +
        '<button class="sw-icon-btn sw-burger" data-nav-toggle aria-label="Menu" aria-expanded="false"><span></span><span></span></button></div>' +
        '</div></header>' +
        '<main>' + hero(c, pages) + pages.map(function (k, i) { return fn[k](c, i + 1); }).join('') + '</main>' +
        '<footer class="sw-footer"><div class="sw-pad sw-footer-in"><p class="sw-footer-name">' + esc(p.name) + '</p>' +
        '<div class="sw-footer-row"><span>© <span data-year>' + C.year() + '</span></span><span>' + esc(c.features.footerText || '') + '</span><a href="#home">Top ↑</a></div></div></footer>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
