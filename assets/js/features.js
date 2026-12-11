/* Features shared by every template */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, el) { return (el || d).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); };
  var preview = root.hasAttribute('data-preview');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animate = !root.classList.contains('no-anim') && !reduce;

  // ---------- light / dark toggle ----------
  $$('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      if (!preview) { try { localStorage.setItem('pf-theme', next); } catch (e) { /* private mode */ } }
    });
  });

  // ---------- toast ----------
  var toastEl = $('[data-toast]'), toastTimer;
  function toast(msg, isError) {
    if (!toastEl) return;
    $('[data-toast-text]', toastEl).textContent = msg;
    toastEl.classList.toggle('error', !!isError);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 4000);
  }
  window.pfToast = toast;

  // ---------- contact form ----------
  // Sends every message to /api/contact (Admin inbox + WhatsApp + optional email)
  // and to Web3Forms (email) when an access key is set. Success = either one delivered.
  // The result is shown inside the form, styled by the active template.
  var B = d.body;
  function postJson(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) { var e = new Error(j.error || j.message || 'HTTP ' + r.status); e.status = r.status; throw e; } return j; }); });
  }
  function settle(p) { return p.then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, e: e }; }); }

  function showResult(form, ok, text, who) {
    var old = $('.pf-sent', form); if (old) old.remove();
    var name = String(who || '').trim().split(/\s+/)[0].slice(0, 30);
    var box = d.createElement('div');
    box.className = 'pf-sent ' + (ok ? 'pf-sent-ok' : 'pf-sent-err');
    box.setAttribute('role', ok ? 'status' : 'alert');
    box.setAttribute('tabindex', '-1');
    var title = ok ? (B.getAttribute('data-sent-title') || 'Message sent!') : 'Not sent';
    var shape = /\btpl-(terminal|ide|shell|cyber|brutalist|swiss|blueprint)\b/.test(B.className) ? '<rect x="2" y="2" width="48" height="48" rx="5"/>' : '<circle cx="26" cy="26" r="24"/>';
    box.innerHTML =
      '<div class="pf-sent-icon" aria-hidden="true"><svg viewBox="0 0 52 52">' + shape +
      (ok ? '<path d="M15 27l7 7 15-16"/>' : '<path d="M18 18l16 16M34 18L18 34"/>') + '</svg></div>' +
      '<p class="pf-sent-code">' + (ok ? '&gt; POST /contact → 200 OK · message delivered' : '&gt; POST /contact → error · not delivered') + '</p>' +
      '<h3 class="pf-sent-title"></h3><p class="pf-sent-text"></p>' +
      '<button type="button" class="pf-sent-btn"></button>';
    $('.pf-sent-title', box).textContent = ok && name ? title.replace(/[!.\s]*$/, '') + ', ' + name + '!' : title;
    $('.pf-sent-text', box).textContent = text;
    var again = $('.pf-sent-btn', box);
    var fbtn = $('[data-form-btn]', form);
    if (fbtn) again.className = fbtn.className.replace(/\bpf-sending\b/, '') + ' pf-sent-btn';
    again.textContent = ok ? (B.getAttribute('data-sent-again') || 'Send another message') : 'Try again';
    again.addEventListener('click', function () {
      form.classList.remove('pf-is-sent'); box.remove();
      var first = $('[data-form-input]', form); if (first) first.focus();
    });
    form.style.setProperty('--pf-form-h', form.offsetHeight + 'px');
    form.appendChild(box);
    form.classList.add('pf-is-sent');
    requestAnimationFrame(function () { box.classList.add('in'); box.focus({ preventScroll: true }); });
    var r = form.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) form.scrollIntoView({ behavior: animate ? 'smooth' : 'auto', block: 'center' });
  }

  $$('[data-form]').forEach(function (form) {
    var btn = $('[data-form-btn]', form);
    var check = function () { if (btn) btn.disabled = !form.checkValidity(); };
    $$('[data-form-input]', form).forEach(function (i) { i.addEventListener('input', check); });
    check();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) return;
      var okText = form.dataset.success || 'Thanks! I’ll get back to you soon.';
      var errText = form.dataset.error || 'Something went wrong. Please try again.';
      if (preview) { showResult(form, true, okText + ' (Preview only: on your live site the message is really sent.)', ($('[name=fullname]', form) || {}).value); return; }
      var label = btn && $('span', btn), original = label ? label.textContent : '';
      if (btn) { btn.disabled = true; btn.classList.add('pf-sending'); }
      if (label) label.textContent = 'Sending...';
      var fd = new FormData(form);
      var data = { name: fd.get('fullname') || fd.get('name'), email: fd.get('email'), message: fd.get('message'), botcheck: fd.get('botcheck') ? 1 : '', page: location.href.split('#')[0], site: B.getAttribute('data-site-name') || '' };
      var key = String(fd.get('access_key') || '').trim();
      var jobs = [settle(postJson('/api/contact', data))];
      if (key && !data.botcheck) jobs.push(settle(fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw new Error(j.message); return j; }); })));
      Promise.all(jobs).then(function (res) {
        var ok = res.some(function (x) { return x.ok; });
        var limited = res[0] && !res[0].ok && res[0].e && res[0].e.status === 429;
        if (ok) form.reset();
        showResult(form, ok, ok ? okText : (limited ? res[0].e.message : errText), data.name);
      }).then(function () {
        if (btn) btn.classList.remove('pf-sending');
        if (label) label.textContent = original; check();
      });
    });
  });

  // ---------- scroll: progress bar, back to top, header state ----------
  var progress = $('[data-progress]'), toTop = $('[data-to-top]'), header = $('[data-header]');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || root.scrollTop;
    var max = (root.scrollHeight - window.innerHeight) || 1;
    if (progress) progress.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    if (toTop) toTop.classList.toggle('show', y > 600);
    if (header) header.classList.toggle('scrolled', y > 20);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' }); });

  // ---------- counters ----------
  function runCounter(el) {
    var raw = String(el.getAttribute('data-count'));
    var target = parseFloat(raw.replace(/[^\d.]/g, ''));
    if (isNaN(target) || !animate) return;
    var decimals = (raw.split('.')[1] || '').length;
    var start = null, dur = 1600;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step); else el.textContent = raw;
    }
    requestAnimationFrame(step);
  }

  // ---------- skill bars ----------
  function runSkill(el) {
    if (!animate) return;
    var w = el.getAttribute('data-skill') + '%';
    el.style.width = '0%';
    el.style.transition = 'width 1.4s cubic-bezier(.2,.7,.2,1)';
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.width = w; }); });
  }

  // ---------- reveal on scroll ----------
  var watched = $$('[data-reveal], [data-count], [data-skill]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.hasAttribute('data-reveal')) el.classList.add('in');
        if (el.hasAttribute('data-count')) runCounter(el);
        if (el.hasAttribute('data-skill')) runSkill(el);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    watched.forEach(function (el) { io.observe(el); });
    // Classic template: elements inside hidden tabs become visible later
    window.pfRewatch = function (scope) {
      $$('[data-reveal]:not(.in), [data-count], [data-skill]', scope).forEach(function (el) { io.unobserve(el); io.observe(el); });
    };
  } else {
    watched.forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- typed roles ----------
  $$('[data-typed]').forEach(function (el) {
    var words; try { words = JSON.parse(el.getAttribute('data-typed')); } catch (e) { return; }
    if (!words || words.length < 2 || !animate) return;
    var i = 0, ch = words[0].length, deleting = true;
    setTimeout(function tick() {
      var w = words[i];
      if (deleting) {
        ch--;
        if (ch <= 0) { deleting = false; i = (i + 1) % words.length; }
      } else {
        ch++;
        if (ch >= words[i].length) { deleting = true; el.textContent = words[i]; return setTimeout(tick, 1800); }
      }
      el.textContent = words[i].slice(0, Math.max(0, ch)) || '​';
      setTimeout(tick, deleting ? 40 : 75);
    }, 2200);
  });

  // ---------- one-page templates: mobile menu, active link, smooth scroll ----------
  var nav = $('[data-nav]');
  var navToggle = $('[data-nav-toggle]');
  if (nav && navToggle) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open);
      d.body.classList.toggle('pf-nav-open', open);
    });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); d.body.classList.remove('pf-nav-open'); navToggle.setAttribute('aria-expanded', 'false'); });
    });
  }
  var spyLinks = $$('[data-spy] a[href^="#"]');
  if (spyLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    spyLinks.forEach(function (a) { var s = d.getElementById(a.getAttribute('href').slice(1)); if (s) (map[s.id] = map[s.id] || []).push(a); });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          spyLinks.forEach(function (a) { a.classList.remove('active'); });
          map[en.target.id].forEach(function (a) { a.classList.add('active'); });
          d.dispatchEvent(new CustomEvent('pf:section', { detail: en.target.id }));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { spy.observe(d.getElementById(id)); });
  }

  // ---------- clean URLs: smooth-scroll to sections without adding #section to the address ----------
  function scrollToId(id, smooth) {
    var t = id && d.getElementById(id);
    if (!t) return false;
    t.scrollIntoView({ behavior: smooth && animate ? 'smooth' : 'auto', block: 'start' });
    return true;
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) { e.preventDefault(); window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' }); return; }
    if (scrollToId(id, true)) e.preventDefault();
  });
  if (location.hash && !preview) {
    var startId = decodeURIComponent(location.hash.slice(1));
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    if (!window.portfolioShowPage) window.addEventListener('load', function () { scrollToId(startId, false); });
  }

  // ---------- project filter (one-page templates) ----------
  $$('[data-pf-filters]').forEach(function (bar) {
    var scope = bar.closest('section') || d;
    var items = $$('[data-pf-item]', scope);
    $$('[data-pf-filter]', bar).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = btn.getAttribute('data-pf-filter');
        $$('[data-pf-filter]', bar).forEach(function (b) { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
        items.forEach(function (it) {
          var show = v === 'all' || it.getAttribute('data-cat') === v;
          it.classList.toggle('pf-hidden', !show);
        });
      });
    });
  });

  // ---------- expandable text ----------
  $$('[data-expand]').forEach(function (btn) {
    var box = btn.previousElementSibling;
    if (!box) return;
    // hide button if text is short
    requestAnimationFrame(function () { if (box.scrollHeight <= box.clientHeight + 4) btn.hidden = true; });
    btn.addEventListener('click', function () {
      var open = box.classList.toggle('open');
      btn.textContent = open ? btn.getAttribute('data-less') : btn.getAttribute('data-more');
    });
  });

  // ---------- image that follows the cursor (Editorial project list) ----------
  var follow = $('[data-follow-img]');
  if (follow && window.matchMedia && matchMedia('(hover: hover) and (min-width: 900px)').matches) {
    var img = $('img', follow);
    $$('[data-follow-src]').forEach(function (row) {
      row.addEventListener('mouseenter', function () { img.src = row.getAttribute('data-follow-src'); follow.classList.add('show'); });
      row.addEventListener('mouseleave', function () { follow.classList.remove('show'); });
      row.addEventListener('mousemove', function (e) { follow.style.transform = 'translate(' + (e.clientX + 24) + 'px,' + (e.clientY - 110) + 'px)'; });
    });
  }

  // ---------- spotlight on cards (Bento / Aurora) ----------
  $$('[data-spotlight]').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // ---------- live local clock (Bento) ----------
  $$('[data-clock]').forEach(function (el) {
    var tz = el.getAttribute('data-tz') || undefined;
    function tick() {
      try { el.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: tz }); }
      catch (e) { el.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    }
    tick(); setInterval(tick, 15000);
  });

  // ---------- 3D tilt cards [data-tilt] and magnetic buttons [data-magnetic] ----------
  if (animate && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  // footer year
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
