/* =========================================================
   ui.js — мелкие UI-модули: тень шапки, кнопка «наверх»,
   табы товара, счётчик количества. Подключать после utils.js.
   ========================================================= */
window.App = window.App || {};

App.ui = {
  initHeaderScroll() {
    const header = App.$('.header');
    if (!header) return;
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 10);
    }, { passive: true });
  },

  initToTop() {
    const btn = App.$('.footer__totop');
    if (!btn) return;
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  },

  initProductTabs() {
    const wrap = App.$('.product-tabs');
    if (!wrap) return;
    const tabBtns = App.$$('.product-tabs__btn', wrap);
    const panels  = App.$$('.product-tabs__panel', wrap);
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach(b => b.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = App.$(`.product-tabs__panel[data-panel="${target}"]`, wrap);
        if (panel) panel.classList.add('active');
      });
    });
  },

  initQtyCounter() {
    // Счётчики ВНУТРИ страницы корзины обрабатывает cart.js
    // (там своя логика: минус при qty=1 = удаление товара).
    // Поэтому здесь пропускаем любые .qty-counter, лежащие в .cart-page.
    App.$$('.qty-counter').forEach(counter => {
      if (counter.closest('.cart-page')) return;

      const minus = App.$('[data-qty-minus]', counter);
      const plus  = App.$('[data-qty-plus]', counter);
      const input = App.$('[data-qty-input]', counter);
      if (!input) return;
      const MIN = parseInt(input.dataset.min || '1', 10);
      const MAX = parseInt(input.dataset.max || '999', 10);
      const clampQty = (v) => Math.min(Math.max(v, MIN), MAX);
      const getVal = () => {
        let v = parseInt(input.value, 10);
        if (isNaN(v)) v = MIN;
        return clampQty(v);
      };
      if (minus) minus.addEventListener('click', () => { input.value = clampQty(getVal() - 1); });
      if (plus)  plus.addEventListener('click',  () => { input.value = clampQty(getVal() + 1); });
      input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
      input.addEventListener('blur',  () => { input.value = getVal(); });
    });
  },

  init() {
    this.initHeaderScroll();
    this.initToTop();
    this.initProductTabs();
    this.initQtyCounter();
  }
};