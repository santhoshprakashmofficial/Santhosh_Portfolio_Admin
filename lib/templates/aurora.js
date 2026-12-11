/* Aurora — modern one-page layout with glass cards, gradient glow and motion. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function head(eyebrow, title, intro) { 
    return '<div class="au-head" data-reveal><span class="au-eyebrow">' + esc(eyebrow) + '</span>' +
      '<h2 class="au-h2">' + esc(title) + '</h2>' + (intro ? '<p class="au-intro">' + fmt(intro) + '</p>' : '') + '</div>';
  }

  function socials(p, cls) {
    return '<ul class="' + cls + '">' + list(p.socials).map(function (s) {
      return '<li><a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label || s.icon) + '">' + C.icon(s.icon) + '</a></li>';
    }).join('') + '</ul>';
  }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    var tools = list((c.resume.tools || {}).items);
    var stat = C.has(c.about.stats) ? c.about.stats.items[0] : null;
    return '<section id="home" class="au-hero au-wrap">' +
      '<div class="au-hero-text">' +
      (on(av) && av.text ? '<span class="au-badge" data-reveal><span class="pf-pulse"></span>' + esc(av.text) + '</span>' : '') +
      '<p class="au-hello" data-reveal style="--d:.05s">Hello, I\'m</p>' +
      '<h1 class="au-name" data-reveal style="--d:.1s">' + esc(p.name) + '</h1>' +
      '<p class="au-role" data-reveal style="--d:.15s"><span class="au-grad">' + C.typed(p) + '</span></p>' +
      (p.tagline ? '<p class="au-tagline" data-reveal style="--d:.2s">' + fmt(p.tagline) + '</p>' : '') +
      '<div class="au-cta" data-reveal style="--d:.25s">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="au-btn au-btn-primary" href="#portfolio">' + esc(p.primaryButton || 'View my work') + C.icon('arrow-forward') + '</a>' : '') +
      (cv ? '<a class="au-btn au-btn-ghost" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('download-outline') + esc(p.secondaryButton || 'Download CV') + '</a>' : '') +
      '</div>' +
      '<div data-reveal style="--d:.3s">' + socials(p, 'au-socials') + '</div>' +
      '</div>' +
      '<div class="au-hero-visual" data-reveal style="--d:.15s">' +
      '<div class="au-orbit"><span></span><span></span></div>' +
      '<div class="au-avatar"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"></div>' +
      (tools[0] ? '<div class="au-chip au-chip-1">' + C.icon('flash') + esc(tools[0]) + '</div>' : '') +
      (tools[2] ? '<div class="au-chip au-chip-2">' + C.icon('code-slash') + esc(tools[2]) + '</div>' : '') +
      (stat ? '<div class="au-chip au-chip-3"><strong>' + esc(stat.value) + esc(stat.suffix) + '</strong><span>' + esc(stat.label) + '</span></div>' : '') +
      '</div>' +
      '<a href="#' + (pages[0] || 'about') + '" class="au-scroll" aria-label="Scroll down"><span></span></a>' +
      '</section>';
  }

  function stats(c) {
    if (!C.has(c.about.stats)) return '';
    return '<section class="au-wrap au-stats">' + list(c.about.stats.items).map(function (s, i) {
      return '<div class="au-stat au-glass" data-reveal style="--d:' + (i * 0.08) + 's"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span><em>' + esc(s.suffix) + '</em></strong><span>' + esc(s.label) + '</span></div>';
    }).join('') + '</section>';
  }

  function about(c) {
    var a = c.about, out = '<section id="about" class="au-section au-wrap">';
    out += head(C.pageLabel(c, 'about'), a.heading || 'About me');
    out += '<div class="au-about">';
    out += '<div class="au-about-text" data-reveal>' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
    out += '<div class="au-about-side">';
    if (C.has(a.highlights)) {
      out += '<div class="au-glass au-card au-highlights" data-reveal style="--d:.1s" data-spotlight><h3>' + esc(a.highlights.heading) + '</h3><ul>' +
        list(a.highlights.items).map(function (x) { return '<li>' + C.icon('checkmark-circle') + '<span>' + fmt(x) + '</span></li>'; }).join('') + '</ul></div>';
    }
    out += '</div></div>';

    if (C.has(a.services)) {
      out += '<div class="au-sub" data-reveal><h3 class="au-h3">' + esc(a.services.heading) + '</h3></div><div class="au-services">' +
        list(a.services.items).map(function (s, i) {
          return '<article class="au-glass au-card au-service" data-reveal style="--d:' + (i * 0.08) + 's" data-spotlight>' +
            '<div class="au-service-icon">' + C.serviceIcon(s.icon, s.title, c.theme.tintIcons, 'au-svc') + '</div>' +
            '<h4>' + esc(s.title) + '</h4><div class="au-clamp">' + fmt(s.text) + '</div>' +
            '<button class="au-more" data-expand data-more="Read more" data-less="Show less">Read more</button></article>';
        }).join('') + '</div>';
    }

    if (C.has(a.testimonials)) {
      out += '<div class="au-sub" data-reveal><h3 class="au-h3">' + esc(a.testimonials.heading) + '</h3></div><div class="au-testimonials">' +
        list(a.testimonials.items).map(function (t) {
          return '<figure class="au-glass au-card au-quote" data-reveal>' + C.icon('chatbubble-ellipses', 'au-quote-mark') +
            '<blockquote>' + fmt(t.text) + '</blockquote><figcaption><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy"><span>' + esc(t.name) + '</span></figcaption></figure>';
        }).join('') + '</div>';
    }

    if (C.has(a.clients)) {
      var logos = list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">', 'au-logo-item'); }).join('');
      out += '<div class="au-sub" data-reveal><h3 class="au-h3">' + esc(a.clients.heading) + '</h3></div>' +
        '<div class="au-marquee" data-reveal><div class="au-marquee-track">' + logos + logos + '</div></div>';
    }
    return out + '</section>';
  }

  function timeline(sec, icon, isEdu) {
    if (!C.has(sec)) return '';
    return '<div class="au-glass au-card au-timeline" data-reveal data-spotlight><h3>' + C.icon(icon) + esc(sec.heading) + '</h3><ol>' +
      list(sec.items).map(function (x) {
        var meta = isEdu ? (x.score ? '<span class="au-pill">' + esc(x.score) + '</span>' : '')
          : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'au-org') : '');
        return '<li><span class="au-period">' + esc(x.period) + '</span><h4>' + esc(x.title) + '</h4>' + meta + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</li>';
      }).join('') + '</ol></div>';
  }

  function resume(c) {
    var r = c.resume, cv = C.resumeFile(c);
    var out = '<section id="resume" class="au-section au-wrap">' + head(C.pageLabel(c, 'resume'), r.heading || 'Resume');
    out += '<div class="au-resume">' + timeline(r.experience, 'briefcase-outline', false) + timeline(r.education, 'school-outline', true) + '</div>';
    var skills = C.has(r.skills), tools = C.has(r.tools);
    if (skills || tools) {
      out += '<div class="au-glass au-card au-skills" data-reveal data-spotlight>';
      if (skills) {
        out += '<div><h3>' + C.icon('sparkles-outline') + esc(r.skills.heading) + '</h3><ul class="au-bars">' + list(r.skills.items).map(function (s) {
          var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
          return '<li><div class="au-bar-top"><span>' + esc(s.name) + '</span><b>' + v + '%</b></div><div class="au-bar"><i data-skill="' + v + '" style="width:' + v + '%"></i></div></li>';
        }).join('') + '</ul></div>';
      }
      if (tools) {
        out += '<div><h3>' + C.icon('layers-outline') + esc(r.tools.heading) + '</h3><ul class="au-chips">' +
          list(r.tools.items).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
          (cv ? '<a class="au-btn au-btn-primary au-cv" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('document-text-outline') + esc((r.resumeButton || {}).text || 'View Resume') + '</a>' : '') +
          '</div>';
      }
      out += '</div>';
    }
    if (C.has(r.certifications)) {
      out += '<div class="au-sub" data-reveal><h3 class="au-h3">' + esc(r.certifications.heading) + '</h3></div><div class="au-certs">' +
        list(r.certifications.items).map(function (x) {
          return C.link(x.url, C.icon('ribbon', 'au-cert-icon') + '<span><strong>' + esc(x.title) + '</strong><small>' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</small></span>', 'au-glass au-cert', ' data-reveal');
        }).join('') + '</div>';
    }
    return out + '</section>';
  }

  function portfolio(c) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var out = '<section id="portfolio" class="au-section au-wrap">' + head(C.pageLabel(c, 'portfolio'), pf.heading || 'Portfolio', pf.intro);
    if (cats.length > 1) {
      out += '<div class="au-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + '</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>';
    }
    out += '<div class="au-projects">' + projects.map(function (p, i) {
      var tags = C.tags(p.tags);
      var inner = '<div class="au-proj-img"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"><span class="au-proj-go">' + C.icon('arrow-up-outline') + '</span></div>' +
        '<div class="au-proj-body"><div class="au-proj-meta"><span>' + esc(p.category) + '</span>' + (p.year ? '<span>' + esc(p.year) + '</span>' : '') + '</div>' +
        '<h3>' + esc(p.title) + '</h3>' + (p.description ? '<p>' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<div class="au-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (p.note ? '<p class="au-note">' + C.icon('key-outline') + esc(p.note) + '</p>' : '') + '</div>';
      return '<article class="au-glass au-project' + (p.featured ? ' au-featured' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-reveal style="--d:' + ((i % 3) * 0.07) + 's" data-spotlight>' +
        C.link(p.url, inner, 'au-proj-link') + '</article>';
    }).join('') + '</div>';
    return out + '</section>';
  }

  function blog(c) {
    var b = c.blog;
    return '<section id="blog" class="au-section au-wrap">' + head(C.pageLabel(c, 'blog'), b.heading || 'Blog') + '<div class="au-blog">' +
      list(b.posts).map(function (p) {
        return C.link(p.url, '<div class="au-blog-img"><img src="' + esc(asset(p.image)) + '" alt="" loading="lazy"></div><div class="au-blog-body"><div class="au-proj-meta"><span>' + esc(p.category) + '</span><span>' + C.formatDate(p.date) + '</span></div><h3>' + esc(p.title) + '</h3><p>' + fmt(p.excerpt) + '</p></div>', 'au-glass au-post', ' data-reveal');
      }).join('') + '</div></section>';
  }

  function contact(c) {
    var ct = c.contact, p = c.profile;
    var out = '<section id="contact" class="au-section au-wrap">' + head(C.pageLabel(c, 'contact'), ct.heading || 'Contact', ct.intro);
    out += '<div class="au-contact">';
    out += '<div class="au-contact-info" data-reveal>' + list(p.contacts).map(function (x) {
      return C.link(x.link, '<span class="au-ci-icon">' + C.icon(x.icon) + '</span><span><small>' + esc(x.label) + '</small><strong>' + esc(x.value) + '</strong></span>', 'au-glass au-ci');
    }).join('') + socials(p, 'au-socials') + '</div>';
    if (on(ct.form)) out += '<div class="au-glass au-card au-form-card" data-reveal style="--d:.1s"><h3>' + esc(ct.form.heading) + '</h3>' + C.form(ct.form, { form: 'au-form', row: 'au-form-row', input: 'au-input', button: 'au-btn au-btn-primary au-submit' }) + '</div>';
    out += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += '<div class="au-map au-glass" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return out + '</section>';
  }

  var T = {
    id: 'aurora',
    label: 'Aurora',
    description: 'Modern one-page site with glass cards, glowing gradients and smooth motion.',
    mode: 'dark',
    font: 'jakarta',
    css: ['assets/css/aurora.css'],
    scripts: [],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      var navLinks = pages.map(function (k) { return '<a href="#' + k + '">' + esc(C.pageLabel(c, k)) + '</a>'; }).join('');
      var first = (p.name || '').split(' ')[0];
      return '<div class="au-bg" aria-hidden="true"><span class="au-blob au-b1"></span><span class="au-blob au-b2"></span><span class="au-blob au-b3"></span><div class="au-grid"></div><div class="au-noise"></div></div>' +
        '<header class="au-header" data-header><div class="au-wrap au-header-in">' +
        '<a href="#home" class="au-logo"><span class="au-logo-mark">' + esc(C.initials(p.name)) + '</span><span>' + esc(first) + '<i>.</i></span></a>' +
        '<nav class="au-nav" data-nav data-spy>' + navLinks + '</nav>' +
        '<div class="au-actions">' + C.themeToggle(c, 'au-icon-btn') +
        (pages.indexOf('contact') > -1 ? '<a class="au-btn au-btn-primary au-btn-sm au-hire" href="#contact">' + esc(c.contact.navButton || 'Hire me') + '</a>' : '') +
        '<button class="au-icon-btn au-burger" data-nav-toggle aria-label="Menu" aria-expanded="false"><span></span><span></span></button></div>' +
        '</div></header>' +
        '<main>' + hero(c, pages) + stats(c) + pages.map(function (k) { return fn[k](c); }).join('') + '</main>' +
        '<footer class="au-footer"><div class="au-wrap au-footer-in"><a href="#home" class="au-logo"><span class="au-logo-mark">' + esc(C.initials(p.name)) + '</span></a>' +
        '<p>© <span data-year>' + C.year() + '</span> ' + esc(p.name) + (c.features.footerText ? ' · ' + esc(c.features.footerText) : '') + '</p>' +
        socials(p, 'au-socials au-socials-sm') + '</div></footer>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
