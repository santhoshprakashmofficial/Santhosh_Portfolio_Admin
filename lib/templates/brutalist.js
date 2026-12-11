(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'), require('../kit'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  /* Brutalism — raw web: stark black & white, mono type, hard rules, underlined links, zero decoration. */
  return C.kitTemplate({
    id: 'brutalist', label: 'Brutalism (raw)', mode: 'light', font: 'raw',
    description: 'Raw and honest: stark black and white, monospace type, hard rules and zero decoration.',
    options: {
      hero: 'split', band: true, bandSep: '■', navNumbers: true, fullName: true, hello: 'Index / Portfolio of',
      headPrefix: '', skills: 'bar'
    }
  });
});
