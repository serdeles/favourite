/* =========================================================
   modals.js — модалки «Стать партнёром» и «Вход».
   Подключать после utils.js, auth.js, overlays.js.
   ========================================================= */
window.App = window.App || {};

// Общий реестр «закрывашек» для Escape (модалки/оверлеи регистрируются сами)
App.closeAll = function () {
  App._escHandlers.forEach(fn => fn());
};
App._escHandlers = App._escHandlers || [];

App.modals = {
  partner: null,
  login: null,
  closePartnerBtn: null,
  closeLoginBtn: null,

  openPartner() {
    if (!this.partner) return;
    this.partner.classList.add('active');
    App.lockScroll();
    this.closePartnerBtn && this.closePartnerBtn.focus();
  },
  closePartner() {
    if (!this.partner) return;
    this.partner.classList.remove('active');
    App.unlockScroll();
  },

  openLogin() {
    if (!this.login) return;
    this.login.classList.add('active');
    App.lockScroll();
    this.closeLoginBtn && this.closeLoginBtn.focus();
  },
  closeLogin() {
    if (!this.login) return;
    this.login.classList.remove('active');
    App.unlockScroll();
  },

  trapFocus(element) {
    if (!element) return;
    const sel = 'a, button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';
    element.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !element.classList.contains('active')) return;
      const focusable = element.querySelectorAll(sel);
      if (!focusable.length) return;
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  },

  init() {
    this.partner         = App.$('#modalPartner');
    this.login           = App.$('#modalLogin');
    this.closePartnerBtn = App.$('.js-close-modal');
    this.closeLoginBtn   = App.$('.js-close-login-modal');

    // Открытие «Стать партнёром» (кнопки в шапке, меню, карточке партнёра)
    App.$$('.js-open-partner-modal').forEach(btn =>
      btn.addEventListener('click', () => this.openPartner())
    );
    if (this.closePartnerBtn) this.closePartnerBtn.addEventListener('click', () => this.closePartner());
    if (this.partner) {
      this.partner.addEventListener('click', (e) => {
        if (e.target === this.partner) this.closePartner();
      });
    }

   // Клик по иконке юзера: гость → логин; auth → переход в профиль
    App.$$('[data-user]').forEach(btn => btn.addEventListener('click', (e) => {
      if (App.auth.isAuth()) {
        // авторизован → на профиль (кроме случая, когда мы уже на профиле —
        // там иконка мёртвая через pointer-events:none, клик не дойдёт)
        window.location.href = 'profile.html';
        return;
      }
      e.preventDefault();
      App.overlays.closeMenu();
      this.openLogin();
    }));
    if (this.closeLoginBtn) this.closeLoginBtn.addEventListener('click', () => this.closeLogin());
    if (this.login) {
      this.login.addEventListener('click', (e) => {
        if (e.target === this.login) this.closeLogin();
      });
    }

     // Отправка формы входа → логинимся (без перехода!)
    const loginForm = App.$('#loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        App.auth.login();
        this.closeLogin();
      });
    }

    // Форма «Стать партнёром» (демо)
    const partnerForm = App.$('#partnerForm');
    if (partnerForm) {
      partnerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const checkbox = partnerForm.querySelector('.modal__checkbox');
        if (!checkbox.checked) {
          checkbox.focus();
          checkbox.style.outline = '2px solid red';
          setTimeout(() => checkbox.style.outline = '', 2000);
          return;
        }
        const submitBtn = partnerForm.querySelector('.modal__submit');
        submitBtn.textContent = 'ОТПРАВЛЕНО ✓';
        submitBtn.style.background = 'var(--green)';
        submitBtn.disabled = true;
        setTimeout(() => {
          this.closePartner();
          partnerForm.reset();
          submitBtn.textContent = 'ОТПРАВИТЬ ЗАЯВКУ';
          submitBtn.style.background = '';
          submitBtn.disabled = false;
        }, 2000);
      });
    }

    // Trap focus
    this.trapFocus(this.partner);
    this.trapFocus(this.login);

    // Регистрируем закрывашки для общего Escape
    App._escHandlers.push(() => {
      if (App.overlays.menu && App.overlays.menu.classList.contains('active'))    App.overlays.closeMenu();
      if (App.overlays.catalog && App.overlays.catalog.classList.contains('active')) App.overlays.closeCatalog();
      if (this.partner && this.partner.classList.contains('active')) this.closePartner();
      if (this.login && this.login.classList.contains('active'))     this.closeLogin();
    });

    // Единственный keydown-Escape на весь сайт
    if (!App._escBound) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') App.closeAll();
      });
      App._escBound = true;
    }
  }
};