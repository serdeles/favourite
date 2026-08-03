/* =========================================================
   overlays.js — бургер-меню и каталог-оверлей.
   Подключать после utils.js.
   ========================================================= */
window.App = window.App || {};

App.overlays = {
  menu: null,
  catalog: null,
  burgerBtn: null,
  catalogBtn: null,
  menuCloseBtn: null,
  catalogCloseBtn: null,

  openMenu() {
    if (!this.menu) return;
    this.menu.classList.add('active');
    App.lockScroll();
    this.menuCloseBtn && this.menuCloseBtn.focus();
  },
  closeMenu() {
    if (!this.menu) return;
    this.menu.classList.remove('active');
    App.unlockScroll();
    this.burgerBtn && this.burgerBtn.focus();
  },

  openCatalog() {
    if (!this.catalog) return;
    this.catalog.classList.add('active');
    App.lockScroll();
    this.catalogCloseBtn && this.catalogCloseBtn.focus();
  },
  closeCatalog() {
    if (!this.catalog) return;
    this.catalog.classList.remove('active');
    App.unlockScroll();
    this.catalogBtn && this.catalogBtn.focus();
  },

  // Крестики оверлеев встают на место бургера (десктоп)
  alignCloseButtons() {
    const menuNav        = App.$('.overlay-menu__nav');
    const catalogContent = App.$('.overlay-catalog__content');

    if (App.isTouchNav()) {
      [this.menuCloseBtn, this.catalogCloseBtn].forEach(el => el && el.removeAttribute('style'));
      if (menuNav) menuNav.style.paddingLeft = '';
      if (catalogContent) {
        catalogContent.style.paddingLeft = '';
        catalogContent.style.paddingRight = '';
      }
      return;
    }

    if (!this.burgerBtn) return;
    const { top, left, width, height } = this.burgerBtn.getBoundingClientRect();

    [this.menuCloseBtn, this.catalogCloseBtn].forEach(el => {
      if (!el) return;
      el.style.top = top + 'px';
      el.style.left = left + 'px';
      el.style.width = width + 'px';
      el.style.height = height + 'px';
    });

    if (menuNav) menuNav.style.paddingLeft = left + 'px';
    if (catalogContent) {
      catalogContent.style.paddingLeft = left + 'px';
      catalogContent.style.paddingRight = left + 'px';
    }
  },

  init() {
    this.menu            = App.$('#overlayMenu');
    this.catalog         = App.$('#overlayCatalog');
    this.burgerBtn       = App.$('.header__burger');
    this.catalogBtn      = App.$('.header__catalog');
    this.menuCloseBtn    = App.$('.overlay-menu__close');
    this.catalogCloseBtn = App.$('.overlay-catalog__close');

    if (this.burgerBtn)       this.burgerBtn.addEventListener('click', () => this.openMenu());
    if (this.menuCloseBtn)    this.menuCloseBtn.addEventListener('click', () => this.closeMenu());
    if (this.catalogBtn)      this.catalogBtn.addEventListener('click', () => this.openCatalog());
    if (this.catalogCloseBtn) this.catalogCloseBtn.addEventListener('click', () => this.closeCatalog());

    // Закрытие меню при клике на пункт навигации
    App.$$('.overlay-menu__nav a').forEach(link => {
      link.addEventListener('click', () => this.closeMenu());
    });

    this.alignCloseButtons();
    window.addEventListener('resize', () => this.alignCloseButtons());
  }
};