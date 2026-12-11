(function () {
  'use strict';

  var R = window.PortfolioRender;
  var SCHEMA = window.ADMIN_SCHEMA;
  var DRAFT_KEY = 'portfolio-admin-draft';
  var MAX_REQUEST = 3300000; // keep each publish request under Vercel's 4.5 MB body limit

  var state = {
    token: store('get', 'token'),
    status: null,
    content: null,
    savedJson: '',
    pending: {},   // new uploads not yet published: path -> dataURL
    shown: {},     // uploads to show in preview/thumbnails until the live site has them
    tab: 'design',
    lastPage: 'about',
    open: {},      // which list items are expanded
    previewOn: window.innerWidth > 1100,
    inbox: { messages: [], unread: 0, channels: null, loaded: false, filter: 'all', open: {}, error: null, seen: null }
  };

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var siteBase = new URL('../', location.href).href;

  // ---------------- helpers ----------------
  function store(op, k, v) {
    try {
      if (op === 'get') return sessionStorage.getItem('pa-' + k);
      if (op === 'set') sessionStorage.setItem('pa-' + k, v);
      if (op === 'del') sessionStorage.removeItem('pa-' + k);
    } catch (e) { return null; }
  }
  function local(op, k, v) {
    try {
      if (op === 'get') return localStorage.getItem(k);
      if (op === 'set') localStorage.setItem(k, v);
      if (op === 'del') localStorage.removeItem(k);
    } catch (e) { return null; }
  }

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (k in n && typeof v !== 'string') n[k] = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    (children || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function icon(name) { return el('ion-icon', { name: name }); }

  var toastTimer;
  function toast(msg, kind, ms) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'toast show ' + (kind || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = 'toast'; }, ms || 3500);
  }

  function api(path, opts) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    if (state.token) headers.Authorization = 'Bearer ' + state.token;
    return fetch('/api/' + path, { method: opts.method || 'GET', headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (res.status === 401 && path !== 'login') { logout(); throw new Error('Session expired, please log in again.'); }
          if (!res.ok) { var e = new Error(data.error || ('Request failed (' + res.status + ')')); e.status = res.status; throw e; }
          return data;
        });
      });
  }

  function imgUrl(p) {
    if (!p) return '';
    if (state.shown[p]) return state.shown[p];
    var a = R.asset(p);
    return a.indexOf('./') === 0 ? siteBase + a.slice(2) : a;
  }

  function slug(name) {
    return String(name || 'file').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'file';
  }

  function json() { return JSON.stringify(state.content); }
  function isDirty() { return json() !== state.savedJson || Object.keys(usedPending()).length > 0; }
  function usedPending() {
    var j = json(), out = {};
    Object.keys(state.pending).forEach(function (p) { if (j.indexOf(p) !== -1) out[p] = state.pending[p]; });
    return out;
  }

  // ---------------- boot / login ----------------
  function boot() {
    fetch('/api/status').then(function (r) {
      if (!r.ok) throw new Error('status ' + r.status);
      return r.json();
    }).then(function (s) {
      state.status = s;
      if (!s.passwordSet) return showSetup();
      if (state.token) return startApp();
      showLogin();
    }).catch(function () {
      showLogin('The admin API could not be reached. Make sure the "api" folder and vercel.json are deployed with the site (see README), or run "npm run dev" locally.');
    });
  }

  function showLogin(err) {
    $('#app').hidden = true;
    $('#login').hidden = false;
    var e = $('#loginError');
    e.hidden = !err; e.textContent = err || '';
    setTimeout(function () { $('#password').focus(); }, 50);
  }

  function showSetup() {
    showLogin();
    $('#password').hidden = true;
    $('#loginBtn').hidden = true;
    var box = $('#setupBox');
    box.hidden = false;
    box.innerHTML = '<strong>One-time setup needed</strong><ol>' +
      '<li>Open your project on <a href="https://vercel.com/dashboard" target="_blank" rel="noopener">vercel.com</a> → <b>Settings → Environment Variables</b>.</li>' +
      '<li>Add <code>ADMIN_PASSWORD</code> with a strong password.</li>' +
      '<li>To publish from here, also add <code>GITHUB_TOKEN</code> and <code>GITHUB_REPO</code> (see README).</li>' +
      '<li>Go to <b>Deployments</b> → ⋯ → <b>Redeploy</b>, then reload this page.</li></ol>';
  }

  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('#loginBtn');
    btn.disabled = true; btn.textContent = 'Checking...';
    api('login', { method: 'POST', body: { password: $('#password').value } })
      .then(function (d) {
        state.token = d.token; store('set', 'token', d.token);
        $('#password').value = '';
        startApp();
      })
      .catch(function (err) { showLogin(err.message); })
      .finally(function () { btn.disabled = false; btn.textContent = 'Log in'; });
  });

  function logout() {
    state.token = null; store('del', 'token');
    showLogin();
  }

  function startApp() {
    api('content').catch(function () {
      return fetch(siteBase + 'content.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) { return { content: c }; });
    }).then(function (d) {
      state.content = R.normalize(d.content);
      // GitHub can take a moment to return the newest file; prefer what we just published
      try {
        var lp = JSON.parse(local('get', 'portfolio-admin-published') || 'null');
        if (lp && Date.now() - lp.at < 5 * 60 * 1000) state.content = R.normalize(JSON.parse(lp.json));
      } catch (e) { /* ignore */ }
      state.savedJson = json();
      $('#login').hidden = true;
      $('#app').hidden = false;
      setupChrome();
      checkDraft();
      renderTabs();
      renderEditor();
      refreshPreview(true);
      updateSaved();
    }).catch(function (err) {
      showLogin('Could not load your content: ' + err.message);
    });
  }

  // ---------------- chrome ----------------
  var chromeReady = false;
  function setupChrome() {
    var s = state.status || {};
    var pill = $('#modePill');
    var banner = $('#banner');
    if (s.mode === 'github') {
      pill.textContent = 'Connected: ' + s.repo + ' (' + s.branch + ')';
      pill.className = 'pill ok';
    } else if (s.mode === 'local') {
      pill.textContent = 'Local mode: saves to your files';
      pill.className = 'pill ok';
    } else {
      pill.textContent = 'Publishing not set up';
      pill.className = 'pill warn';
      banner.hidden = false;
      banner.innerHTML = '';
      banner.appendChild(el('span', { html: '<b>Publishing is not connected yet.</b> You can edit and preview, then use <b>Backup & Tools → Download content.json</b>, or connect GitHub so <b>Publish</b> updates the live site directly.' }));
      banner.appendChild(el('button', { class: 'btn small', text: 'How to connect', onclick: function () { switchTab('tools'); } }));
    }
    if (chromeReady) return;
    chromeReady = true;

    $('#publishBtn').addEventListener('click', publish);
    $('#inboxBtn').addEventListener('click', function () { switchTab('inbox'); });
    loadInbox(true);
    setInterval(function () { if (!document.hidden) loadInbox(); }, 45000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loadInbox(); });
    $('#logoutBtn').addEventListener('click', function () {
      if (isDirty() && !confirm('You have unpublished changes. They are kept as a draft in this browser. Log out?')) return;
      logout();
    });
    $('#previewBtn').addEventListener('click', function () {
      if (window.innerWidth <= 1100) { $('.layout').classList.add('show-preview'); refreshPreview(true); return; }
      state.previewOn = !state.previewOn; applyPreviewVisibility(); if (state.previewOn) refreshPreview(true);
    });
    $('#closePreview').addEventListener('click', function () { $('.layout').classList.remove('show-preview'); });
    $('#menuBtn').addEventListener('click', function () { $('#tabs').classList.toggle('open'); });
    document.querySelectorAll('.seg').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.seg').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        $('#frame').style.width = b.dataset.width;
      });
    });
    window.addEventListener('beforeunload', function (e) {
      if (state.content && isDirty()) { e.preventDefault(); e.returnValue = ''; }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); publish(); }
    });
    applyPreviewVisibility();
  }

  function applyPreviewVisibility() {
    $('.layout').classList.toggle('no-preview', !state.previewOn);
    $('#previewBtn').classList.toggle('primary', false);
  }

  function updateSaved() {
    var s = $('#savedState');
    var d = isDirty();
    s.textContent = d ? '● Unpublished changes' : 'All changes published';
    s.classList.toggle('dirty', d);
    $('#publishBtn').disabled = !d;
  }

  // ---------------- drafts ----------------
  var draftTimer;
  function saveDraft() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () {
      if (json() === state.savedJson) local('del', DRAFT_KEY);
      else local('set', DRAFT_KEY, JSON.stringify({ at: Date.now(), json: json() }));
    }, 600);
  }

  function checkDraft() {
    var raw = local('get', DRAFT_KEY);
    if (!raw) return;
    var d; try { d = JSON.parse(raw); } catch (e) { return; }
    if (!d || !d.json || d.json === state.savedJson) { local('del', DRAFT_KEY); return; }
    var banner = $('#banner');
    banner.hidden = false;
    banner.innerHTML = '';
    banner.appendChild(el('span', { html: '<b>You have unpublished edits</b> from ' + new Date(d.at).toLocaleString() + '. Images uploaded in that session need to be uploaded again.' }));
    banner.appendChild(el('button', { class: 'btn small primary', text: 'Restore them', onclick: function () {
      state.content = R.normalize(JSON.parse(d.json)); banner.hidden = true; renderEditor(); refreshPreview(); updateSaved();
    }}));
    banner.appendChild(el('button', { class: 'btn small', text: 'Discard', onclick: function () { local('del', DRAFT_KEY); banner.hidden = true; setupChrome(); } }));
  }

  // ---------------- change handling ----------------
  function changed(structural) {
    if (structural) renderEditor(true);
    updateSaved();
    saveDraft();
    refreshPreview();
  }

  // ---------------- tabs ----------------
  function renderTabs() {
    var nav = $('#tabs');
    nav.innerHTML = '';
    SCHEMA.forEach(function (t) {
      var badge = t.id === 'inbox' && state.inbox.unread ? el('span', { class: 'tab-badge', text: String(state.inbox.unread > 99 ? '99+' : state.inbox.unread) }) : null;
      nav.appendChild(el('button', { class: 'tab' + (t.id === state.tab ? ' active' : ''), onclick: function () { switchTab(t.id); } }, [icon(t.icon), t.label, badge]));
    });
  }

  function switchTab(id) {
    state.tab = id;
    $('#tabs').classList.remove('open');
    renderTabs();
    renderEditor();
    var t = tabDef();
    if (t.page) { state.lastPage = t.page; showPreviewPage(true); }
  }
  function tabDef() { return SCHEMA.filter(function (t) { return t.id === state.tab; })[0] || SCHEMA[0]; }

  // ---------------- editor ----------------
  function renderEditor(keepScroll) {
    var ed = $('#editor');
    var y = ed.scrollTop;
    ed.innerHTML = '';
    var t = tabDef();
    var inner = el('div', { class: 'editor-inner' });
    inner.appendChild(el('h2', { text: t.label }));
    if (t.intro) inner.appendChild(el('p', { class: 'intro', text: t.intro }));
    if (t.page && t.id !== 'profile' && !pageOn(t.page)) {
      inner.appendChild(el('div', { class: 'hidden-note' }, [
        icon('eye-off-outline'),
        el('span', { html: '<b>This section is hidden on your site.</b> Visitors can’t see it and it’s not in the menu.' }),
        el('button', { class: 'btn small primary', type: 'button', onclick: function () {
          state.content.pages[t.page] = state.content.pages[t.page] || { label: t.label };
          state.content.pages[t.page].enabled = true;
          changed(true);
          toast(t.label + ' is now shown. Click Publish to put it live.', 'ok', 5000);
        }}, [icon('eye-outline'), 'Show it on my site'])
      ]));
    }
    if (t.custom === 'inbox') renderInbox(inner);
    else if (t.custom === 'tools') renderTools(inner);
    else if (t.custom === 'design') renderDesign(inner);
    else renderFields(t.fields, state.content, inner, t.id);
    ed.appendChild(inner);
    autosizeAll(ed);
    if (keepScroll) ed.scrollTop = y; else ed.scrollTop = 0;
    refreshDatalists();
  }

  function autosize(ta) {
    if (!ta.offsetParent) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight + 2, 520) + 'px';
  }
  function autosizeAll(root) { root.querySelectorAll('textarea').forEach(autosize); }
  document.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') autosize(e.target); });

  function pageOn(k) { var p = (state.content.pages || {})[k]; return !p || p.enabled !== false; }

  function renderFields(fields, obj, container, path) {
    fields.forEach(function (f) {
      var p = path + '.' + f.key;
      if (f.type === 'object') {
        if (obj[f.key] == null || typeof obj[f.key] !== 'object') obj[f.key] = {};
        var child = obj[f.key];
        if (f.inline) return container.appendChild(inlineRow(f, child, p));
        if (f.section) return container.appendChild(sectionCard(f, child, p));
        return renderFields(f.fields, child, container, p);
      }
      if (f.type === 'list') return container.appendChild(listField(f, obj, p));
      if (f.type === 'strings') return container.appendChild(stringsField(f, obj, p));
      container.appendChild(field(f, obj, p));
    });
  }

  function sectionCard(f, obj, path) {
    var toggleField = f.fields.filter(function (x) { return x.key === 'enabled'; })[0];
    var rest = f.fields.filter(function (x) { return x.key !== 'enabled'; });
    var card = el('div', { class: 'section-card' + (toggleField && obj.enabled === false ? ' off' : '') });
    var head = el('div', { class: 'section-head' }, [el('span', { class: 'spacer', text: f.label })]);
    if (toggleField) {
      head.appendChild(toggle(obj, 'enabled', obj.enabled !== false ? 'Shown' : 'Hidden', function (v, lbl) {
        lbl.textContent = v ? 'Shown' : 'Hidden';
        card.classList.toggle('off', !v);
      }));
    }
    card.appendChild(head);
    var body = el('div', { class: 'section-body' });
    renderFields(rest, obj, body, path);
    card.appendChild(body);
    return card;
  }

  function inlineRow(f, obj, path) {
    var row = el('div', { class: 'inline-row' }, [el('div', { class: 'name', text: f.label })]);
    f.fields.forEach(function (x) {
      if (x.type === 'toggle') {
        row.classList.toggle('off', obj[x.key] === false);
        row.appendChild(el('div', { class: 'field' }, [toggle(obj, x.key, obj[x.key] !== false ? 'Shown' : 'Hidden', function (v, lbl) {
          lbl.textContent = v ? 'Shown' : 'Hidden';
          row.classList.toggle('off', !v);
        })]));
      }
      else row.appendChild(field(x, obj, path + '.' + x.key));
    });
    return row;
  }

  function toggle(obj, key, text, after) {
    var input = el('input', { type: 'checkbox' });
    input.checked = obj[key] !== false;
    var lbl = el('span', { class: 'muted', text: text });
    input.addEventListener('change', function () {
      obj[key] = input.checked;
      if (after) after(input.checked, lbl);
      changed(false);
    });
    return el('label', { class: 'toggle' }, [input, el('span', { class: 'track' }), lbl]);
  }

  function richHint() {
    return el('div', { class: 'hint-rich', html: '<code>**bold**</code> · <code>*italic*</code> · <code>[link text](https://...)</code> · new line = line break' });
  }

  function field(f, obj, path) {
    var wrap = el('div', { class: 'field' });
    var id = 'f' + path.replace(/[^a-z0-9]/gi, '_');
    if (f.type !== 'toggle') wrap.appendChild(el('label', { for: id, text: f.label }));
    var val = obj[f.key];
    var set = function (v) { obj[f.key] = v; changed(false); };
    var input;

    switch (f.type) {
      case 'textarea':
        input = el('textarea', { id: id, rows: f.rows || 4, placeholder: f.placeholder || '' });
        input.value = val == null ? '' : val;
        input.addEventListener('input', function () { set(input.value); });
        wrap.appendChild(input);
        if (f.rich) wrap.appendChild(richHint());
        break;

      case 'toggle':
        wrap.appendChild(toggle(obj, f.key, f.label));
        break;

      case 'number':
        input = el('input', { id: id, type: 'number' });
        input.value = val == null ? '' : val;
        input.addEventListener('input', function () { set(input.value === '' ? '' : Number(input.value)); });
        wrap.appendChild(input);
        break;

      case 'percent':
        input = el('input', { id: id, type: 'range', min: 0, max: 100, step: 5 });
        input.value = Number(val) || 0;
        var out = el('output', { text: (Number(val) || 0) + '%' });
        input.addEventListener('input', function () { out.textContent = input.value + '%'; set(Number(input.value)); });
        wrap.appendChild(el('div', { class: 'percent' }, [input, out]));
        break;

      case 'color':
        var picker = el('input', { type: 'color' });
        var txt = el('input', { id: id, type: 'text', placeholder: '#ffdb70' });
        picker.value = /^#[0-9a-f]{6}$/i.test(val) ? val : '#ffdb70';
        txt.value = val || '';
        picker.addEventListener('input', function () { txt.value = picker.value; set(picker.value); });
        txt.addEventListener('input', function () { if (/^#[0-9a-f]{6}$/i.test(txt.value)) picker.value = txt.value; set(txt.value); });
        var reset = el('button', { class: 'btn small ghost', type: 'button', text: 'Default', onclick: function () { txt.value = '#ffdb70'; picker.value = '#ffdb70'; set('#ffdb70'); } });
        wrap.appendChild(el('div', { class: 'color-row' }, [picker, txt, reset]));
        break;

      case 'icon':
        var prev = el('div', { class: 'icon-preview' }, [icon(val || 'help-outline')]);
        input = el('input', { id: id, type: 'text', placeholder: 'mail-outline' });
        input.value = val || '';
        input.addEventListener('input', function () { prev.firstChild.setAttribute('name', input.value.trim() || 'help-outline'); set(input.value.trim()); });
        wrap.appendChild(el('div', { class: 'icon-row' }, [prev, input,
          el('a', { class: 'btn small ghost', href: 'https://ionic.io/ionicons', target: '_blank', rel: 'noopener', text: 'Browse icons' })]));
        break;

      case 'image':
      case 'file':
        wrap.appendChild(mediaField(f, obj, id));
        break;

      case 'tags':
        input = el('input', { id: id, type: 'text', placeholder: f.placeholder || 'One, Two, Three' });
        input.value = Array.isArray(val) ? val.join(', ') : (val || '');
        input.addEventListener('input', function () {
          set(input.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean));
        });
        wrap.appendChild(input);
        break;

      case 'select':
        input = el('select', { id: id });
        (f.options || []).forEach(function (o) {
          var opt = el('option', { value: o[0], text: o[1] });
          if (String(val) === String(o[0])) opt.selected = true;
          input.appendChild(opt);
        });
        if (val && !(f.options || []).some(function (o) { return o[0] === val; })) input.appendChild(el('option', { value: val, text: val, selected: true }));
        input.addEventListener('change', function () { set(input.value); });
        wrap.appendChild(input);
        break;

      case 'date':
        input = el('input', { id: id, type: 'date' });
        input.value = val || '';
        input.addEventListener('input', function () { set(input.value); });
        wrap.appendChild(input);
        break;

      default: // text, url
        input = el('input', { id: id, type: f.type === 'url' ? 'url' : 'text', placeholder: f.placeholder || '' });
        input.value = val == null ? '' : val;
        if (f.datalist) input.setAttribute('list', 'dl-' + f.datalist);
        input.addEventListener('input', function () { set(input.value); });
        wrap.appendChild(input);
    }
    if (f.help) wrap.appendChild(el('div', { class: 'help', text: f.help }));
    return wrap;
  }

  function mediaField(f, obj, id) {
    var isImg = f.type === 'image';
    var pic = el('div', { class: 'pic' + (isImg ? '' : ' file') });
    var pathInput = el('input', { id: id, type: 'text', placeholder: isImg ? 'assets/images/photo.png or https://...' : 'assets/resume.pdf' });
    var note = el('span', { class: 'badge-new' });
    var paint = function () {
      var v = obj[f.key] || '';
      pathInput.value = v;
      note.textContent = state.pending[v] ? 'New — will upload when you publish' : '';
      if (isImg) {
        pic.style.backgroundImage = v ? 'url("' + imgUrl(v).replace(/"/g, '%22') + '")' : '';
        pic.innerHTML = v ? '' : '<ion-icon name="image-outline"></ion-icon>';
      } else {
        pic.innerHTML = '<ion-icon name="document-outline"></ion-icon>';
      }
    };
    pathInput.addEventListener('change', function () { obj[f.key] = pathInput.value.trim(); paint(); changed(false); });

    var uploadBtn = el('button', { class: 'btn small', type: 'button', onclick: function () {
      pickFile(f.accept || 'image/*').then(function (file) {
        if (!file) return;
        uploadBtn.disabled = true;
        return prepareUpload(file, f).then(function (res) {
          state.pending[res.path] = res.dataUrl;
          state.shown[res.path] = res.dataUrl;
          obj[f.key] = res.path;
          paint();
          changed(false);
          refreshListThumbs();
          toast('Added. Click Publish to put it live.', 'ok');
        });
      }).catch(function (err) { toast(err.message, 'error', 6000); })
        .finally(function () { uploadBtn.disabled = false; });
    }}, [icon('cloud-upload-outline'), 'Upload']);

    var openBtn = el('button', { class: 'btn small ghost', type: 'button', onclick: function () {
      var v = obj[f.key]; if (!v) return;
      var url = imgUrl(v);
      if (url.indexOf('data:') === 0) { var w = window.open(); if (w) w.document.write('<iframe src="' + url + '" style="border:0;width:100%;height:100%"></iframe>'); }
      else window.open(url, '_blank');
    }}, ['Open']);

    var clearBtn = el('button', { class: 'btn small ghost danger', type: 'button', text: 'Remove', onclick: function () { obj[f.key] = ''; paint(); changed(false); } });

    paint();
    return el('div', { class: 'media' }, [pic, el('div', { class: 'meta' }, [
      el('div', { class: 'btns' }, [uploadBtn, openBtn, clearBtn]), pathInput, note
    ])]);
  }

  function pickFile(accept) {
    return new Promise(function (resolve) {
      var p = $('#filePicker');
      p.value = '';
      p.accept = accept;
      p.onchange = function () { resolve(p.files && p.files[0]); };
      p.click();
    });
  }

  function readDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = function () { reject(new Error('Could not read the file')); };
      r.readAsDataURL(file);
    });
  }

  function prepareUpload(file, f) {
    var base = slug(file.name) + '-' + Date.now().toString(36).slice(-5);
    var type = file.type || '';
    if (f.type === 'file') {
      if (type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) return Promise.reject(new Error('Please choose a PDF file.'));
      if (file.size > 3 * 1024 * 1024) return Promise.reject(new Error('PDF is larger than 3 MB. Please compress it (e.g. ilovepdf.com) and try again.'));
      return readDataUrl(file).then(function (d) { return { path: 'assets/uploads/' + base + '.pdf', dataUrl: d.replace(/^data:[^;]*;/, 'data:application/pdf;') }; });
    }
    if (!/^image\//.test(type)) return Promise.reject(new Error('Please choose an image file.'));
    var raw = /svg|x-icon|vnd\.microsoft\.icon|gif/.test(type) || (f.noResize && file.size < 400 * 1024);
    if (raw) {
      if (file.size > 2 * 1024 * 1024) return Promise.reject(new Error('That file is over 2 MB.'));
      var ext = type.indexOf('svg') > -1 ? 'svg' : type.indexOf('gif') > -1 ? 'gif' : /icon/.test(type) ? 'ico' : (file.name.split('.').pop() || 'png').toLowerCase();
      return readDataUrl(file).then(function (d) { return { path: 'assets/uploads/' + base + '.' + ext, dataUrl: d }; });
    }
    var max = f.maxSize || 1600;
    return readDataUrl(file).then(function (d) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () {
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          var out = c.toDataURL('image/webp', 0.85), ext = 'webp';
          if (out.indexOf('data:image/webp') !== 0) { out = c.toDataURL('image/jpeg', 0.85); ext = 'jpg'; }
          resolve({ path: 'assets/uploads/' + base + '.' + ext, dataUrl: out });
        };
        img.onerror = function () { reject(new Error('Could not open that image.')); };
        img.src = d;
      });
    });
  }

  // ----- lists -----
  function listField(f, obj, path) {
    if (!Array.isArray(obj[f.key])) obj[f.key] = [];
    var arr = obj[f.key];
    var wrap = el('div', { class: 'field' }, [el('div', { class: 'label', text: f.label + ' (' + arr.length + ')' })]);
    var listEl = el('div', { class: 'list' });

    arr.forEach(function (item, i) {
      var key = path + '#' + i;
      var actions = [
        iconBtn('arrow-up-outline', 'Move up', i === 0, function () { move(arr, i, -1, path); }),
        iconBtn('arrow-down-outline', 'Move down', i === arr.length - 1, function () { move(arr, i, 1, path); }),
        iconBtn('copy-outline', 'Duplicate', false, function () {
          arr.splice(i + 1, 0, JSON.parse(JSON.stringify(item))); state.open = shiftOpen(path, i + 1, 1); state.open[path + '#' + (i + 1)] = true; changed(true);
        }),
        iconBtn('trash-outline', 'Delete', false, function () {
          if (!confirm('Delete "' + (item[f.itemTitle] || 'this item') + '"?')) return;
          arr.splice(i, 1); state.open = shiftOpen(path, i, -1); changed(true);
        }, 'danger')
      ];

      if (f.compact) {
        var row = el('div', { class: 'item compact' });
        f.fields.forEach(function (x) { row.appendChild(field(x, item, key + '.' + x.key)); });
        row.appendChild(el('div', {}, actions));
        listEl.appendChild(row);
        return;
      }

      var box = el('div', { class: 'item' + (state.open[key] ? ' open' : '') });
      var titleEl = el('span', { class: 'title', text: item[f.itemTitle] || '(untitled)' });
      var head = el('div', { class: 'item-head' }, [icon('chevron-forward-outline'), el('span', { class: 'num', text: String(i + 1) })]);
      head.firstChild.classList.add('chev');
      if (f.thumb) head.appendChild(el('img', { class: 'thumb', 'data-thumb': f.thumb, src: imgUrl(item[f.thumb]) || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: '' }));
      head.appendChild(titleEl);
      actions.forEach(function (a) { a.addEventListener('click', function (e) { e.stopPropagation(); }); head.appendChild(a); });
      head.addEventListener('click', function () { state.open[key] = !state.open[key]; box.classList.toggle('open', !!state.open[key]); autosizeAll(box); });
      box.appendChild(head);

      var body = el('div', { class: 'item-body' });
      renderFields(f.fields, item, body, key);
      body.addEventListener('input', function () { titleEl.textContent = item[f.itemTitle] || '(untitled)'; });
      body.addEventListener('change', function () {
        titleEl.textContent = item[f.itemTitle] || '(untitled)';
        var th = head.querySelector('.thumb'); if (th) th.src = imgUrl(item[f.thumb]) || th.src;
      });
      box.appendChild(body);
      box._item = item; box._thumb = f.thumb;
      listEl.appendChild(box);
    });

    wrap.appendChild(listEl);
    wrap.appendChild(el('button', { class: 'btn small add-row', type: 'button', onclick: function () {
      var fresh = JSON.parse(JSON.stringify(f.newItem || {}));
      if (f.addToTop) { arr.unshift(fresh); state.open = shiftOpen(path, 0, 1); state.open[path + '#0'] = true; }
      else { arr.push(fresh); state.open[path + '#' + (arr.length - 1)] = true; }
      changed(true);
    }}, [icon('add-outline'), 'Add ' + (f.label.replace(/s$/, '').toLowerCase())]));
    return wrap;
  }

  function refreshListThumbs() {
    document.querySelectorAll('.item').forEach(function (box) {
      if (!box._thumb) return;
      var th = box.querySelector('.thumb');
      if (th) th.src = imgUrl(box._item[box._thumb]) || th.src;
    });
  }

  function iconBtn(name, title, disabled, onclick, extra) {
    return el('button', { class: 'icon-btn ' + (extra || ''), type: 'button', title: title, 'aria-label': title, disabled: disabled, onclick: onclick }, [icon(name)]);
  }

  function move(arr, i, d, path) {
    var j = i + d; if (j < 0 || j >= arr.length) return;
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    var a = path + '#' + i, b = path + '#' + j, oa = state.open[a];
    state.open[a] = state.open[b]; state.open[b] = oa;
    changed(true);
  }

  // keep expanded state in sync when items are inserted/removed
  function shiftOpen(path, from, delta) {
    var out = {};
    Object.keys(state.open).forEach(function (k) {
      var m = k.indexOf(path + '#') === 0 ? k.slice(path.length + 1).match(/^(\d+)(.*)$/) : null;
      if (!m) { out[k] = state.open[k]; return; }
      var n = +m[1];
      if (delta < 0 && n === from) return;
      if (n >= from) n += delta;
      out[path + '#' + n + m[2]] = state.open[k];
    });
    return out;
  }

  function stringsField(f, obj, path) {
    if (!Array.isArray(obj[f.key])) obj[f.key] = [];
    var arr = obj[f.key];
    var wrap = el('div', { class: 'field' }, [el('div', { class: 'label', text: f.label })]);
    var listEl = el('div', { class: 'list' });
    arr.forEach(function (s, i) {
      var ta = el('textarea', { rows: Math.min(6, Math.max(2, Math.ceil(String(s).length / 80))) });
      ta.value = s;
      ta.addEventListener('input', function () { arr[i] = ta.value; changed(false); });
      listEl.appendChild(el('div', { class: 'string-row' }, [ta, el('div', { class: 'actions' }, [
        iconBtn('arrow-up-outline', 'Move up', i === 0, function () { move(arr, i, -1, path); }),
        iconBtn('arrow-down-outline', 'Move down', i === arr.length - 1, function () { move(arr, i, 1, path); }),
        iconBtn('trash-outline', 'Delete', false, function () { if (!s || confirm('Delete this?')) { arr.splice(i, 1); changed(true); } }, 'danger')
      ])]));
    });
    wrap.appendChild(listEl);
    if (f.rich) wrap.appendChild(richHint());
    if (f.help) wrap.appendChild(el('div', { class: 'help', text: f.help }));
    wrap.appendChild(el('button', { class: 'btn small add-row', type: 'button', onclick: function () { arr.push(''); changed(true); } }, [icon('add-outline'), f.addLabel || 'Add']));
    return wrap;
  }

  function refreshDatalists() {
    var id = 'dl-categories';
    var dl = document.getElementById(id) || document.body.appendChild(el('datalist', { id: id }));
    var cats = {};
    ((state.content.portfolio || {}).projects || []).forEach(function (p) { if (p.category) cats[p.category] = 1; });
    dl.innerHTML = '';
    Object.keys(cats).forEach(function (c) { dl.appendChild(el('option', { value: c })); });
  }

  // ----- theme & design tab -----
  function renderDesign(root) {
    var th = state.content.theme;
    var tpls = R.templates();
    var set = function (patch) { Object.keys(patch).forEach(function (k) { th[k] = patch[k]; }); changed(true); };
    function card(title, help, body) {
      var c = el('div', { class: 'design-card' }, [el('h3', { text: title })]);
      if (help) c.appendChild(el('p', { class: 'muted small', text: help }));
      c.appendChild(body);
      return c;
    }
    function seg(options, value, onPick) {
      return el('div', { class: 'segmented' }, options.map(function (o) {
        return el('button', { type: 'button', class: o[0] === value ? 'active' : '', onclick: function () { onPick(o[0]); } }, o[2] ? [icon(o[2]), o[1]] : [o[1]]);
      }));
    }

    // templates
    var grid = el('div', { class: 'tpl-grid' });
    tpls.forEach(function (t) {
      var active = th.template === t.id;
      grid.appendChild(el('button', { type: 'button', class: 'tpl-card' + (active ? ' active' : ''), onclick: function () {
        if (active) return;
        set({ template: t.id, mode: t.mode === 'light' ? 'light' : 'dark', font: 'auto' });
        state.lastPage = 'about';
        toast(t.label + ' template applied. Preview updated.', 'ok');
      }}, [
        el('div', { class: 'tpl-thumb' }, [el('img', { src: './thumbs/' + t.id + '.webp', alt: '', loading: 'lazy' })]),
        el('div', { class: 'tpl-meta' }, [el('strong', { text: t.label }), active ? el('span', { class: 'tpl-badge', text: 'Active' }) : null]),
        el('p', { text: t.description })
      ]));
    });
    root.appendChild(card('Template', 'Each one is a complete design. All your content carries over automatically.', grid));

    // palette
    var sw = el('div', { class: 'swatches' });
    R.PALETTES.forEach(function (p) {
      var active = th.accent.toLowerCase() === p.accent && th.accent2.toLowerCase() === p.accent2;
      sw.appendChild(el('button', { type: 'button', class: 'swatch' + (active ? ' active' : ''), title: p.label, onclick: function () { set({ palette: p.id, accent: p.accent, accent2: p.accent2 }); } }, [
        el('span', { class: 'swatch-dot', style: 'background:linear-gradient(135deg,' + p.accent + ',' + p.accent2 + ')' }), el('small', { text: p.label })
      ]));
    });
    var custom = el('div', { class: 'color-pair' });
    [['accent', 'Main colour'], ['accent2', 'Second colour (gradients)']].forEach(function (pair) {
      var picker = el('input', { type: 'color' });
      picker.value = /^#[0-9a-f]{6}$/i.test(th[pair[0]]) ? th[pair[0]] : '#ffdb70';
      var txt = el('input', { type: 'text' });
      txt.value = th[pair[0]];
      var apply = function (v) { th[pair[0]] = v; th.palette = 'custom'; changed(false); };
      picker.addEventListener('input', function () { txt.value = picker.value; apply(picker.value); });
      txt.addEventListener('change', function () { if (/^#[0-9a-f]{6}$/i.test(txt.value)) { picker.value = txt.value; apply(txt.value); } });
      custom.appendChild(el('label', { class: 'color-item' }, [el('span', { class: 'muted small', text: pair[1] }), el('div', { class: 'color-row' }, [picker, txt])]));
    });
    root.appendChild(card('Colour theme', 'Pick a ready-made palette, or set your own colours below.', el('div', {}, [sw, custom])));

    // mode
    var modeBox = el('div', { class: 'stack' }, [
      seg([['dark', 'Dark', 'moon-outline'], ['light', 'Light', 'sunny-outline'], ['system', 'Auto', 'contrast-outline']], th.mode, function (v) { set({ mode: v }); }),
      el('p', { class: 'muted small', text: 'Auto follows the visitor’s phone or computer setting.' }),
      toggleRow(th, 'allowToggle', 'Show a light/dark switch to visitors')
    ]);
    root.appendChild(card('Light / dark mode', null, modeBox));

    // typography + shape
    var fontSel = el('select', {});
    fontSel.appendChild(el('option', { value: 'auto', text: 'Template default' }));
    Object.keys(R.FONTS).forEach(function (k) { fontSel.appendChild(el('option', { value: k, text: R.FONTS[k].label })); });
    fontSel.value = th.font || 'auto';
    fontSel.addEventListener('change', function () { th.font = fontSel.value; changed(false); });
    root.appendChild(card('Typography & shape', null, el('div', { class: 'stack' }, [
      el('label', { class: 'muted small', text: 'Font' }), fontSel,
      el('label', { class: 'muted small', text: 'Corners' }),
      seg([['rounded', 'Rounded'], ['soft', 'Soft'], ['sharp', 'Sharp']], th.corners, function (v) { set({ corners: v }); }),
      toggleRow(th, 'animations', 'Animations (fade-ins, counters, typing effect)'),
      toggleRow(th, 'tintIcons', 'Colour service icons with the theme colour')
    ])));

    // custom css
    var css = el('textarea', { rows: 6, placeholder: '/* Advanced: your own CSS, e.g. */\n.au-name { letter-spacing: -0.05em; }' });
    css.value = th.customCss || '';
    css.style.fontFamily = 'ui-monospace, Menlo, monospace';
    css.addEventListener('input', function () { th.customCss = css.value; changed(false); });
    root.appendChild(card('Custom CSS (advanced)', 'Optional. Added after the template styles.', css));
  }

  function toggleRow(obj, key, text) {
    var input = el('input', { type: 'checkbox' });
    input.checked = obj[key] !== false;
    input.addEventListener('change', function () { obj[key] = input.checked; changed(false); });
    return el('label', { class: 'toggle' }, [input, el('span', { class: 'track' }), el('span', { text: text })]);
  }

  // ----- tools tab -----
  // ---------------- inbox (contact form messages) ----------------
  var baseTitle = document.title;
  function timeAgo(iso) {
    var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 604800) return Math.floor(s / 86400) + ' d ago';
    return new Date(iso).toLocaleDateString();
  }
  function beep() {
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var ctx = new A(), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(880, ctx.currentTime); o.frequency.setValueAtTime(1320, ctx.currentTime + 0.12);
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.36);
    } catch (e) { /* no audio */ }
  }
  function updateInboxBadges() {
    var n = state.inbox.unread, b = $('#bellBadge');
    b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n);
    $('#inboxBtn').classList.toggle('has-new', !!n);
    document.title = (n ? '(' + n + ') ' : '') + baseTitle;
    renderTabs();
  }
  function applyInbox(d) {
    var ib = state.inbox;
    ib.messages = d.messages || ib.messages; ib.channels = d.channels || ib.channels;
    ib.unread = ib.messages.filter(function (m) { return !m.read; }).length;
    ib.loaded = true; ib.error = null;
  }
  function loadInbox(first) {
    return api('messages').then(function (d) {
      var ib = state.inbox, before = ib.seen;
      applyInbox(d);
      var fresh = before ? ib.messages.filter(function (m) { return !m.read && !before[m.id]; }) : [];
      ib.seen = {}; ib.messages.forEach(function (m) { ib.seen[m.id] = 1; });
      if (fresh.length) alertNew(fresh);
      updateInboxBadges();
      if (state.tab === 'inbox' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) renderEditor(true);
    }).catch(function (e) {
      state.inbox.error = e.message;
      if (first) state.inbox.loaded = true;
      if (state.tab === 'inbox') renderEditor(true);
    });
  }
  function alertNew(list) {
    var m = list[0], who = list.length > 1 ? list.length + ' new messages' : 'New message from ' + m.name;
    toast('📩 ' + who, 'ok', 6000);
    beep();
    try {
      if (window.Notification && Notification.permission === 'granted') {
        var n = new Notification(who, { body: list.length > 1 ? 'Open the Inbox to read them.' : m.message.slice(0, 140), tag: 'pf-' + m.id, icon: '../assets/images/my-avatar.png' });
        n.onclick = function () { window.focus(); switchTab('inbox'); n.close(); };
      }
    } catch (e) { /* notifications blocked */ }
  }
  function inboxAct(action, ids, msg) {
    var ib = state.inbox, set = {};
    [].concat(ids || []).forEach(function (i) { set[i] = 1; });
    // optimistic update
    if (action === 'read' || action === 'unread') ib.messages.forEach(function (m) { if (set[m.id]) m.read = action === 'read'; });
    if (action === 'readAll') ib.messages.forEach(function (m) { m.read = true; });
    if (action === 'delete') ib.messages = ib.messages.filter(function (m) { return !set[m.id]; });
    ib.unread = ib.messages.filter(function (m) { return !m.read; }).length;
    updateInboxBadges(); renderEditor(true);
    return api('messages', { method: 'POST', body: { action: action, ids: Object.keys(set) } })
      .then(function (d) { applyInbox(d); updateInboxBadges(); if (msg) toast(msg, 'ok'); })
      .catch(function (e) { toast(e.message, 'error', 6000); loadInbox(); });
  }

  function chip(on, label, value) {
    return el('div', { class: 'chan ' + (on === true ? 'on' : on === 'warn' ? 'warn' : 'off') }, [
      icon(on === true ? 'checkmark-circle' : on === 'warn' ? 'alert-circle' : 'close-circle'),
      el('div', {}, [el('b', { text: label }), el('span', { text: value })])
    ]);
  }

  function renderInbox(root) {
    var ib = state.inbox, ch = ib.channels || (state.status && state.status.notify) || { inbox: 'none', whatsapp: false, email: false };
    var form = ((state.content.contact || {}).form) || {};
    var w3 = !!String(form.web3formsKey || '').trim();
    var perm = window.Notification ? Notification.permission : 'unsupported';

    // ---- notification status / setup ----
    var chips = el('div', { class: 'chans' }, [
      chip(ch.inbox !== 'none' ? true : false, 'Admin inbox', ch.inbox === 'redis' ? 'On: saved in Upstash Redis' : ch.inbox === 'local' ? 'On: saved on this computer' : 'Not set up: add Upstash Redis'),
      chip(ch.whatsapp ? true : false, 'WhatsApp', ch.whatsapp ? 'On via ' + ({ meta: 'Meta Cloud API', greenapi: 'Green-API', callmebot: 'CallMeBot' }[ch.whatsapp] || ch.whatsapp) : 'Not set up'),
      chip(ch.telegram ? true : false, 'Telegram', ch.telegram ? 'On: sent by your bot' : 'Not set up'),
      chip(w3 || ch.email ? true : false, 'Email', [w3 ? 'Web3Forms' : '', ch.email ? 'Resend' : ''].filter(Boolean).join(' + ') || 'Not set up'),
      chip(perm === 'granted' ? true : 'warn', 'Browser alerts', perm === 'granted' ? 'On while the Admin is open' : perm === 'denied' ? 'Blocked in browser settings' : perm === 'unsupported' ? 'Not supported here' : 'Off')
    ]);
    var actions = el('div', { class: 'row-actions' }, [
      el('button', { class: 'btn small', type: 'button', onclick: function (e) {
        var b = e.currentTarget; b.disabled = true;
        api('messages', { method: 'POST', body: { action: 'test' } }).then(function (d) {
          var n = d.notified || {};
          var txt = 'WhatsApp: ' + n.whatsapp + ' · Telegram: ' + n.telegram + ' · Email (Resend): ' + n.email;
          var any = [n.whatsapp, n.telegram, n.email].indexOf('sent') > -1;
          toast(/failed/.test(txt) ? txt : (any ? 'Test sent! ' + txt : 'Nothing is set up to send yet. ' + txt), /failed/.test(txt) ? 'error' : 'ok', 12000);
        }).catch(function (err) { toast(err.message, 'error'); }).then(function () { b.disabled = false; });
      }}, [icon('paper-plane-outline'), 'Send test notification']),
      el('button', { class: 'btn small', type: 'button', onclick: function (e) {
        var b = e.currentTarget; b.disabled = true;
        api('messages', { method: 'POST', body: { action: 'telegramChats' } }).then(function (d) {
          var c = d.chats || [];
          if (!c.length) toast('No chats found yet. Send any message (e.g. “hi”) to your bot in Telegram, then click again.', 'error', 9000);
          else { prompt('Your Telegram chat ID' + (c[0].name ? ' (' + c[0].name + ')' : '') + '. Copy it into TELEGRAM_CHAT_ID in Vercel:', c.map(function (x) { return x.id; }).join(', ')); }
        }).catch(function (err) { toast(err.message, 'error', 8000); }).then(function () { b.disabled = false; });
      }}, [icon('paper-plane'), 'Find my Telegram chat ID']),
      perm === 'default' ? el('button', { class: 'btn small', type: 'button', onclick: function () {
        Notification.requestPermission().then(function () { renderEditor(true); });
      }}, [icon('notifications-outline'), 'Turn on browser alerts']) : null
    ]);
    var steps = el('ol', { class: 'steps' }, [
      el('li', { html: '<b>Admin inbox</b>: in Vercel open your project → <b>Storage</b> → <b>Create Database</b> → <b>Upstash for Redis</b> (free) → connect it to this project. Vercel adds <code>KV_REST_API_URL</code> and <code>KV_REST_API_TOKEN</code> for you. Then <b>Redeploy</b>.' }),
      el('li', { html: '<b>WhatsApp</b>, pick <u>one</u> option, add its variables in Vercel → Settings → Environment Variables, then <b>Redeploy</b>. <code>WHATSAPP_PHONE</code> is always your own number with country code, e.g. <code>+919876543210</code>.' +
        '<ul class="sub">' +
        '<li><b>Meta WhatsApp Cloud API</b> (official): <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com</a> → Create app → Business → add <b>WhatsApp</b>. Add your number as a recipient, then create a permanent token (Business Settings → System users → Generate token with <i>whatsapp_business_messaging</i>). Variables: <code>WA_CLOUD_TOKEN</code>, <code>WA_PHONE_NUMBER_ID</code>. For alerts at any time, create a <i>Utility</i> template with 3 variables (name, email, message) and set <code>WA_TEMPLATE</code> to its name.</li>' +
        '<li><b>Green-API</b> (sends from a spare WhatsApp number to yours): sign up at <a href="https://green-api.com/en" target="_blank" rel="noopener">green-api.com</a>, create a free <i>Developer</i> instance and scan its QR code with the <u>spare</u> phone. Variables: <code>GREEN_API_INSTANCE</code>, <code>GREEN_API_TOKEN</code>, <code>GREEN_API_URL</code> (the apiUrl shown, e.g. <code>https://7103.api.greenapi.com</code>).</li>' +
        '<li><b>CallMeBot</b> (when it has free numbers again): <code>CALLMEBOT_API_KEY</code>.</li></ul>' }),
      el('li', { html: '<b>Telegram</b> (free, instant, recommended as a backup): in Telegram open <b>@BotFather</b> → <code>/newbot</code> → copy the token into <code>TELEGRAM_BOT_TOKEN</code> and redeploy. Send “hi” to your new bot, click <b>Find my Telegram chat ID</b> above, put the number in <code>TELEGRAM_CHAT_ID</code>, and redeploy again.' }),
      el('li', { html: '<b>Email</b>: put your Web3Forms access key in <b>Contact → Contact form</b> (free, emails go to the address you registered). Optional backup from the server: add <code>RESEND_API_KEY</code> and <code>NOTIFY_EMAIL</code> (resend.com, free).' }),
      el('li', { html: '<b>Browser alerts</b>: click <b>Turn on browser alerts</b>. While this Admin is open you get a pop-up and a sound for each new message (checked every 45 seconds).' })
    ]);
    var allOn = ch.inbox !== 'none' && (ch.whatsapp || ch.telegram) && (w3 || ch.email);
    var setup = el('details', { class: 'tool notify-setup', open: !allOn }, [
      el('summary', {}, [icon('settings-outline'), el('b', { text: 'Notification setup' }), el('span', { class: 'muted', text: allOn ? ' All set' : ' Some channels are not set up' })]),
      el('div', { class: 'notify-body' }, [chips, actions, steps])
    ]);
    root.appendChild(setup);

    // ---- toolbar ----
    var unread = ib.unread, total = ib.messages.length;
    var seg = el('div', { class: 'segmented inbox-filter' }, [
      el('button', { type: 'button', class: ib.filter === 'all' ? 'active' : '', text: 'All (' + total + ')', onclick: function () { ib.filter = 'all'; renderEditor(true); } }),
      el('button', { type: 'button', class: ib.filter === 'unread' ? 'active' : '', text: 'Unread (' + unread + ')', onclick: function () { ib.filter = 'unread'; renderEditor(true); } })
    ]);
    root.appendChild(el('div', { class: 'inbox-bar' }, [
      seg, el('div', { class: 'spacer' }),
      unread ? el('button', { class: 'btn small', type: 'button', onclick: function () { inboxAct('readAll', [], 'All marked as read'); } }, [icon('checkmark-done-outline'), 'Mark all read']) : null,
      el('button', { class: 'icon-btn', type: 'button', title: 'Refresh', 'aria-label': 'Refresh', onclick: function () { loadInbox().then(function () { toast('Inbox updated', 'ok', 1500); }); } }, [icon('refresh-outline')])
    ]));

    if (ib.error) root.appendChild(el('p', { class: 'error', text: 'Could not load messages: ' + ib.error }));
    if (!ib.loaded) { root.appendChild(el('p', { class: 'muted', text: 'Loading messages…' })); return; }

    var list = ib.messages.filter(function (m) { return ib.filter === 'all' || !m.read; });
    if (!list.length) {
      root.appendChild(el('div', { class: 'inbox-empty' }, [
        icon(ib.filter === 'unread' ? 'checkmark-done-circle-outline' : 'mail-open-outline'),
        el('b', { text: ib.filter === 'unread' ? 'You’re all caught up' : 'No messages yet' }),
        el('span', { class: 'muted', text: ch.inbox === 'none' ? 'Set up the Admin inbox above to keep messages here.' : 'Messages from your contact form will show up here.' })
      ]));
      return;
    }

    var wrap = el('div', { class: 'inbox-list' });
    list.forEach(function (m) {
      var open = !!ib.open[m.id];
      var head = el('button', { type: 'button', class: 'msg-head', 'aria-expanded': String(open), onclick: function () {
        ib.open[m.id] = !open;
        if (!open && !m.read) inboxAct('read', [m.id]); else renderEditor(true);
      }}, [
        el('span', { class: 'msg-avatar', text: (m.name || '?').trim().charAt(0).toUpperCase() }),
        el('span', { class: 'msg-main' }, [
          el('span', { class: 'msg-top' }, [el('b', { class: 'msg-name', text: m.name }), el('span', { class: 'msg-time', text: timeAgo(m.at), title: new Date(m.at).toLocaleString() })]),
          el('span', { class: 'msg-email', text: m.email }),
          open ? null : el('span', { class: 'msg-preview', text: m.message })
        ]),
        icon(open ? 'chevron-up-outline' : 'chevron-down-outline')
      ]);
      var item = el('article', { class: 'msg' + (m.read ? '' : ' unread') + (open ? ' open' : '') }, [head]);
      if (open) {
        var quote = '\n\n---\nOn ' + new Date(m.at).toLocaleString() + ', ' + m.name + ' wrote:\n' + m.message.split('\n').map(function (l) { return '> ' + l; }).join('\n');
        var mailto = 'mailto:' + encodeURIComponent(m.email) + '?subject=' + encodeURIComponent('Re: your message') + '&body=' + encodeURIComponent('Hi ' + (m.name || '').split(' ')[0] + ',' + quote);
        item.appendChild(el('div', { class: 'msg-body' }, [
          el('div', { class: 'msg-text', text: m.message }),
          m.page ? el('p', { class: 'muted small-note', text: 'Sent from ' + m.page }) : null,
          el('div', { class: 'row-actions' }, [
            el('a', { class: 'btn small primary', href: mailto }, [icon('arrow-undo-outline'), 'Reply by email']),
            el('button', { class: 'btn small', type: 'button', onclick: function () {
              (navigator.clipboard ? navigator.clipboard.writeText(m.email) : Promise.reject()).then(function () { toast('Email copied', 'ok', 1500); }, function () { prompt('Copy the email:', m.email); });
            }}, [icon('copy-outline'), 'Copy email']),
            el('button', { class: 'btn small', type: 'button', onclick: function () { ib.open[m.id] = false; inboxAct(m.read ? 'unread' : 'read', [m.id]); } }, [icon(m.read ? 'mail-unread-outline' : 'mail-open-outline'), m.read ? 'Mark unread' : 'Mark read']),
            el('button', { class: 'btn small danger', type: 'button', onclick: function () { if (confirm('Delete this message from ' + m.name + '?')) inboxAct('delete', [m.id], 'Message deleted'); } }, [icon('trash-outline'), 'Delete'])
          ])
        ]));
      }
      wrap.appendChild(item);
    });
    root.appendChild(wrap);
  }

  function renderTools(root) {
    var s = state.status || {};

    var backup = el('div', { class: 'tool' }, [
      el('h3', { text: 'Download a backup' }),
      el('p', { text: 'Saves all your content (texts, links, settings) as content.json. Keep a copy before big changes.' }),
      el('button', { class: 'btn', onclick: downloadJson }, [icon('download-outline'), 'Download content.json'])
    ]);

    var importInput = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    importInput.addEventListener('change', function () {
      var file = importInput.files[0]; if (!file) return;
      file.text().then(function (t) {
        var c = JSON.parse(t);
        if (!c.profile || !c.pages) throw new Error('This does not look like a portfolio content.json');
        if (!confirm('Replace everything in the editor with this file? (Nothing goes live until you Publish.)')) return;
        state.content = R.normalize(c); changed(true); refreshPreview(true); toast('Imported. Review it, then Publish.', 'ok');
      }).catch(function (e) { toast(e.message, 'error'); });
    });
    var restore = el('div', { class: 'tool' }, [
      el('h3', { text: 'Restore from a backup' }),
      el('p', { text: 'Load a content.json you downloaded earlier.' }),
      el('button', { class: 'btn', onclick: function () { importInput.click(); } }, [icon('push-outline'), 'Import content.json']),
      importInput
    ]);

    var undo = el('div', { class: 'tool' }, [
      el('h3', { text: 'Undo all unpublished changes' }),
      el('p', { text: 'Go back to what is currently saved.' }),
      el('button', { class: 'btn danger', onclick: function () {
        if (!confirm('Throw away all changes since your last publish?')) return;
        state.content = JSON.parse(state.savedJson); state.pending = {}; local('del', DRAFT_KEY); changed(true); refreshPreview(true);
      }}, [icon('refresh-outline'), 'Discard changes'])
    ]);

    var conn = el('div', { class: 'tool' }, [el('h3', { text: 'Publishing connection' })]);
    if (s.mode === 'github') {
      conn.appendChild(el('p', { html: '✅ Connected to <b>' + R.esc(s.repo) + '</b> on branch <b>' + R.esc(s.branch) + '</b>' + (s.dir ? ' (folder <b>' + R.esc(s.dir) + '</b>)' : '') + '. Publish saves to GitHub and Vercel redeploys automatically in about a minute.' }));
    } else if (s.mode === 'local') {
      conn.appendChild(el('p', { text: '✅ Local mode. Publish writes straight into your project files. Commit and push them to update the live site.' }));
    } else {
      conn.appendChild(el('p', { text: 'Not connected yet. Do this once so the Publish button updates your live site:' }));
      conn.appendChild(el('ol', { class: 'checklist', html:
        '<li>Make sure your Vercel project is deployed from a GitHub repository.</li>' +
        '<li>On GitHub: <b>Settings → Developer settings → Fine-grained tokens → Generate new token</b>. Pick only your portfolio repository and give <b>Contents: Read and write</b>.</li>' +
        '<li>In Vercel: <b>Project → Settings → Environment Variables</b>, add <code>GITHUB_TOKEN</code> (the token) and <code>GITHUB_REPO</code> (e.g. <code>santhosh/portfolio</code>). Add <code>GITHUB_BRANCH</code> if it is not <code>main</code>.</li>' +
        '<li>Redeploy the project, then reload this page.</li>' }));
    }

    var help = el('div', { class: 'tool' }, [
      el('h3', { text: 'Formatting text' }),
      el('p', { html: 'In boxes that show the hint, you can write <code>**bold**</code>, <code>*italic*</code> and <code>[link text](https://example.com)</code>. Press Enter for a new line. Press <b>Ctrl/Cmd + S</b> to publish.' })
    ]);

    var hist = el('div', { class: 'tool' }, [
      el('h3', { text: 'Version history' }),
      el('p', { text: 'Every Publish is saved. Load an older version into the editor, check the preview, then Publish to restore it.' })
    ]);
    var histList = el('div', { class: 'history' });
    if (s.mode === 'github') {
      hist.appendChild(el('button', { class: 'btn', onclick: function (e) {
        e.currentTarget.disabled = true;
        histList.textContent = 'Loading...';
        api('history').then(function (d) {
          histList.innerHTML = '';
          if (!d.items.length) histList.textContent = 'No saved versions yet.';
          d.items.forEach(function (it, i) {
            histList.appendChild(el('div', { class: 'history-row' }, [
              el('div', {}, [el('strong', { text: new Date(it.date).toLocaleString() }), el('small', { class: 'muted', text: (i === 0 ? 'Current · ' : '') + it.message })]),
              i === 0 ? null : el('button', { class: 'btn small', text: 'Load this version', onclick: function () {
                if (isDirty() && !confirm('Replace your unpublished changes with this older version?')) return;
                api('history?sha=' + it.sha).then(function (r) {
                  state.content = R.normalize(r.content); changed(true); refreshPreview(true);
                  toast('Older version loaded. Check the preview, then Publish to restore it.', 'ok', 6000);
                }).catch(function (err) { toast(err.message, 'error'); });
              }})
            ]));
          });
        }).catch(function (err) { histList.textContent = err.message; });
      }}, [icon('time-outline'), 'Show history']));
    } else {
      hist.appendChild(el('p', { class: 'muted', text: 'Available once publishing to GitHub is connected.' }));
    }
    hist.appendChild(histList);

    [conn, hist, backup, restore, undo, help].forEach(function (n) { root.appendChild(n); });
  }

  function downloadJson() {
    var blob = new Blob([JSON.stringify(state.content, null, 2) + '\n'], { type: 'application/json' });
    var a = el('a', { href: URL.createObjectURL(blob), download: 'content.json' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  // ---------------- preview ----------------
  var previewTimer;
  function refreshPreview(now) {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(renderPreview, now ? 0 : 350);
  }

  function renderPreview() {
    var frame = $('#frame');
    if (!state.content || (!state.previewOn && !$('.layout').classList.contains('show-preview'))) return;
    var j = json();
    Object.keys(state.shown).forEach(function (p) { j = j.split(p).join(state.shown[p]); });
    var html = R.render(JSON.parse(j), { baseHref: siteBase, preview: true });
    var y = 0;
    try { y = frame.contentWindow.scrollY || 0; } catch (e) { /* ignore */ }
    frame.onload = function () {
      showPreviewPage(false);
      try { frame.contentWindow.scrollTo(0, y); } catch (e) { /* ignore */ }
    };
    frame.srcdoc = html;
  }

  // Classic shows one tab at a time; the other templates are one long page we scroll through.
  function showPreviewPage(jump) {
    try {
      var w = $('#frame').contentWindow;
      if (!w) return;
      if (w.portfolioShowPage) {
        var y = w.scrollY;
        w.portfolioShowPage(state.lastPage, false);
        if (!jump) w.scrollTo(0, y);
      } else if (jump) {
        var target = w.document.getElementById(state.lastPage === 'about' && state.tab === 'profile' ? 'home' : state.lastPage);
        if (target) w.scrollTo({ top: target.getBoundingClientRect().top + w.scrollY - 80, behavior: 'smooth' });
      }
    } catch (e) { /* ignore */ }
  }

  // ---------------- publish ----------------
  function publish() {
    if (!state.content || !isDirty()) return;
    var s = state.status || {};
    if (s.mode !== 'github' && s.mode !== 'local') {
      toast('Publishing is not connected yet. See "Backup & Tools" — or download content.json and upload it to your repo.', 'error', 7000);
      switchTab('tools');
      return;
    }
    var files = usedPending();
    var list = Object.keys(files).map(function (p) { return { path: p, base64: files[p].split(',')[1] }; });

    // split into batches that fit in one request
    var contentSize = json().length;
    var batches = [[]], size = contentSize;
    for (var i = 0; i < list.length; i++) {
      var fs = list[i].base64.length;
      if (fs + contentSize > MAX_REQUEST) { toast(list[i].path + ' is too large to upload. Use a smaller file.', 'error', 6000); return; }
      if (size + fs > MAX_REQUEST && batches[batches.length - 1].length) { batches.push([]); size = contentSize; }
      batches[batches.length - 1].push(list[i]); size += fs;
    }

    var btn = $('#publishBtn');
    btn.disabled = true;
    btn.lastElementChild.textContent = 'Publishing...';
    var snapshot = json();
    var chain = Promise.resolve();
    batches.forEach(function (b, n) {
      chain = chain.then(function () {
        return api('publish', { method: 'POST', body: { content: JSON.parse(snapshot), files: b, message: 'Update portfolio content' + (batches.length > 1 ? ' (' + (n + 1) + '/' + batches.length + ')' : '') } })
          .then(function () { b.forEach(function (f) { delete state.pending[f.path]; }); });
      });
    });
    chain.then(function () {
      state.savedJson = snapshot;
      local('del', DRAFT_KEY);
      local('set', 'portfolio-admin-published', JSON.stringify({ at: Date.now(), json: snapshot }));
      toast(s.mode === 'github' ? 'Published! Your live site updates in about a minute.' : 'Saved to your project files.', 'ok', 5000);
      renderEditor(true);
    }).catch(function (err) {
      toast('Publish failed: ' + err.message, 'error', 9000);
    }).finally(function () {
      btn.lastElementChild.textContent = 'Publish';
      updateSaved();
    });
  }

  boot();
})();
