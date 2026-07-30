/* =========================================================
   cart.js — иконка корзины (везде) + страница cart.html.
   Также: иконка избранного (везде) + модалка «Избранное пусто».
   Подключать после auth.js, overlays.js, modals.js, ui.js.
   ========================================================= */
window.App = window.App || {};

App.cart = {
  VAT: 0.22,
  DISCOUNT: 0.05,   // скидка лояльности (демо: 3 звезды = 5%). В бою — с сервера.
  LEVEL: 3,         // уровень партнёра (демо). В бою — с сервера. 1 = скидки нет.
  _inited: false,

  /* ---------- Модалка «Корзина пуста» ---------- */
  openEmpty() {
    const m = App.$('#modalCartEmpty');
    if (!m) return;
    m.classList.add('active');
    App.lockScroll();
    const btn = App.$('.js-close-cart-empty-modal', m);
    btn && btn.focus();
  },
  closeEmpty() {
    const m = App.$('#modalCartEmpty');
    if (!m) return;
    m.classList.remove('active');
    if (!App.$('.modal-overlay.active')) App.unlockScroll();
  },

  /* ---------- Модалка «Избранное пусто» ---------- */
  openFavEmpty() {
    const m = App.$('#modalFavEmpty');
    if (!m) return;
    m.classList.add('active');
    App.lockScroll();
    const btn = App.$('.js-close-fav-empty-modal', m);
    btn && btn.focus();
  },
  closeFavEmpty() {
    const m = App.$('#modalFavEmpty');
    if (!m) return;
    m.classList.remove('active');
    if (!App.$('.modal-overlay.active')) App.unlockScroll();
  },

    /* ---------- Модалка подтверждения удаления ---------- */
  askRemove(row) {
    if (!row) return;
    this._rowToRemove = row;
    const rm = App.$('#modalCartRemove');
    if (!rm) { row.remove(); this.afterChange(); return; }  // fallback
    const nameEl = App.$('[data-remove-name]', rm);
    const title  = App.$('.cart-row__title', row);
    if (nameEl) nameEl.textContent = title ? title.textContent.trim() : '';
    rm.classList.add('active');
    App.lockScroll();
    const btn = App.$('[data-remove-confirm]', rm);
    btn && btn.focus();
  },
  closeRemove() {
    const rm = App.$('#modalCartRemove');
    if (!rm) return;
    rm.classList.remove('active');
    this._rowToRemove = null;
    if (!App.$('.modal-overlay.active')) App.unlockScroll();
  },

  /* Есть ли товары в корзине (демо: по видимому бейджу) */
  hasItems() {
    const badge = App.$('[data-cart-badge]');
    return !!(badge && !badge.classList.contains('header__badge--hidden'));
  },

  /* Есть ли товары в избранном (демо: по видимому бейджу) */
  hasFavItems() {
    const badge = App.$('[data-fav-badge]');
    return !!(badge && !badge.classList.contains('header__badge--hidden'));
  },

  /* ---------- Клик по иконке корзины ---------- */
  initIcon() {
    App.$$('[data-cart]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();                 // href нет, но на всякий случай гасим

        if (!App.auth || !App.auth.isAuth()) return;  // гость — болванка

        if (this.hasItems()) {
          window.location.href = 'cart.html';         // есть бейдж → в корзину
        } else {
          if (App.overlays && App.overlays.closeMenu) App.overlays.closeMenu();
          this.openEmpty();                            // нет бейджа → модалка
        }
      });
    });

    // Закрытие модалки «Корзина пуста»
    const m = App.$('#modalCartEmpty');
    if (m) {
      App.$$('.js-close-cart-empty-modal', m).forEach(b =>
        b.addEventListener('click', () => this.closeEmpty())
      );
      m.addEventListener('click', (e) => { if (e.target === m) this.closeEmpty(); });

      App._escHandlers = App._escHandlers || [];
      App._escHandlers.push(() => {
        if (m.classList.contains('active')) this.closeEmpty();
      });
    }
  },

  /* ---------- Клик по иконке избранного ----------
     Работает для гостя и авторизованного одинаково.
     На странице избранного (data-active-icon="fav") иконка «мёртвая»
     через CSS (pointer-events:none), клик сюда не дойдёт. */
  initFavIcon() {
    App.$$('[data-fav]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();                 // <a> без href — гасим на всякий случай

        if (this.hasFavItems()) {
          window.location.href = 'fav.html';           // есть бейдж → в избранное
        } else {
          if (App.overlays && App.overlays.closeMenu) App.overlays.closeMenu();
          this.openFavEmpty();                          // нет бейджа → модалка
        }
      });
    });

    // Закрытие модалки «Избранное пусто»
    const m = App.$('#modalFavEmpty');
    if (m) {
      App.$$('.js-close-fav-empty-modal', m).forEach(b =>
        b.addEventListener('click', () => this.closeFavEmpty())
      );
      m.addEventListener('click', (e) => { if (e.target === m) this.closeFavEmpty(); });

      App._escHandlers = App._escHandlers || [];
      App._escHandlers.push(() => {
        if (m.classList.contains('active')) this.closeFavEmpty();
      });
    }
  },

  /* ---------- Форматирование ---------- */
  format(num) { return num.toLocaleString('ru-RU') + ' ₽'; },

  setText(sel, val) {
    const el = App.$(sel);
    if (el) el.textContent = val;
  },

  /* ---------- Ограничение qty в строке ---------- */
  clampQty(input, v) {
    const MIN = parseInt(input.dataset.min || '1', 10);
    const MAX = parseInt(input.dataset.max || '999', 10);
    return Math.min(Math.max(v, MIN), MAX);
  },

  /* ---------- Страница корзины ---------- */
  initPage() {
    const page = App.$('.cart-page');
    if (!page) return;

    // Гость по прямой ссылке → на главную
    if (App.auth && !App.auth.isAuth()) {
      window.location.href = 'index.html';
      return;
    }

    this.page       = page;
    this.body       = App.$('[data-cart-body]', page);
    this.emptyBlock = App.$('[data-cart-empty]', page);

    // Обработка счётчика количества (плюс/минус/ручной ввод)
    // ВАЖНО: значение читаем ДО изменения. Минус при qty <= 1 → модалка удаления.
    if (this.body) {
      // Ручной ввод в поле
      this.body.addEventListener('input', (e) => {
        const input = e.target.closest('[data-qty-input]');
        if (input) input.value = input.value.replace(/\D/g, '');
        this.recalc();
      });

      // Нормализация значения при потере фокуса
      this.body.addEventListener('blur', (e) => {
        const input = e.target.closest('[data-qty-input]');
        if (!input) return;
        let v = parseInt(input.value, 10);
        if (isNaN(v)) v = 1;
        input.value = this.clampQty(input, v);
        this.recalc();
      }, true);

      // Клики по кнопкам счётчика
      this.body.addEventListener('click', (e) => {
        const minus = e.target.closest('[data-qty-minus]');
        if (minus) {
          const row   = minus.closest('[data-cart-row]');
          const input = App.$('[data-qty-input]', row);
          let cur = parseInt(input ? input.value : '1', 10);
          if (isNaN(cur)) cur = 1;

          if (cur <= 1) {
            // остаётся 0 → это удаление товара, спрашиваем подтверждение
            this.askRemove(row);
            return;
          }

          input.value = this.clampQty(input, cur - 1);
          this.recalc();
          return;
        }

        const plus = e.target.closest('[data-qty-plus]');
        if (plus) {
          const row   = plus.closest('[data-cart-row]');
          const input = App.$('[data-qty-input]', row);
          let cur = parseInt(input ? input.value : '1', 10);
          if (isNaN(cur)) cur = 1;
          input.value = this.clampQty(input, cur + 1);
          this.recalc();
        }
      });
    }

    // Очистить корзину
    const clearBtn = App.$('[data-cart-clear]', page);
    if (clearBtn) clearBtn.addEventListener('click', () => {
      App.$$('[data-cart-row]', this.body).forEach(r => r.remove());
      this.afterChange();
    });

    // Переключение адреса доставки
    const addr = App.$('[data-delivery-address]', page);
    const newRadio = App.$('[data-delivery-new]', page);
    App.$$('input[name="delivery"]', page).forEach(r => {
      r.addEventListener('change', () => {
        const isNew = newRadio && newRadio.checked;
        if (addr) addr.hidden = !isNew;
        if (isNew && addr) addr.focus();
      });
    });

    // Скачать спецификацию (демо)
    const specBtn = App.$('[data-cart-spec]', page);
    if (specBtn) specBtn.addEventListener('click', () => {
      const t = specBtn.textContent;
      specBtn.disabled = true;
      specBtn.textContent = 'Формируем…';
      setTimeout(() => { specBtn.textContent = t; specBtn.disabled = false; }, 1500);
    });

    // Оформить заказ → модалка успеха
    const submitBtn = App.$('[data-cart-submit]', page);
    if (submitBtn) submitBtn.addEventListener('click', () => this.openSuccess());

        // Закрытие модалки успеха
    const s = App.$('#modalOrderOk');
    if (s) {
      // Крестик и клик по фону — просто закрыть (без перехода)
      App.$$('.js-close-order-ok', s).forEach(b =>
        b.addEventListener('click', () => this.closeSuccess())
      );
      s.addEventListener('click', (e) => { if (e.target === s) this.closeSuccess(); });

      // Кнопка «ОК» — переход в личный кабинет
      App.$$('.js-order-ok-profile', s).forEach(b =>
        b.addEventListener('click', () => {
          window.location.href = 'profile.html';
        })
      );

      App._escHandlers = App._escHandlers || [];
      App._escHandlers.push(() => { if (s.classList.contains('active')) this.closeSuccess(); });
    }

        // Модалка подтверждения удаления
    const rm = App.$('#modalCartRemove');
    if (rm) {
      App.$$('.js-close-cart-remove', rm).forEach(b =>
        b.addEventListener('click', () => this.closeRemove())
      );
      rm.addEventListener('click', (e) => { if (e.target === rm) this.closeRemove(); });
      const confirm = App.$('[data-remove-confirm]', rm);
      if (confirm) confirm.addEventListener('click', () => {
        if (this._rowToRemove) { this._rowToRemove.remove(); this._rowToRemove = null; }
        this.closeRemove();
        this.afterChange();
      });
      App._escHandlers = App._escHandlers || [];
      App._escHandlers.push(() => { if (rm.classList.contains('active')) this.closeRemove(); });
    }

    this.recalc();
  },

  /* ---------- Пересчёт строки ---------- */
  rowLineSum(row) {
    const price = parseInt(row.dataset.price, 10) || 0;
    const input = App.$('[data-qty-input]', row);
    let qty = parseInt(input ? input.value : '0', 10);
    if (isNaN(qty) || qty < 1) qty = 1;
    return price * qty;
  },

  /* ---------- Перенумерация строк ---------- */
  renumber() {
    if (!this.body) return;
    App.$$('[data-cart-row]', this.body).forEach((row, i) => {
      const num = App.$('[data-cart-num]', row);
      if (num) num.textContent = (i + 1);
    });
  },

  /* ---------- Полный пересчёт сводки ---------- */
  recalc() {
    if (!this.body) return;
    const rows = App.$$('[data-cart-row]', this.body);

    let totalWithVat = 0;
    let totalQty = 0;

    rows.forEach(row => {
      const line = this.rowLineSum(row);
      totalWithVat += line;
      const input = App.$('[data-qty-input]', row);
      totalQty += parseInt(input ? input.value : '0', 10) || 0;
      const cell = App.$('[data-cart-linesum]', row);
      if (cell) cell.textContent = this.format(line);
    });

    // Скидка есть только со 2 звёзд. При 1 звезде — 0%.
    const discountRate = this.LEVEL >= 2 ? this.DISCOUNT : 0;

    // Цены в каталоге — с НДС. Выделяем базу без НДС.
    const net = Math.round(totalWithVat / (1 + this.VAT));

    // Скидка лояльности — К БАЗЕ БЕЗ НДС (ДО НДС)
    const netDisc = Math.round(net * (1 - discountRate));

    // НДС — на сниженную базу
    const vat = Math.round(netDisc * this.VAT);

        // Итог = сниженная база + НДС на неё
    const total = netDisc + vat;

    this.setText('[data-sum-count]', rows.length);
    this.setText('[data-sum-qty]', totalQty + ' шт.');
    this.setText('[data-sum-net]', this.format(net));
    this.setText('[data-sum-net-disc]', this.format(netDisc));
    this.setText('[data-sum-vat]', this.format(vat));
    this.setText('[data-sum-total]', this.format(total));

    // Строка скидки: показываем только если скидка > 0 (уровень 2+)
    const discRow = App.$('[data-discount-row]');
    if (discRow) discRow.hidden = discountRate === 0;

    this.renumber();
  },

   /* ---------- Реакция на удаление/очистку ---------- */
  afterChange() {
    const rows = App.$$('[data-cart-row]', this.body);
    if (!rows.length) {
      // список пуст → прячем раскладку и заголовок «Корзина», показываем «Корзина пуста»
      const layout = App.$('.cart-layout', this.page);
      if (layout) layout.hidden = true;

      const head = App.$('.catalog-head', this.page);
      if (head) head.hidden = true;

      if (this.emptyBlock) this.emptyBlock.hidden = false;

      if (App.auth && App.auth.hideBadges) App.auth.hideBadges('[data-cart-badge]');
    }
    this.recalc();
  },

  /* ---------- Модалка успеха ---------- */
  openSuccess() {
    const s = App.$('#modalOrderOk');
    if (!s) return;
    s.classList.add('active');
    App.lockScroll();
    const b = App.$('.js-close-order-ok', s);
    b && b.focus();
  },
  closeSuccess() {
    const s = App.$('#modalOrderOk');
    if (!s) return;
    s.classList.remove('active');
    if (!App.$('.modal-overlay.active')) App.unlockScroll();
    // после успешного оформления — очищаем корзину
    if (this.body) App.$$('[data-cart-row]', this.body).forEach(r => r.remove());
    this.afterChange();
  },

  init() {
    if (this._inited) return;
    this._inited = true;
    this.initIcon();
    this.initFavIcon();
    this.initPage();
  }
};

/* Инициализация после вставки партиалов */
(function () {
  const orig = App.includePartials;
  App.includePartials = function () {
    orig.apply(this, arguments);
    if (App.auth && typeof App.auth.init === 'function') App.auth.init();
    App.cart.init();
  };
})();