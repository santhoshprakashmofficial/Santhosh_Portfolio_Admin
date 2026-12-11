(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'), require('../kit'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  /* Retro-Futurism — the future as the 70s imagined it: sunsets, stripes, rounded TV frames, starbursts. */
  return C.kitTemplate({
    id: 'retro', label: 'Retro-Futurism', mode: 'light', font: 'retro',
    description: 'The future as the 70s imagined it: striped sunsets, chunky rounded shapes and starbursts.',
    options: {
      hero: 'split', band: true, bandSep: '★', skills: 'ring',
      deco: '<div class="rf-stars" aria-hidden="true"></div>',
      heroBefore: function () { return '<span class="rf-sun" aria-hidden="true"></span><span class="rf-burst rf-burst-1" aria-hidden="true">✦</span><span class="rf-burst rf-burst-2" aria-hidden="true">✦</span>'; },
      heroAfter: function () { return '<span class="rf-knobs" aria-hidden="true"><i></i><i></i></span>'; }
    }
  });
});
