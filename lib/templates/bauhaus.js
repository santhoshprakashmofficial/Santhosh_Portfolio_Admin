(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core'), require('../kit'));
  else factory(self.PortfolioCore);
})(function (C) {
  'use strict';
  /* Bauhaus — primary colours and pure geometry: circles, squares and triangles on a strict grid. */
  return C.kitTemplate({
    id: 'bauhaus', label: 'Bauhaus', mode: 'light', font: 'jost',
    description: 'Pure geometry and primary colour blocks: circles, squares and triangles, Jost type.',
    options: {
      hero: 'split', skills: 'bar', navNumbers: false,
      heroBefore: function () { return '<div class="bh-shapes" aria-hidden="true"><span class="bh-sq"></span><span class="bh-tri"></span><span class="bh-half"></span><span class="bh-dot"></span></div>'; }
    }
  });
});
