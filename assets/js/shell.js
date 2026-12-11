/* Hacker Shell: matrix rain, boot sequence and a working command line */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var preview = root.hasAttribute('data-preview');
  var reduce = root.classList.contains('no-anim') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var data = {};
  try { data = JSON.parse(($('#pf-data') || {}).textContent || '{}'); } catch (e) { /* ignore */ }

  // ---------- boot sequence (once per visit) ----------
  var boot = $('[data-boot]');
  if (boot) {
    var seen = false;
    try { seen = sessionStorage.getItem('pf-booted') === '1'; } catch (e) { /* ignore */ }
    if (reduce || seen || preview) boot.remove();
    else {
      boot.classList.add('run');
      var done = function () { if (!boot.parentNode) return; boot.classList.add('done'); setTimeout(function () { boot.remove(); }, 500); try { sessionStorage.setItem('pf-booted', '1'); } catch (e) { /* ignore */ } };
      var t = setTimeout(done, 2600);
      ['click', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, function once() { clearTimeout(t); done(); window.removeEventListener(ev, once); }, { passive: true }); });
    }
  }

  // ---------- matrix rain ----------
  var canvas = $('[data-rain]'), rainOn = !reduce;
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d'), cols = [], fs = 16, w = 0, h = 0, raf = 0, last = 0;
    var chars = 'アカサタナハマヤラワ0123456789ABCDEF<>/{}[]=+*'.split('');
    var color = function () { return getComputedStyle(d.body).getPropertyValue('--rain').trim() || '#00ff88'; };
    var fade = function () { return getComputedStyle(d.body).getPropertyValue('--rain-fade').trim() || 'rgba(0,0,0,.08)'; };
    var size = function () {
      w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight;
      cols = Array.apply(null, Array(Math.ceil(w / fs))).map(function () { return Math.random() * -h / fs; });
    };
    var draw = function (t) {
      raf = requestAnimationFrame(draw);
      if (t - last < 55) return; last = t;
      ctx.fillStyle = fade(); ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color(); ctx.font = fs + 'px monospace';
      for (var i = 0; i < cols.length; i++) {
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * fs, cols[i] * fs);
        if (cols[i] * fs > h && Math.random() > .975) cols[i] = 0;
        cols[i] += 1;
      }
    };
    var start = function () { if (!raf && rainOn) raf = requestAnimationFrame(draw); };
    var stop = function () { cancelAnimationFrame(raf); raf = 0; };
    size(); window.addEventListener('resize', size);
    d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else start(); });
    start();
    window.pfRain = function (onOff) { rainOn = onOff == null ? !rainOn : onOff; if (rainOn) start(); else { stop(); ctx.clearRect(0, 0, w, h); } return rainOn; };
  }

  // ---------- interactive terminal ----------
  var out = $('[data-shell-out]'), form = $('[data-shell-form]'), input = $('[data-shell-input]');
  if (!out || !form) return;
  var history = [], hIdx = 0;
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var link = function (url, text) { return '<a href="' + e(url) + '" target="_blank" rel="noopener">' + e(text || url) + '</a>'; };
  var go = function (id) { var t = d.getElementById(id); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };

  function print(html, cls) {
    var p = d.createElement('div');
    p.className = 'sh-line' + (cls ? ' ' + cls : '');
    p.innerHTML = html;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  }
  function bar(v) { var f = Math.round(v / 5); return '█'.repeat(f) + '░'.repeat(20 - f); }

  var COMMANDS = {
    help: { d: 'list all commands', run: function () {
      Object.keys(COMMANDS).forEach(function (k) { if (!COMMANDS[k].hidden) print('<b class="sh-hl">' + k.padEnd(11, ' ').replace(/ /g, '&nbsp;') + '</b> ' + e(COMMANDS[k].d)); });
      print('<span class="sh-dim">tip: use Tab to autocomplete and ↑ ↓ for history</span>');
    } },
    whoami: { d: 'who is this?', run: function () { print('<b>' + e(data.name) + '</b> — ' + e(data.title)); if (data.tagline) print(e(data.tagline)); } },
    about: { d: 'read about me', run: function () { (data.about || []).forEach(function (p) { print(e(p)); }); go('about'); } },
    skills: { d: 'show skill levels', run: function () {
      (data.skills || []).forEach(function (s) { print(e(s.name).padEnd ? e(s.name) + '<br><span class="sh-hl">[' + bar(s.percent) + ']</span> ' + s.percent + '%' : ''); });
      if (!(data.skills || []).length) print('no skills listed');
    } },
    stack: { d: 'tools & technologies', run: function () { print((data.tools || []).map(function (t) { return '<span class="sh-chip">' + e(t) + '</span>'; }).join(' ') || 'empty'); } },
    experience: { d: 'work history', run: function () { (data.experience || []).forEach(function (x) { print('<span class="sh-dim">[' + e(x.period) + ']</span> <b>' + e(x.title) + '</b> @ ' + e(x.org)); }); go('resume'); } },
    education: { d: 'education', run: function () { (data.education || []).forEach(function (x) { print('<span class="sh-dim">[' + e(x.period) + ']</span> <b>' + e(x.title) + '</b> ' + (x.score ? '(' + e(x.score) + ') ' : '') + '— ' + e(x.school)); }); } },
    projects: { d: 'list projects · "projects 3" opens #3', run: function (args) {
      var list = data.projects || [];
      var n = parseInt(args[0], 10);
      if (n && list[n - 1]) { if (list[n - 1].url) { window.open(list[n - 1].url, '_blank', 'noopener'); print('opening ' + e(list[n - 1].title) + '…'); } else print('no link for that project'); return; }
      list.forEach(function (p, i) { print('<span class="sh-dim">' + String(i + 1).padStart(2, '0') + '</span> ' + (p.url ? link(p.url, p.title) : e(p.title)) + ' <span class="sh-dim">· ' + e(p.category) + '</span>'); });
      go('portfolio');
    } },
    blog: { d: 'latest articles', run: function () { (data.posts || []).forEach(function (p) { print('• ' + (p.url ? link(p.url, p.title) : e(p.title))); }); if (!(data.posts || []).length) print('no posts yet'); } },
    contact: { d: 'how to reach me', run: function () { (data.contacts || []).forEach(function (x) { print('<span class="sh-dim">' + e(x.label) + ':</span> ' + (x.link ? '<a href="' + e(x.link) + '">' + e(x.value) + '</a>' : e(x.value))); }); go('contact'); } },
    social: { d: 'social profiles', run: function () { (data.socials || []).forEach(function (s) { print('<span class="sh-dim">' + e(s.label) + ':</span> ' + link(s.url)); }); } },
    resume: { d: 'open my resume (PDF)', run: function () { if (data.resume) { window.open(data.resume, '_blank', 'noopener'); print('opening resume…'); } else print('resume not available'); } },
    hire: { d: 'start a project together', run: function () { print('<span class="sh-ok">✔ Excellent choice.</span> Opening the contact form…'); go('contact'); setTimeout(function () { var i = $('.sh-form input[name=fullname]'); if (i) i.focus({ preventScroll: true }); }, 700); } },
    goto: { d: 'jump to a section: goto resume', run: function (a) { var id = (a[0] || '').replace(/^\.\//, ''); if (d.getElementById(id)) { go(id); print('→ ' + e(id)); } else print('sections: ' + (data.pages || []).join(', ')); } },
    ls: { d: 'list sections', run: function () { print((data.pages || []).map(function (p) { return '<span class="sh-hl">' + e(p) + '/</span>'; }).join('&nbsp;&nbsp;')); } },
    theme: { d: 'switch light / dark', run: function () { var t = $('[data-theme-toggle]'); if (t) { t.click(); print('theme: ' + root.getAttribute('data-theme')); } else print('theme switching is off'); } },
    matrix: { d: 'toggle the code rain', run: function () { print('matrix rain: ' + (window.pfRain && window.pfRain() ? 'on' : 'off')); } },
    date: { d: 'current date & time', run: function () { print(e(new Date().toString())); } },
    echo: { d: 'print text', run: function (a) { print(e(a.join(' '))); } },
    history: { d: 'commands you typed', run: function () { history.forEach(function (h, i) { print('<span class="sh-dim">' + (i + 1) + '</span>  ' + e(h)); }); } },
    clear: { d: 'clear the screen', run: function () { out.innerHTML = ''; } },
    sudo: { d: '', hidden: true, run: function (a) { if (a.join(' ') === 'hire-me' || a[0] === 'hire') COMMANDS.hire.run(); else print('nice try 😄 — permission granted only for: sudo hire-me'); } },
    exit: { d: '', hidden: true, run: function () { print('there is no escape… try <b class="sh-hl">contact</b> instead.'); } },
    cd: { d: '', hidden: true, run: function (a) { COMMANDS.goto.run(a); } },
    cv: { d: '', hidden: true, run: function () { COMMANDS.resume.run(); } }
  };

  function exec(raw) {
    var line = String(raw || '').trim();
    print('<span class="sh-ps">guest:~$</span> ' + e(line), 'sh-echo');
    if (!line) return;
    history.push(line); hIdx = history.length;
    var parts = line.split(/\s+/), name = parts.shift().toLowerCase();
    var c = COMMANDS[name];
    if (c) c.run(parts);
    else print('command not found: ' + e(name) + ' — type <b class="sh-hl">help</b>', 'sh-err');
  }

  form.addEventListener('submit', function (ev) { ev.preventDefault(); exec(input.value); input.value = ''; });
  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'ArrowUp') { ev.preventDefault(); if (hIdx > 0) { hIdx--; input.value = history[hIdx]; } }
    else if (ev.key === 'ArrowDown') { ev.preventDefault(); if (hIdx < history.length - 1) { hIdx++; input.value = history[hIdx]; } else { hIdx = history.length; input.value = ''; } }
    else if (ev.key === 'Tab') {
      ev.preventDefault();
      var v = input.value.toLowerCase(), m = Object.keys(COMMANDS).filter(function (k) { return !COMMANDS[k].hidden && k.indexOf(v) === 0; });
      if (m.length === 1) input.value = m[0] + ' ';
      else if (m.length > 1) print(m.join('  '), 'sh-dim');
    }
  });
  $$('[data-shell-run]').forEach(function (b) { b.addEventListener('click', function () { exec(b.getAttribute('data-shell-run')); }); });
  $('[data-shell]').addEventListener('click', function (ev) { if (!ev.target.closest('a,button') && window.getSelection && !String(window.getSelection())) input.focus({ preventScroll: true }); });
})();
