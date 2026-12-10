/* Terminal — a developer's portfolio that looks like a code editor and command line. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  var esc = C.esc, fmt = C.fmt, asset = C.asset, list = C.list, on = C.on;

  var FILES = { about: 'about.md', resume: 'resume.json', portfolio: 'projects/', blog: 'blog/', contact: 'contact.sh' };

  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'file'; }
  function cmd(text) { return '<p class="tm-cmd"><span class="tm-ps">$</span> ' + esc(text) + '</p>'; }
  function head(n, key, title) {
    return '<div class="tm-head" data-reveal><span class="tm-ln">' + String(n).padStart(2, '0') + '</span><h2><span class="tm-hash">##</span> ' + esc(title) + '</h2><span class="tm-file">' + esc(FILES[key]) + '</span></div>';
  }

  function hero(c, pages) {
    var p = c.profile, av = p.availability || {}, cv = C.resumeFile(c);
    var user = slug((p.name || 'me').split(' ')[0]);
    return '<section id="home" class="tm-wrap tm-hero">' +
      '<div class="tm-window tm-hero-win" data-reveal>' +
      '<div class="tm-bar"><span class="tm-dots"><i></i><i></i><i></i></span><span class="tm-title">' + esc(user) + '@portfolio: ~</span><span></span></div>' +
      '<div class="tm-hero-body">' +
      '<div class="tm-hero-text">' +
      cmd('whoami') +
      '<h1 class="tm-name">' + esc(p.name) + '</h1>' +
      cmd('cat role.txt') +
      '<p class="tm-role">' + C.typed(p) + '</p>' +
      (p.tagline ? cmd('echo $MISSION') + '<p class="tm-tagline">' + fmt(p.tagline) + '</p>' : '') +
      (on(av) && av.text ? '<p class="tm-status"><span class="pf-pulse"></span><span class="tm-key">status</span>: <span class="tm-str">"' + esc(av.text) + '"</span></p>' : '') +
      '<div class="tm-cta">' +
      (pages.indexOf('portfolio') > -1 ? '<a class="tm-btn tm-btn-primary" href="#portfolio">' + C.icon('terminal-outline') + esc(p.primaryButton || 'View my work') + '</a>' : '') +
      (cv ? '<a class="tm-btn" href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('download-outline') + esc(p.secondaryButton || 'Download CV') + '</a>' : '') +
      '</div></div>' +
      '<figure class="tm-avatar"><div class="tm-avatar-bar">photo.png</div><img src="' + esc(asset(p.avatar)) + '" alt="' + esc(p.name) + '"><figcaption>' +
      list(p.socials).map(function (s) { return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '">' + C.icon(s.icon) + '</a>'; }).join('') +
      '</figcaption></figure>' +
      '</div></div></section>';
  }

  function jsonBlock(obj) {
    var keys = Object.keys(obj);
    return '<pre class="tm-code" data-reveal><code><span class="tm-pun">{</span>\n' + keys.map(function (k, i) {
      var v = obj[k];
      var val = typeof v === 'number' ? '<span class="tm-num">' + v + '</span>' : '<span class="tm-str">"' + esc(v) + '"</span>';
      return '  <span class="tm-key">"' + esc(k) + '"</span><span class="tm-pun">:</span> ' + val + (i < keys.length - 1 ? '<span class="tm-pun">,</span>' : '');
    }).join('\n') + '\n<span class="tm-pun">}</span></code></pre>';
  }

  function about(c, n) {
    var a = c.about, out = '<section id="about" class="tm-wrap tm-section">' + head(n, 'about', a.heading || 'About me');
    out += '<div class="tm-about"><div class="tm-md" data-reveal>' + list(a.paragraphs).map(function (x) { return '<p>' + fmt(x) + '</p>'; }).join('') + '</div>';
    if (C.has(a.stats)) {
      out += '<div class="tm-stats" data-reveal><p class="tm-comment">// stats.json</p><div class="tm-stat-grid">' + list(a.stats.items).map(function (s) {
        return '<div class="tm-stat"><strong><span data-count="' + esc(s.value) + '">' + esc(s.value) + '</span>' + esc(s.suffix) + '</strong><span>' + esc(s.label) + '</span></div>';
      }).join('') + '</div></div>';
    }
    out += '</div>';
    if (C.has(a.services)) {
      out += '<h3 class="tm-h3" data-reveal><span class="tm-comment">/* </span>' + esc(a.services.heading) + '<span class="tm-comment"> */</span></h3><div class="tm-services">' +
        list(a.services.items).map(function (s, i) {
          return '<article class="tm-card tm-service" data-reveal style="--d:' + (i * 0.06) + 's"><div class="tm-svc-top">' + C.serviceIcon(s.icon, s.title, c.theme.tintIcons, 'tm-svc-icon') +
            '<span class="tm-fn">' + esc(slug(s.title).replace(/-([a-z])/g, function (_, l) { return l.toUpperCase(); })) + '()</span></div><h4>' + esc(s.title) + '</h4>' +
            '<div class="tm-clamp">' + fmt(s.text) + '</div><button class="tm-more" data-expand data-more="+ expand" data-less="- collapse">+ expand</button></article>';
        }).join('') + '</div>';
    }
    if (C.has(a.highlights)) {
      out += '<h3 class="tm-h3" data-reveal><span class="tm-comment">/* </span>' + esc(a.highlights.heading) + '<span class="tm-comment"> */</span></h3><ul class="tm-checks" data-reveal>' +
        list(a.highlights.items).map(function (x) { return '<li><span class="tm-box">[x]</span><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>';
    }
    if (C.has(a.testimonials)) {
      out += '<h3 class="tm-h3" data-reveal><span class="tm-comment">/* </span>' + esc(a.testimonials.heading) + '<span class="tm-comment"> */</span></h3><div class="tm-services">' +
        list(a.testimonials.items).map(function (t) {
          return '<figure class="tm-card tm-quote" data-reveal><blockquote>&gt; ' + fmt(t.text) + '</blockquote><figcaption><img src="' + esc(asset(t.avatar)) + '" alt="" loading="lazy">— ' + esc(t.name) + '</figcaption></figure>';
        }).join('') + '</div>';
    }
    if (C.has(a.clients)) {
      out += '<h3 class="tm-h3" data-reveal><span class="tm-comment">/* </span>' + esc(a.clients.heading) + '<span class="tm-comment"> */</span></h3><div class="tm-clients" data-reveal>' +
        list(a.clients.items).map(function (x) { return C.link(x.url, '<img src="' + esc(asset(x.logo)) + '" alt="' + esc(x.name) + '" loading="lazy">'); }).join('') + '</div>';
    }
    return out + '</section>';
  }

  function gitlog(sec, isEdu) {
    if (!C.has(sec)) return '';
    return '<div class="tm-card tm-log" data-reveal>' + cmd(isEdu ? 'git log --oneline education' : 'git log --graph career') + '<ol>' + list(sec.items).map(function (x, i) {
      var meta = isEdu ? (x.score ? '<span class="tm-tag">' + esc(x.score) + '</span>' : '') : (x.organization ? C.link(x.organizationUrl, esc(x.organization), 'tm-org') : '');
      return '<li><p class="tm-commit"><span class="tm-sha">' + C.hash(x.title + x.period) + '</span>' + (i === 0 && !isEdu ? ' <span class="tm-headref">(HEAD -&gt; main)</span>' : '') + ' <span class="tm-date">' + esc(x.period) + '</span></p>' +
        '<h4>' + esc(x.title) + '</h4>' + meta + (x.text ? '<p class="tm-msg">' + fmt(x.text) + '</p>' : '') + '</li>';
    }).join('') + '</ol></div>';
  }

  function resume(c, n) {
    var r = c.resume, cv = C.resumeFile(c);
    var out = '<section id="resume" class="tm-wrap tm-section">' + head(n, 'resume', r.heading || 'Resume');
    out += '<div class="tm-two">' + gitlog(r.experience, false) + gitlog(r.education, true) + '</div>';
    if (C.has(r.skills)) {
      out += '<div class="tm-card tm-skills" data-reveal>' + cmd('skills --level') + '<ul>' + list(r.skills.items).map(function (s) {
        var v = Math.max(0, Math.min(100, parseInt(s.percent, 10) || 0));
        return '<li><span class="tm-skill-name">' + esc(s.name) + '</span><span class="tm-meter"><i data-skill="' + v + '" style="width:' + v + '%"></i></span><span class="tm-num">' + v + '%</span></li>';
      }).join('') + '</ul></div>';
    }
    if (C.has(r.tools)) {
      out += '<div class="tm-card tm-tools" data-reveal>' + cmd('npm ls --depth=0') + '<ul>' + list(r.tools.items).map(function (t, i, arr) {
        return '<li><span class="tm-tree">' + (i === arr.length - 1 ? '└──' : '├──') + '</span> ' + esc(slug(t)) + '<span class="tm-comment">@latest</span></li>';
      }).join('') + '</ul></div>';
    }
    if (C.has(r.certifications)) {
      out += '<div class="tm-card" data-reveal>' + cmd('ls certificates/') + '<ul class="tm-ls">' + list(r.certifications.items).map(function (x) {
        return '<li>' + C.icon('ribbon-outline') + C.link(x.url, esc(x.title)) + '<span class="tm-comment">' + esc(x.issuer) + (x.year ? ' · ' + esc(x.year) : '') + '</span></li>';
      }).join('') + '</ul></div>';
    }
    if (cv) out += '<a class="tm-btn tm-btn-primary tm-cv" data-reveal href="' + esc(cv) + '" target="_blank" rel="noopener">' + C.icon('document-text-outline') + 'open ' + esc(slug((r.resumeButton || {}).text || 'resume')) + '.pdf</a>';
    return out + '</section>';
  }

  function portfolio(c, n) {
    var pf = c.portfolio, projects = list(pf.projects), cats = C.categories(projects);
    var out = '<section id="portfolio" class="tm-wrap tm-section">' + head(n, 'portfolio', pf.heading || 'Portfolio');
    if (pf.intro) out += '<p class="tm-comment tm-intro" data-reveal>// ' + esc(pf.intro) + '</p>';
    if (cats.length > 1) {
      out += '<div class="tm-filters" data-pf-filters data-reveal><span class="tm-ps">$</span> ls projects/ <button class="active" data-pf-filter="all" aria-pressed="true">--' + esc(slug(pf.allLabel || 'all')) + '</button>' +
        cats.map(function (x) { return '<button data-pf-filter="' + esc(x.toLowerCase()) + '" aria-pressed="false">--' + esc(slug(x)) + '</button>'; }).join('') + '</div>';
    }
    out += '<div class="tm-projects">' + projects.map(function (p) {
      var tags = C.tags(p.tags);
      return '<article class="tm-window tm-project' + (p.featured ? ' tm-featured' : '') + '" data-pf-item data-cat="' + esc(String(p.category || '').trim().toLowerCase()) + '" data-reveal>' + C.link(p.url,
        '<div class="tm-bar"><span class="tm-dots"><i></i><i></i><i></i></span><span class="tm-title">' + esc(slug(p.title)) + '.live</span><span class="tm-open">' + C.icon('open-outline') + '</span></div>' +
        '<div class="tm-proj-img"><img src="' + esc(asset(p.image)) + '" alt="' + esc(p.title) + '" loading="lazy"></div>' +
        '<div class="tm-proj-body"><h3>' + esc(p.title) + '</h3><p class="tm-comment">#' + esc(slug(p.category)) + (p.year ? ' · ' + esc(p.year) : '') + '</p>' +
        (p.description ? '<p class="tm-desc">' + fmt(p.description) + '</p>' : '') +
        (tags.length ? '<div class="tm-tags">' + tags.map(function (t) { return '<span class="tm-tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
        (p.note ? '<p class="tm-note"><span class="tm-key">note</span>: <span class="tm-str">"' + esc(p.note) + '"</span></p>' : '') + '</div>') + '</article>';
    }).join('') + '</div>';
    return out + '</section>';
  }

  function blog(c, n) {
    var b = c.blog;
    return '<section id="blog" class="tm-wrap tm-section">' + head(n, 'blog', b.heading || 'Blog') +
      '<div class="tm-card tm-blog" data-reveal>' + cmd('ls -lt blog/') + '<ul>' + list(b.posts).map(function (p) {
        return '<li>' + C.link(p.url, '<span class="tm-date">' + esc(p.date) + '</span><span class="tm-post"><strong>' + esc(p.title) + '</strong><small>' + esc(C.plain(p.excerpt)) + '</small></span><span class="tm-tag">' + esc(p.category) + '</span>') + '</li>';
      }).join('') + '</ul></div></section>';
  }

  function contact(c, n) {
    var ct = c.contact, p = c.profile, out = '<section id="contact" class="tm-wrap tm-section">' + head(n, 'contact', ct.heading || 'Contact');
    if (ct.intro) out += '<p class="tm-big" data-reveal>' + esc(ct.intro) + '<span class="tm-caret"></span></p>';
    out += '<div class="tm-two">';
    var info = {};
    list(p.contacts).forEach(function (x) { info[slug(x.label)] = x; });
    out += '<div class="tm-card" data-reveal>' + cmd('cat contact.json') + '<pre class="tm-code tm-code-plain"><code><span class="tm-pun">{</span>\n' + Object.keys(info).map(function (k, i, arr) {
      var x = info[k];
      var v = x.link ? '<a class="tm-str" href="' + esc(C.safeUrl(x.link)) + '">"' + esc(x.value) + '"</a>' : '<span class="tm-str">"' + esc(x.value) + '"</span>';
      return '  <span class="tm-key">"' + esc(k) + '"</span><span class="tm-pun">:</span> ' + v + (i < arr.length - 1 ? '<span class="tm-pun">,</span>' : '');
    }).join('\n') + '\n<span class="tm-pun">}</span></code></pre><div class="tm-social">' + list(p.socials).map(function (s) {
      return '<a href="' + esc(C.safeUrl(s.url)) + '" target="_blank" rel="noopener">' + C.icon(s.icon) + esc(s.label) + '</a>';
    }).join('') + '</div></div>';
    if (on(ct.form)) {
      out += '<div class="tm-card tm-form-card" data-reveal>' + cmd('./send-message.sh') + '<p class="tm-comment"># ' + esc(ct.form.heading) + '</p>' +
        C.form(ct.form, { form: 'tm-form', row: 'tm-form-row', input: 'tm-input', button: 'tm-btn tm-btn-primary' }) + '</div>';
    }
    out += '</div>';
    var src = C.mapSrc((ct.map || {}).embedUrl);
    if (on(ct.map) && src) out += '<div class="tm-window tm-map" data-reveal><div class="tm-bar"><span class="tm-dots"><i></i><i></i><i></i></span><span class="tm-title">location.map</span><span></span></div><iframe src="' + esc(src) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map"></iframe></div>';
    return out + '</section>';
  }

  var T = {
    id: 'terminal',
    label: 'Terminal',
    description: 'Developer style: code-editor tabs, command-line prompts, git log timeline and JSON stats.',
    mode: 'dark',
    font: 'mono',
    css: ['assets/css/terminal.css'],
    scripts: [],
    body: function (c) {
      var pages = C.enabledPages(c), p = c.profile;
      var fn = { about: about, resume: resume, portfolio: portfolio, blog: blog, contact: contact };
      return '<header class="tm-header" data-header><div class="tm-wrap tm-header-in">' +
        '<a href="#home" class="tm-logo"><span class="tm-ps">&gt;_</span>' + esc(slug((p.name || '').split(' ')[0])) + '<span class="tm-caret"></span></a>' +
        '<nav class="tm-nav" data-nav data-spy>' + pages.map(function (k) { return '<a href="#' + k + '">' + C.icon(k === 'portfolio' || k === 'blog' ? 'folder-outline' : 'document-outline') + esc(C.pageLabel(c, k)) + '</a>'; }).join('') + '</nav>' +
        '<div class="tm-actions">' + C.themeToggle(c, 'tm-icon-btn') +
        '<button class="tm-icon-btn tm-burger" data-nav-toggle aria-label="Menu" aria-expanded="false">' + C.icon('menu-outline') + '</button></div>' +
        '</div></header>' +
        '<main>' + hero(c, pages) + pages.map(function (k, i) { return fn[k](c, i + 1); }).join('') + '</main>' +
        '<footer class="tm-wrap tm-footer"><span><span class="tm-ps">$</span> exit 0</span><span>© <span data-year>' + C.year() + '</span> ' + esc(p.name) + (c.features.footerText ? ' · ' + esc(c.features.footerText) : '') + '</span></footer>';
    }
  };
  C.templates[T.id] = T;
  return T;
});
