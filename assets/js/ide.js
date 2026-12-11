/* IDE template: code typing, command palette (Ctrl/Cmd+K), breadcrumbs, status bar, copy email */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var reduce = root.classList.contains('no-anim') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var data = {};
  try { data = JSON.parse(($('#pf-data') || {}).textContent || '{}'); } catch (e) { /* ignore */ }

  // ---------- code that types itself ----------
  $$('[data-typecode]').forEach(function (code) {
    if (reduce) return;
    var tokens = [];
    Array.prototype.forEach.call(code.childNodes, function (n) {
      if (n.nodeType === 3) tokens.push({ cls: null, text: n.textContent });
      else tokens.push({ cls: n.className, text: n.textContent, tag: n.tagName });
    });
    var total = tokens.reduce(function (a, t) { return a + t.text.length; }, 0);
    code.textContent = '';
    code.style.minHeight = '1em';
    var caret = d.createElement('span'); caret.className = 'ide-caret-blink';
    var ti = 0, ci = 0, cur = null, typed = 0;
    function step() {
      var n = 3;
      while (n-- > 0 && ti < tokens.length) {
        var t = tokens[ti];
        if (!cur) { cur = t.cls ? d.createElement('span') : d.createTextNode(''); if (t.cls) cur.className = t.cls; code.insertBefore(cur, caret); }
        if (t.cls) cur.textContent += t.text[ci]; else cur.textContent += t.text[ci];
        ci++; typed++;
        if (ci >= t.text.length) { ti++; ci = 0; cur = null; }
      }
      if (ti < tokens.length) setTimeout(step, 14);
    }
    code.appendChild(caret);
    var started = false;
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting && !started) { started = true; setTimeout(step, 450); io.disconnect(); } });
    io.observe(code);
    code.setAttribute('aria-label', total + ' characters of code');
  });

  // ---------- breadcrumb + tab title follow the section on screen ----------
  var crumb = $('[data-crumb]');
  d.addEventListener('pf:section', function (e) {
    var link = $('.ide-explorer a[href="#' + e.detail + '"]');
    if (crumb && link) crumb.textContent = link.getAttribute('data-file') || e.detail;
    var tab = $('.ide-tabs a[href="#' + e.detail + '"]');
    if (tab && tab.scrollIntoView) { var bar = tab.parentElement; bar.scrollTo({ left: tab.offsetLeft - 40, behavior: 'smooth' }); }
  });

  // ---------- status bar Ln / Col ----------
  var lncol = $('[data-lncol]'), col = 1;
  function upd() { if (lncol) lncol.textContent = 'Ln ' + (Math.round(window.scrollY / 22) + 1) + ', Col ' + col; }
  window.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('pointermove', function (e) { col = Math.max(1, Math.round(e.clientX / 9)); upd(); }, { passive: true });

  // ---------- copy email ----------
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy');
      var done = function () { if (window.pfToast) window.pfToast('Copied ' + t); var s = $('span', b); if (s) { s.textContent = 'Copied!'; setTimeout(function () { s.textContent = 'Copy email'; }, 1800); } };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, done); else done();
    });
  });

  // ---------- command palette ----------
  var pal = $('[data-palette]'), input = $('[data-palette-input]'), ul = $('[data-palette-list]');
  if (!pal) return;
  var items = [];
  $$('.ide-explorer a[href^="#"]').forEach(function (a) {
    items.push({ group: 'Go to file', label: a.getAttribute('data-file'), icon: 'document-text-outline', run: function () { var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } });
  });
  (data.projects || []).forEach(function (p) {
    if (p.url) items.push({ group: 'Open project', label: p.title, hint: p.category, icon: 'globe-outline', run: function () { window.open(p.url, '_blank', 'noopener'); } });
  });
  (data.posts || []).forEach(function (p) {
    if (p.url) items.push({ group: 'Read article', label: p.title, icon: 'newspaper-outline', run: function () { window.open(p.url, '_blank', 'noopener'); } });
  });
  var toggle = $('[data-theme-toggle]');
  if (toggle) items.push({ group: 'Action', label: 'Toggle light / dark theme', icon: 'contrast-outline', run: function () { toggle.click(); } });
  if (data.resume) items.push({ group: 'Action', label: 'Download resume (PDF)', icon: 'download-outline', run: function () { window.open(data.resume, '_blank', 'noopener'); } });
  (data.contacts || []).forEach(function (x) {
    if (x.link) items.push({ group: 'Contact', label: x.label + ': ' + x.value, icon: /mail/.test(x.link) ? 'mail-outline' : 'call-outline', run: function () { location.href = x.link; } });
  });
  (data.socials || []).forEach(function (s) {
    if (/^https?:/.test(s.url || '')) items.push({ group: 'Social', label: s.label, icon: 'link-outline', run: function () { window.open(s.url, '_blank', 'noopener'); } });
  });

  var shown = [], sel = 0, lastFocus = null;
  function render() {
    var q = input.value.trim().toLowerCase();
    shown = items.filter(function (it) { return !q || (it.label + ' ' + (it.hint || '') + ' ' + it.group).toLowerCase().indexOf(q) > -1; }).slice(0, 40);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    ul.innerHTML = shown.length ? '' : '<li class="ide-pal-empty">No results</li>';
    var group = '';
    shown.forEach(function (it, i) {
      if (it.group !== group) { group = it.group; var g = d.createElement('li'); g.className = 'ide-pal-group'; g.textContent = group; ul.appendChild(g); }
      var li = d.createElement('li');
      li.className = 'ide-pal-item' + (i === sel ? ' sel' : '');
      li.setAttribute('role', 'option');
      li.innerHTML = '<ion-icon name="' + it.icon + '"></ion-icon><span></span>' + (it.hint ? '<small></small>' : '');
      li.querySelector('span').textContent = it.label;
      if (it.hint) li.querySelector('small').textContent = it.hint;
      li.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
      li.addEventListener('click', function () { choose(i); });
      ul.appendChild(li);
    });
  }
  function mark() {
    $$('.ide-pal-item', ul).forEach(function (li, i) { li.classList.toggle('sel', i === sel); if (i === sel) li.scrollIntoView({ block: 'nearest' }); });
  }
  function open() { lastFocus = d.activeElement; pal.hidden = false; input.value = ''; sel = 0; render(); setTimeout(function () { input.focus(); }, 10); d.body.style.overflow = 'hidden'; }
  function close() { pal.hidden = true; d.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function choose(i) { var it = shown[i]; close(); if (it) setTimeout(it.run, 30); }

  $$('[data-palette-open]').forEach(function (b) { b.addEventListener('click', open); });
  pal.addEventListener('click', function (e) { if (e.target === pal) close(); });
  input.addEventListener('input', function () { sel = 0; render(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(sel); }
    else if (e.key === 'Escape') { close(); }
  });
  d.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (pal.hidden) open(); else close(); }
    else if (e.key === 'Escape' && !pal.hidden) close();
  });
})();
