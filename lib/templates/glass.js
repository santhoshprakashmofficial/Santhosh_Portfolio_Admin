(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'), require('../kit'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  /* Glassmorphism — frosted glass panels floating over a living colour mesh, with an app-style dock. */
  return C.kitTemplate({
    id: 'glass', label: 'Glassmorphism', mode: 'light', font: 'outfit', floatsClass: 'pf-floats-dock',
    description: 'Frosted glass panels over a vivid moving colour mesh, with an app-style dock menu.',
    options: {
      hero: 'center', dock: true, navIcons: true, skills: 'ring', numbers: false,
      deco: '<div class="gl-mesh" aria-hidden="true"><i></i><i></i><i></i><i></i></div>',
      heroBefore: function () { return '<span class="gl-ring" aria-hidden="true"></span>'; }
    }
  });
});
