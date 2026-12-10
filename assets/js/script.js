'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const toggle = (el) => el && el.classList.toggle('active');

// ---------- sidebar (mobile "Show Contacts") ----------
const sidebar = $('[data-sidebar]');
const sidebarBtn = $('[data-sidebar-btn]');
if (sidebar && sidebarBtn) sidebarBtn.addEventListener('click', () => toggle(sidebar));

// ---------- modal for services + testimonials ----------
const modalContainer = $('[data-modal-container]');
const overlay = $('[data-overlay]');
const modalCloseBtn = $('[data-modal-close-btn]');
const modalImg = $('[data-modal-img]');
const modalTitle = $('[data-modal-title]');
const modalText = $('[data-modal-text]');

const toggleModal = () => { toggle(modalContainer); toggle(overlay); };

if (modalContainer) {
  $$('[data-testimonials-item], [data-service-item]').forEach((item) => {
    item.addEventListener('click', function () {
      const avatar = $('[data-testimonials-avatar]', this) || $('[data-service-avatar]', this);
      const title = $('[data-testimonials-title]', this) || $('[data-service-title]', this);
      const text = $('[data-testimonials-text]', this) || $('[data-service-text]', this);
      if (avatar) { modalImg.src = avatar.src; modalImg.alt = avatar.alt; modalImg.style.display = ''; }
      else modalImg.style.display = 'none';
      if (title) modalTitle.innerHTML = title.innerHTML;
      if (text) modalText.innerHTML = text.innerHTML;
      toggleModal();
    });
  });
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', toggleModal);
  if (overlay) overlay.addEventListener('click', toggleModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalContainer.classList.contains('active')) toggleModal();
  });
}

// ---------- portfolio filter ----------
const select = $('[data-select]');
const selectValue = $('[data-selecct-value]');
const filterBtns = $$('[data-filter-btn]');
const filterItems = $$('[data-filter-item]');

const filterFunc = (value) => {
  filterItems.forEach((item) => {
    item.classList.toggle('active', value === 'all' || value === item.dataset.category);
  });
};

const setActiveFilter = (value, label) => {
  filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.filter === value));
  if (selectValue) selectValue.textContent = label;
  filterFunc(value);
};

if (select) select.addEventListener('click', function () { toggle(this); });
$$('[data-select-item]').forEach((btn) => {
  btn.addEventListener('click', function () {
    setActiveFilter(this.dataset.filter, this.textContent);
    toggle(select);
  });
});
filterBtns.forEach((btn) => {
  btn.addEventListener('click', function () { setActiveFilter(this.dataset.filter, this.textContent); });
});

// ---------- page navigation ----------
const navLinks = $$('[data-nav-link]');
const pages = $$('[data-page]');

const showPage = (target, push) => {
  if (!pages.some((p) => p.dataset.page === target)) return;
  pages.forEach((p) => p.classList.toggle('active', p.dataset.page === target));
  navLinks.forEach((l) => l.classList.toggle('active', l.dataset.target === target));
  window.scrollTo(0, 0);
  if (window.pfRewatch) window.pfRewatch(pages.filter((p) => p.dataset.page === target)[0]);
  if (push) { try { history.replaceState(null, '', '#' + target); } catch (e) { /* preview frame */ } }
};
window.portfolioShowPage = showPage;

navLinks.forEach((link) => link.addEventListener('click', () => showPage(link.dataset.target, true)));

// open the page named in the URL, e.g. yoursite.com/#portfolio
if (location.hash) showPage(location.hash.slice(1), false);
window.addEventListener('hashchange', () => showPage(location.hash.slice(1), false));

// ---------- floating "View Resume" button hides while scrolling down ----------
const resumeBtn = $('.resume-float');
if (resumeBtn) {
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    resumeBtn.style.transform = current > lastScroll
      ? 'translateY(-50%) translateX(115px)'
      : 'translateY(-50%) translateX(0)';
    lastScroll = current;
  }, { passive: true });
}
