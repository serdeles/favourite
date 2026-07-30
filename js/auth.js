/* =========================================================
   auth.js — демо-авторизация.
   Сессия в sessionStorage: живёт при переходах по страницам,
   сбрасывается при F5 и при закрытии вкладки/браузера.
   Подключать после utils.js.
   ========================================================= */
window.App = window.App || {};

App.auth = {
  KEY: 'favAuth',
  state: false,
  _inited: false,

  isAuth() { return this.state; },

  apply() {
    document.body.classList.toggle('is-auth', this.state);
  },

  showBadges(selector) {
    App.$$(selector).forEach(b => b.classList.remove('header__badge--hidden'));
  },
  hideBadges(selector) {
    App.$$(selector).forEach(b => b.classList.add('header__badge--hidden'));
  },

  login() {
    this.state = true;
    try { sessionStorage.setItem(this.KEY, '1'); } catch (e) {}
    this.apply();
    this.showBadges('[data-user-badge]');
  },

  logout() {
    this.state = false;
    try { sessionStorage.removeItem(this.KEY); } catch (e) {}
    this.apply();
    this.hideBadges('[data-user-badge]');
  },

  _isReload() {
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.type) return nav.type === 'reload';
      if (performance.navigation) return performance.navigation.type === 1;
    } catch (e) {}
    return false;
  },

  init() {
    if (this._inited) return;
    this._inited = true;

    if (this._isReload()) {
      try { sessionStorage.removeItem(this.KEY); } catch (e) {}
    }

    let stored = false;
    try { stored = sessionStorage.getItem(this.KEY) === '1'; } catch (e) {}
    this.state = stored;

    this.apply();
    if (this.state) this.showBadges('[data-user-badge]');

       App.$$('.js-logout').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.logout();

        // Закрываем меню, если выход был из бургер-оверлея
        if (App.overlays && App.overlays.closeMenu) App.overlays.closeMenu();

        // Страницы «только для авторизованных» — уводим на главную.
        // На остальных остаёмся на месте, переключившись в гостевой режим.
        const authOnly = document.body.matches(
          '.profile-page, .cart-page, .fav-page, [data-active-icon]'
        );
        if (authOnly) {
          window.location.href = 'index.html';
        }
        // иначе — ничего не делаем, класс is-auth уже снят в logout()
      });
    });
  }
};