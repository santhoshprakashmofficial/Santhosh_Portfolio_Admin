/*
 * Picks the chosen template and renders the whole page from content.json.
 * Node: require('./lib/render').render(content)
 * Browser: load core.js, templates/*.js, then this file -> window.PortfolioRender.render(content)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    var C = require('./core');
    require('./kit');
    ['classic', 'aurora', 'editorial', 'bento', 'terminal', 'brutal', 'swiss', 'glass', 'skeuo', 'brutalist', 'bauhaus', 'retro', 'cyber', 'ide', 'shell', 'blueprint'].forEach(function (t) { require('./templates/' + t); });
    module.exports = factory(C);
  } else {
    root.PortfolioRender = factory(root.PortfolioCore);
  }
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict';

  function render(content, opts) {
    opts = opts || {};
    var c = C.normalize(content);
    var tpl = C.templates[c.theme.template] || C.templates.classic;
    return C.page(c, tpl, tpl.body(c, C, opts), opts);
  }

  function templates() {
    return Object.keys(C.templates).map(function (k) {
      var t = C.templates[k];
      return { id: t.id, label: t.label, description: t.description, mode: t.mode, font: t.font };
    });
  }

  return {
    render: render, templates: templates, fmt: C.fmt, esc: C.esc, asset: C.asset,
    PALETTES: C.PALETTES, FONTS: C.FONTS, PAGE_ORDER: C.PAGE_ORDER, normalize: C.normalize
  };
});
