(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'), require('../kit'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  /* Skeuomorphism — real-world materials: paper, linen, brushed metal, glossy buttons, a polaroid photo. */
  return C.kitTemplate({
    id: 'skeuo', label: 'Skeuomorphism', mode: 'light', font: 'playfair',
    description: 'Real-world textures: linen, paper cards, brushed metal, glossy buttons and a taped polaroid.',
    options: {
      hero: 'split', skills: 'bar', navNumbers: false,
      heroAfter: function (c) { return '<span class="sk-caption">' + C.esc(c.profile.title) + '</span><span class="sk-tape" aria-hidden="true"></span>'; }
    }
  });
});
