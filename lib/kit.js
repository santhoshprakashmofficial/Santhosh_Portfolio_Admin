/*
 * Layout kit: one well-tested, fully responsive page structure (k-* classes, styled by assets/css/kit.css).
 * Templates built on it only add their own look (CSS) and decorations, so every design stays responsive.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./core'));
  else factory(root.PortfolioCore);
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;
  var PAGE_ICONS = { about: 'person-outline', resume: 'document-text-outline', portfolio: 'grid-outline', blog: 'newspaper-outline', contact: 'chatbubble-ellipses-outline' };

  function n2(n) { return String(n).padStart(2, '0'); }

  function kit(c, o) {
    o = o || {};
    var pages = C.enabledPages(c), p = c.profile;
    var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };

    function head(i, key, title, intro) {
      return '<div class="k-head" data-reveal>' +
        '<span class="k-eyebrow">' + (o.numbers !== false ? '<span class="k-n">' + n2(i) + '</span>' : '') + '<span class="k-label">' + esc(C.pageLabel(c, key)) + '</span></span>' +
        '<h2 class="k-h2">' + (o.headPrefix || '') + esc(title) + '</h2>' + (intro ? '<p class="k-intro">' + fmt(intro) + '</p>' : '') + '</div>';
    }
    function h3(text) { return '<h3 class="k-h3" data-reveal>' + esc(text) + '</h3>'; }
    function socials(cls) {
      return '<ul class="k-socials ' + (cls || '') + '">' + list(p.socials).map(function (s) {
        return '<li><a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label || s.icon) + '">' + C.icon(s.icon) + '</a></li>';
      }).join('') + '</ul>';
    }

    // ---------- hero ----------
    function hero() {
      var av = p.availability || {}, cv = C.resumeFile(c);
      return '<section id="home" class="k-hero k-hero-' + (o.hero || 'split') + '"><div class="k-wrap k-hero-in">' +
        '<div class="k-hero-text">' +
        (on(av) && av.text ? '<span class="k-badge" data-reveal><span class="pf-pulse"></span>' + esc(av.text) + '</span>' : '') +
        '<p class="k-hello" data-reveal style="--d:.05s">' + esc(o.hello || 'Hello, I\'m') + '</p>' +
        '<h1 class="k-name" data-reveal style="--d:.1s"' + (o.glitch ? ' data-text="' + esc(p.name) + '"' : '') + '>' + esc(p.name) + '</h1>' +
        '<p class="k-role" data-reveal style="--d:.15s">' + (o.rolePrefix || '') + C.typed(p) + '</p>' +
        (p.tagline ? '<p class="k-tagline" data-reveal style="--d:.2s">' + fmt(p.tagline) + '</p>' : '') +
        '<div class="k-cta" data-reveal style="--d:.25s">' +
        (pages.indexOf('portfolio') > -1 ? '<a class="k-btn k-btn-primary" href="#portfolio"><span>' + esc(p.primaryButton || 'View my work') + '</span>' + C.icon('arrow-forward') + '</a>' : '') +
        (cv ? '<a class="k-btn k-btn-ghost" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('download-outline') + '<span>' + esc(p.secondaryButton || 'Download CV') + '</span></a>' : '') +
        '</div>' +
        '<div data-reveal style="--d:.3s">' + socials() + '</div>' +
        '</div>' +
        '<div class="k-hero-media" data-reveal style="--d:.15s">' + (o.heroBefore ? o.heroBefore(c) : '') +
        '<figure class="k-photo"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"></figure>' +
        (o.heroAfter ? o.heroAfter(c) : '') + '</div>' +
        '</div></section>';
    }

    function stats() {
      if (!C.has(c.about.stats)) return '';
      return '<section class="k-wrap k-stats">' + list(c.about.stats.items).map(function (s, i) {
        return '<div class="k-card k-stat k-c' + (i % 4) + '" data-reveal style="--d:' + (i * 0.07) + 's"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span><em>' + esc(s.suffix) + '</em></strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</section>';
    }

    function band() {
      var items = list((c.resume.tools || {}).items).concat(list(p.roles));
      if (!o.band || !items.length) return '';
      var h = items.map(function (t) { return '<span>' + esc(t) + '</span><i>' + (o.bandSep || '✦') + '</i>'; }).join('');
      return '<div class="k-band" aria-hidden="true"><div class="k-band-track">' + h + h + '</div></div>';
    }

    // ---------- about ----------
    function about(i) {
      var a = c.about, out = '<section id="about" class="k-section"><div class="k-wrap">' + head(i, 'about', a.heading || 'About me');
      out += '<div class="k-about' + (C.has(a.highlights) ? '' : ' k-about-full') + '"><div class="k-about-text" data-reveal>' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
      if (C.has(a.highlights)) {
        out += '<div class="k-card k-highlights" data-reveal style="--d:.1s"><h3>' + esc(a.highlights.heading) + '</h3><ul>' +
          list(a.highlights.items).map(function (x) { return '<li><span class="k-tick">' + C.icon('checkmark') + '</span><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul></div>';
      }
      out += '</div>';
      if (C.has(a.services)) {
        out += h3(a.services.heading) + '<div class="k-services">' + list(a.services.items).map(function (s, j) {
          return '<article class="k-card k-service k-c' + (j % 4) + '" data-reveal style="--d:' + (j * 0.07) + 's">' +
            '<div class="k-svc-top"><span class="k-svc-icon">' + C.serviceIcon(s.icon, s.title, c.theme.tintIcons) + '</span><span class="k-svc-n">' + n2(j + 1) + '</span></div>' +
            '<h4>' + esc(s.title) + '</h4><div class="k-clamp">' + fmt(s.text) + '</div>' +
            '<button class="k-more" data-expand data-more="Read more" data-less="Show less">Read more</button></article>';
        }).join('') + '</div>';
      }
      if (C.has(a.testimonials)) {
        out += h3(a.testimonials.heading) + '<div class="k-quotes">' + list(a.testimonials.items).map(function (t) {
          return '<figure class="k-card k-quote" data-reveal><blockquote>' + fmt(t.text) + '</blockquote><figcaption><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy"><span>' + esc(t.name) + '</span></figcaption></figure>';
        }).join('') + '</div>';
      }
      if (C.has(a.clients)) {
        out += h3(a.clients.heading) + '<div class="k-clients" data-reveal>' + list(a.clients.items).map(function (x) {
          return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">');
        }).join('') + '</div>';
      }
      return out + '</div></section>';
    }

    // ---------- resume ----------
    function timeline(sec, icon, isEdu) {
      if (!C.has(sec)) return '';
      return '<div class="k-card k-tl" data-reveal><h3>' + C.icon(icon) + esc(sec.heading) + '</h3><ol>' + list(sec.items).map(function (x) {
        var meta = isEdu ? (x.score ? '<span class="k-pill">' + esc(x.score) + '</span>' : '') : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'k-org') : '');
        return '<li><span class="k-period">' + esc(x.period) + '</span><h4>' + esc(x.title) + '</h4>' + meta + (x.text ? '<p>' + fmt(x.text) + '</p>' : '') + '</li>';
      }).join('') + '</ol></div>';
    }

    function resume(i) {
      var r = c.resume, cv = C.resumeFile(c);
      var out = '<section id="resume" class="k-section"><div class="k-wrap">' + head(i, 'resume', r.heading || 'Resume');
      var tl = timeline(r.experience, 'briefcase-outline', false) + timeline(r.education, 'school-outline', true);
      if (tl) out += '<div class="k-resume">' + tl + '</div>';
      if (C.has(r.skills)) {
        var ring = o.skills === 'ring';
        out += '<div class="k-card k-skills' + (ring ? ' k-skills-ring' : '') + '" data-reveal><h3>' + C.icon('sparkles-outline') + esc(r.skills.heading) + '</h3><ul>' + list(r.skills.items).map(function (s) {
          var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
          if (ring) return '<li><div class="k-ring" style="--p:' + v + '"><span>' + v + '<small>%</small></span></div><p>' + esc(s.name) + '</p></li>';
          return '<li><div class="k-skill-top"><span>' + esc(s.name) + '</span><b>' + v + '%</b></div><span class="k-meter"><i data-skill="' + v + '" style="width:' + v + '%"></i></span></li>';
        }).join('') + '</ul></div>';
      }
      if (C.has(r.tools)) {
        out += '<div class="k-card k-tools" data-reveal><h3>' + C.icon('layers-outline') + esc(r.tools.heading) + '</h3><ul class="k-chips">' +
          list(r.tools.items).map(function (t, j) { return '<li class="k-c' + (j % 4) + '">' + esc(t) + '</li>'; }).join('') + '</ul></div>';
      }
      if (C.has(r.certifications)) {
        out += h3(r.certifications.heading) + '<div class="k-certs">' + list(r.certifications.items).map(function (x) {
          return '<div class="k-card k-cert" data-reveal>' + C.icon('ribbon-outline', 'k-cert-icon') + '<div><h4>' + C.link(x.url, esc(x.title)) + '</h4><p>' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</p></div></div>';
        }).join('') + '</div>';
      }
      if (cv) out += '<div class="k-cv" data-reveal><a class="k-btn k-btn-primary" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('document-text-outline') + '<span>' + esc((r.resumeButton || {}).text || 'View Resume') + '</span></a></div>';
      return out + '</div></section>';
    }

    // ---------- portfolio ----------
    function portfolio(i) {
      var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
      var out = '<section id="portfolio" class="k-section"><div class="k-wrap">' + head(i, 'portfolio', pf.heading || 'Portfolio', pf.intro);
      if (cats.length > 1) {
        out += '<div class="k-filters" data-pf-filters data-reveal><button class="active" data-pf-filter="all" aria-pressed="true">' + esc(pf.allLabel || 'All') + '</button>' +
          cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>';
      }
      out += '<div class="k-projects">' + projects.map(function (pr, j) {
        var tags = C.tags(pr.tags);
        return '<article class="k-card k-project' + (pr.featured ? ' k-featured' : '') + '" data-pf-item data-cat="' + esc(String(pr.category || '').trim().toLowerCase()) + '" data-reveal>' + C.link(pr.url,
          '<div class="k-proj-img"><img src="' + esc(asset(pr.image)) + '" alt="' + esc(pr.title) + '" loading="lazy"></div>' +
          '<div class="k-proj-body"><div class="k-proj-meta"><span class="k-c' + (j % 4) + '">' + esc(pr.category) + '</span>' + (pr.year ? '<span>' + esc(pr.year) + '</span>' : '') + '</div>' +
          '<h3>' + esc(pr.title) + '</h3>' + (pr.description ? '<p class="k-desc">' + fmt(pr.description) + '</p>' : '') +
          (tags.length ? '<div class="k-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          (pr.note ? '<p class="k-note">' + C.icon('key-outline') + '<span>' + esc(pr.note) + '</span></p>' : '') +
          (pr.url ? '<span class="k-visit">Visit site ' + C.icon('arrow-forward') + '</span>' : '') + '</div>') + '</article>';
      }).join('') + '</div>';
      return out + '</div></section>';
    }

    function blog(i) {
      var b = c.blog;
      return '<section id="blog" class="k-section"><div class="k-wrap">' + head(i, 'blog', b.heading || 'Blog') + '<div class="k-posts">' +
        list(b.posts).map(function (pt, j) {
          return '<article class="k-card k-post" data-reveal style="--d:' + ((j % 3) * 0.07) + 's">' + C.link(pt.url,
            '<div class="k-post-img"><img src="' + esc(asset(pt.image)) + '" alt="" loading="lazy"></div><div class="k-post-body"><div class="k-proj-meta"><span class="k-c' + (j % 4) + '">' + esc(pt.category) + '</span><span>' + C.formatDate(pt.date) + '</span></div>' +
            '<h3>' + esc(pt.title) + '</h3><p>' + fmt(pt.excerpt) + '</p></div>') + '</article>';
        }).join('') + '</div></div></section>';
    }

    function contact(i) {
      var ct = c.contact, email = C.email(c);
      var out = '<section id="contact" class="k-section"><div class="k-wrap">' + head(i, 'contact', ct.heading || 'Contact');
      out += '<div class="k-card k-cta-box" data-reveal><h3>' + esc(ct.intro || 'Let’s work together.') + '</h3>' +
        (email ? '<a class="k-btn k-btn-primary k-email" href="' + esc(email.link) + '">' + C.icon('mail-outline') + '<span>' + esc(email.value) + '</span></a>' : '') + '</div>';
      out += '<div class="k-contact"><div class="k-contact-side"><ul class="k-info">' + list(p.contacts).map(function (x, j) {
        return '<li class="k-card" data-reveal>' + C.link(x.link, '<span class="k-info-icon k-c' + (j % 4) + '">' + C.icon(x.icon) + '</span><span class="k-info-text"><small>' + esc(x.label) + '</small>' + esc(x.value) + '</span>') + '</li>';
      }).join('') + '</ul>' + socials('k-socials-contact') + '</div>';
      if (on(ct.form)) out += '<div class="k-card k-form-card" data-reveal><h3>' + esc(ct.form.heading) + '</h3>' + C.form(ct.form, { form: 'k-form', row: 'k-form-row', input: 'k-input', button: 'k-btn k-btn-primary' }) + '</div>';
      out += '</div>';
      var src = C.mapSrc((ct.map || {}).embedUrl);
      if (on(ct.map) && src) out += '<div class="k-card k-map" data-reveal><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
      return out + '</div></section>';
    }

    // ---------- page ----------
    var first = (p.name || '').split(' ')[0];
    var nav = pages.map(function (k, j) {
      return '<a href="#' + k + '">' + (o.navIcons ? C.icon(PAGE_ICONS[k]) : '') + (o.navNumbers ? '<em>' + n2(j + 1) + '</em>' : '') + '<span>' + esc(C.pageLabel(c, k)) + '</span></a>';
    }).join('');

    return (o.deco || '') +
      '<header class="k-header' + (o.dock ? ' k-has-dock' : '') + '" data-header><div class="k-wrap k-header-in">' +
      '<a href="#home" class="k-logo"><span class="k-logo-mark">' + esc(C.initials(p.name)) + '</span><span class="k-logo-text">' + esc(o.fullName ? p.name : first) + '</span></a>' +
      '<nav class="k-nav' + (o.dock ? ' k-dock' : '') + '" data-nav data-spy aria-label="Sections">' + nav + '</nav>' +
      '<div class="k-actions">' + C.themeToggle(c, 'k-icon-btn') +
      (pages.indexOf('contact') > -1 ? '<a class="k-btn k-btn-primary k-btn-sm k-hire" href="#contact"><span>' + esc(c.contact.navButton || 'Hire me') + '</span></a>' : '') +
      '<button class="k-icon-btn k-burger" data-nav-toggle aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button></div>' +
      '</div></header>' +
      '<main>' + hero() + stats() + band() + pages.map(function (k, j) { return fn[k](j + 1); }).join('') + '</main>' +
      '<footer class="k-footer"><div class="k-wrap k-footer-in"><a href="#home" class="k-logo"><span class="k-logo-mark">' + esc(C.initials(p.name)) + '</span><span class="k-logo-text">' + esc(p.name) + '</span></a>' +
      '<p>© <span data-year>' + C.year() + '</span>' + (c.features.footerText ? ' · ' + esc(c.features.footerText) : '') + '</p>' + socials('k-socials-sm') + '</div></footer>';
  }

  // Helper to register a kit-based template
  C.kitTemplate = function (def) {
    var T = {
      id: def.id, label: def.label, description: def.description, mode: def.mode, font: def.font,
      css: ['assets/css/kit.css', 'assets/css/' + def.id + '.css'], scripts: [],
      floatsClass: def.floatsClass, kit: true,
      body: function (c) { return '<div class="k-root">' + kit(c, def.options || {}) + '</div>'; }
    };
    C.templates[T.id] = T;
    return T;
  };

  C.kit = kit;
  return kit;
});
