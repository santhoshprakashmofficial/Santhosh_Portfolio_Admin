(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'), require('../kit'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  /* Cyberpunk — neon on black, HUD lines, cut corners, scanlines and a glitching name. */
  return C.kitTemplate({
    id: 'cyber', label: 'Cyberpunk', mode: 'dark', font: 'cyber',
    description: 'Neon on black with HUD frames, cut corners, scanlines and a glitching name.',
    options: {
      hero: 'split', glitch: true, band: true, bandSep: '//', skills: 'bar', navNumbers: true,
      hello: '> SYSTEM.USER', rolePrefix: '<span class="cy-prompt">&gt;_ </span>',
      deco: '<div class="cy-grid" aria-hidden="true"></div><div class="cy-scan" aria-hidden="true"></div>',
      heroBefore: function () { return '<span class="cy-corner cy-tl"></span><span class="cy-corner cy-br"></span><span class="cy-hud" aria-hidden="true">ID://VERIFIED</span>'; }
    }
  });
});
