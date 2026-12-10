/* Classic — the original vCard layout: sidebar profile + tabbed pages. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  function sidebar(c) {
    var p = c.profile;
    var contacts = list(p.contacts).map(function (x) {
      var val = x.link
        ? '<a href="' + esc(C.safeUrl(x.link)) + '" class="contact-link">' + esc(x.value) + '</a>'
        : '<address>' + esc(x.value) + '</address>';
      return '<li class="contact-item"><div class="icon-box">' + C.icon(x.icon) + '</div>' +
        '<div class="contact-info"><p class="contact-title">' + esc(x.label) + '</p>' + val + '</div></li>';
    }).join('');
    var socials = list(p.socials).map(function (s) {
      return '<li class="social-item"><a href="' + esc(C.safeUrl(s.url)) + '" class="social-link" target="_blank" rel="noopener" aria-label="' + esc(s.label || s.icon) + '">' + C.icon(s.icon) + '</a></li>';
    }).join('');
    var av = p.availability || {};
    return '<aside class="sidebar" data-sidebar>' +
      '<div class="sidebar-info">' +
      '<figure class="avatar-box"><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '" width="80"></figure>' +
      '<div class="info-content"><h1 class="name" title="' + esc(p.name) + '">' + esc(p.name) + '</h1><p class="title">' + esc(p.title) + '</p>' +
      (on(av) && av.text ? '<p class="cl-available"><span class="pf-pulse"></span>' + esc(av.text) + '</p>' : '') +
      '</div>' +
      '<button class="info_more-btn" data-sidebar-btn><span>' + esc(p.contactsButtonText || 'Show Contacts') + '</span>' + C.icon('chevron-down') + '</button>' +
      '</div>' +
      '<div class="sidebar-info_more"><div class="separator"></div><ul class="contacts-list">' + contacts + '</ul>' +
      '<div class="separator"></div><ul class="social-list">' + socials + '</ul></div>' +
      '</aside>';
  }

  function header(t) { return '<header><h2 class="h2 article-title">' + esc(t) + '</h2></header>'; }

  function about(c) {
    var a = c.about;
    var out = header(a.heading || 'About me');
    out += '<section class="about-text">' + list(a.paragraphs).map(function (p) { return '<p>' + fmt(p) + '</p>'; }).join('') + '</section>';

    if (C.has(a.stats)) {
      out += '<section class="cl-stats">' + list(a.stats.items).map(function (s) {
        return '<div class="cl-stat" data-reveal><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</section>';
    }

    if (C.has(a.services)) {
      out += '<section class="service"><h3 class="h3 service-title">' + esc(a.services.heading) + '</h3><ul class="service-list">' +
        list(a.services.items).map(function (s) {
          return '<li class="service-item" data-service-item><div class="service-icon-box">' +
            (s.icon ? (c.theme.tintIcons ? C.serviceIcon(s.icon, s.title, true, 'cl-svc-icon') + '<img src="' + esc(asset(s.icon)) + '" alt="" style="display:none" data-service-avatar>' : '<img src="' + esc(asset(s.icon)) + '" alt="' + esc(s.title) + ' icon" width="40" data-service-avatar class="cl-raw-icon">') : '') +
            '</div><div class="service-content-box"><h4 class="h4 service-item-title" data-service-title>' + esc(s.title) + '</h4>' +
            '<p class="service-item-text" data-service-text>' + fmt(s.text) + '</p></div></li>';
        }).join('') + '</ul></section>';
    }

    if (C.has(a.testimonials)) {
      out += '<section class="testimonials"><h3 class="h3 testimonials-title">' + esc(a.testimonials.heading) + '</h3><ul class="testimonials-list has-scrollbar">' +
        list(a.testimonials.items).map(function (x) {
          return '<li class="testimonials-item"><div class="content-card" data-testimonials-item>' +
            '<figure class="testimonials-avatar-box"><img src="' + esc(asset(x.avatar)) + '" alt="' + esc(x.name) + '" width="60" data-testimonials-avatar></figure>' +
            '<h4 class="h4 testimonials-item-title" data-testimonials-title>' + esc(x.name) + '</h4>' +
            '<div class="testimonials-text" data-testimonials-text><p>' + fmt(x.text) + '</p></div></div></li>';
        }).join('') + '</ul></section>';
    }

    out += '<div class="modal-container" data-modal-container><div class="overlay" data-overlay></div>' +
      '<section class="testimonials-modal"><button class="modal-close-btn" data-modal-close-btn aria-label="Close">' + C.icon('close-outline') + '</button>' +
      '<div class="modal-img-wrapper"><figure class="modal-avatar-box"><img src="" alt="" width="80" data-modal-img></figure>' +
      '<img src="./assets/images/icon-quote.svg" alt="quote icon"></div>' +
      '<div class="modal-content"><h4 class="h3 modal-title" data-modal-title></h4><div data-modal-text><p></p></div></div></section></div>';

    if (C.has(a.highlights)) {
      out += '<section class="clients"><h3 class="h3 clients-title">' + esc(a.highlights.heading) + '</h3><ul class="timeline-text" style="margin-top:10px;">' +
        list(a.highlights.items).map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul></section>';
    }

    if (C.has(a.clients)) {
      out += '<section class="clients"><h3 class="h3 clients-title">' + esc(a.clients.heading) + '</h3><ul class="clients-list has-scrollbar">' +
        list(a.clients.items).map(function (x) {
          var img = '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name || 'client logo') + '">';
          return '<li class="clients-item">' + (x.url ? '<a href="' + esc(C.safeUrl(x.url)) + '" target="_blank" rel="noopener">' + img + '</a>' : img) + '</li>';
        }).join('') + '</ul></section>';
    }
    return out;
  }

  function timeline(sec, icon, isEdu) {
    if (!C.has(sec)) return '';
    return '<section class="timeline"><div class="title-wrapper"><div class="icon-box">' + C.icon(icon) + '</div>' +
      '<h3 class="h3">' + esc(sec.heading) + '</h3></div><ol class="timeline-list">' +
      list(sec.items).map(function (x) {
        var right = '';
        if (isEdu && x.score) right = '<h4 class="h4 timeline-item-percent">' + esc(x.score) + '</h4>';
        if (!isEdu && x.organization) {
          right = '<h4 class="h4 timeline-item-percent">' + (x.organizationUrl
            ? '<a href="' + esc(C.safeUrl(x.organizationUrl)) + '" target="_blank" rel="noopener">' + esc(x.organization) + '</a>' : esc(x.organization)) + '</h4>';
        }
        return '<li class="timeline-item"><h4 class="h4 timeline-item-title">' + esc(x.title) + '</h4>' + right +
          '<span>' + esc(x.period) + '</span><p class="timeline-text">' + fmt(x.text) + '</p></li>';
      }).join('') + '</ol></section>';
  }

  function resume(c) {
    var r = c.resume;
    var out = header(r.heading || 'Resume');
    out += timeline(r.experience, 'briefcase-outline', false);
    out += timeline(r.education, 'book-outline', true);
    if (C.has(r.certifications)) {
      out += '<section class="timeline"><div class="title-wrapper"><div class="icon-box">' + C.icon('ribbon-outline') + '</div><h3 class="h3">' + esc(r.certifications.heading) + '</h3></div>' +
        '<ol class="timeline-list">' + list(r.certifications.items).map(function (x) {
          return '<li class="timeline-item"><h4 class="h4 timeline-item-title">' + C.link(x.url, esc(x.title)) + '</h4><span>' + esc(x.year) + '</span><p class="timeline-text">' + esc(x.issuer) + '</p></li>';
        }).join('') + '</ol></section>';
    }
    if (C.has(r.skills)) {
      out += '<section class="skill"><h3 class="h3 skills-title">' + esc(r.skills.heading) + '</h3><ul class="skills-list content-card">' +
        list(r.skills.items).map(function (s) {
          var p = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
          return '<li class="skills-item"><div class="title-wrapper"><h5 class="h5">' + esc(s.name) + '</h5><data value="' + p + '">' + p + '%</data></div>' +
            '<div class="skill-progress-bg"><div class="skill-progress-fill" data-skill="' + p + '" style="width: ' + p + '%;"></div></div></li>';
        }).join('') + '</ul></section>';
    }
    if (C.has(r.tools)) {
      out += '<section class="cl-tools"><h3 class="h3 skills-title">' + esc(r.tools.heading) + '</h3><ul class="cl-chips">' +
        list(r.tools.items).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>';
    }
    var b = r.resumeButton || {};
    if (on(b) && b.file) {
      out += '<a href="' + esc(asset(b.file)) + '" target="_blank" rel="noopener" class="resume-float" id="resumeBtn">' +
        C.icon('eye-outline') + '<span class="resume-text">' + esc(b.text || 'View Resume') + '</span></a>';
    }
    return out;
  }

  function portfolio(c) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var filters = [{ v: 'all', t: pf.allLabel || 'All' }].concat(cats.map(function (x) { return { v: x.toLowerCase(), t: x }; }));
    var out = header(pf.heading || 'Portfolio') + '<section class="projects">';
    if (cats.length > 1) {
      out += '<ul class="filter-list">' + filters.map(function (f, i) {
        return '<li class="filter-item"><button' + (i === 0 ? ' class="active"' : '') + ' data-filter-btn data-filter="' + esc(f.v) + '">' + esc(f.t) + '</button></li>';
      }).join('') + '</ul>' +
        '<div class="filter-select-box"><button class="filter-select" data-select><div class="select-value" data-selecct-value>Select category</div>' +
        '<div class="select-icon">' + C.icon('chevron-down') + '</div></button><ul class="select-list">' +
        filters.map(function (f) { return '<li class="select-item"><button data-select-item data-filter="' + esc(f.v) + '">' + esc(f.t) + '</button></li>'; }).join('') + '</ul></div>';
    }
    out += '<ul class="project-list">' + projects.map(function (p) {
      var inner = '<figure class="project-img"><div class="project-item-icon-box">' + C.icon('eye-outline') + '</div>' +
        '<img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"></figure>' +
        '<h3 class="project-title">' + esc(p.title) + '</h3><p class="project-category">' + esc(p.category) + (p.year ? ' · ' + esc(p.year) : '') + '</p>' +
        (p.description ? '<p class="cl-project-desc">' + fmt(p.description) + '</p>' : '') +
        (C.tags(p.tags).length ? '<p class="cl-project-tags">' + C.tags(p.tags).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>' : '') +
        (p.note ? '<p class="project-password">' + esc(p.note) + '</p>' : '');
      return '<li class="project-item active" data-filter-item data-category="' + esc(String(p.category || '').trim().toLowerCase()) + '">' +
        (p.url ? '<a href="' + esc(C.safeUrl(p.url)) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<a>' + inner + '</a>') + '</li>';
    }).join('') + '</ul></section>';
    return out;
  }

  function blog(c) {
    var b = c.blog;
    return header(b.heading || 'Blog') + '<section class="blog-posts"><ul class="blog-posts-list">' +
      list(b.posts).map(function (p) {
        return '<li class="blog-post-item"><a href="' + esc(C.safeUrl(p.url) || '#') + '"' + (p.url ? ' target="_blank" rel="noopener"' : '') + '>' +
          '<figure class="blog-banner-box"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"></figure>' +
          '<div class="blog-content"><div class="blog-meta"><p class="blog-category">' + esc(p.category) + '</p><span class="dot"></span>' +
          '<time datetime="' + esc(p.date) + '">' + C.formatDate(p.date) + '</time></div>' +
          '<h3 class="h3 blog-item-title">' + esc(p.title) + '</h3><p class="blog-text">' + fmt(p.excerpt) + '</p></div></a></li>';
      }).join('') + '</ul></section>';
  }

  function contact(c) {
    var ct = c.contact, out = header(ct.heading || 'Contact');
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += '<section class="mapbox" data-mapbox><figure><iframe src="' + esc(src) + '" width="400" height="300" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></figure></section>';
    if (on(ct.form)) {
      out += '<section class="contact-form"><h3 class="h3 form-title">' + esc(ct.form.heading) + '</h3>' +
        C.form(ct.form, { form: 'form', row: 'input-wrapper', input: 'form-input', button: 'form-btn' }) + '</section>';
    }
    return out;
  }

  var T = {
    id: 'classic',
    label: 'Classic',
    description: 'Your original card layout: profile sidebar with tabbed pages.',
    mode: 'dark',
    font: 'poppins',
    css: ['assets/css/style.css', 'assets/css/classic-extra.css'],
    scripts: ['assets/js/script.js'],
    floatingToggle: true,
    body: function (c) {
      var pages = C.enabledPages(c);
      var bodies = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      var nav = '<nav class="navbar"><ul class="navbar-list">' + pages.map(function (k, i) {
        return '<li class="navbar-item"><button class="navbar-link' + (i === 0 ? ' active' : '') + '" data-nav-link data-target="' + k + '">' + esc(C.pageLabel(c, k)) + '</button></li>';
      }).join('') + '</ul></nav>';
      var articles = pages.map(function (k, i) {
        return '<article class="' + k + (i === 0 ? ' active' : '') + '" data-page="' + k + '">' + bodies[k](c) + '</article>';
      }).join('\n');
      return '<main>\n' + sidebar(c) + '\n<div class="main-content">\n' + nav + '\n' + articles + '\n</div>\n</main>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
