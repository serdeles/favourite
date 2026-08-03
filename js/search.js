/* =========================================================
   search.js — автодополнение в поле поиска шапки + поле поиска
   внутри оверлей-меню (мобильный/планшет) + страница
   результатов (search.html). Подключать после utils.js,
   после partials.js (нужен готовый DOM шапки/оверлея).
   ========================================================= */
window.App = window.App || {};

App.search = {
  // Демо-словарь товаров. В бою — приходит с сервера.
  DATA: [
    'Дрель ударная',
    'Дрель безударная',
    'Дрель угловая',
    'Дрель-шуруповёрт аккумуляторная',
    'Дрель-шуруповёрт с патроном 13 мм',
    'Перфоратор SDS-Plus',
    'Перфоратор SDS-Max',
    'Перфоратор бочковой',
    'Перфоратор аккумуляторный OBS',
    'Шуруповёрт сетевой',
    'Гайковёрт ударный аккумуляторный',
    'Гайковёрт сетевой',
    'Миксер строительный',
    'Миксер двухшпиндельный',
    'Миксер строительный компактный',
    'Мотобур бензиновый',
    'Мотобур с редуктором',
    'Пила циркулярная аккумуляторная',
    'Пила сабельная',
    'Пила цепная',
    'Лобзик аккумуляторный',
    'Фрезер аккумуляторный',
    'Воздуходувка аккумуляторная',
    'Компрессор поршневой безмасляный',
    'Точильный станок',
    'Набор пневмоинструмента из 5 предметов',
    'Аккумуляторная батарея OBS 21/6',
    'Зарядное устройство OBS 1.1',
    'Ножницы по металлу аккумуляторные'
  ],

  MIN: 1,        // минимум символов для показа подсказок
  MAX: 8,        // максимум подсказок в списке

  norm(s) {
    return s.toLowerCase().replace(/ё/g, 'е').trim();
  },

  match(query) {
    const q = this.norm(query);
    if (q.length < this.MIN) return [];
    const starts = [];
    const contains = [];
    this.DATA.forEach(item => {
      const n = this.norm(item);
      if (n.startsWith(q)) starts.push(item);
      else if (n.includes(q)) contains.push(item);
    });
    // сначала совпадения по началу, потом по вхождению
    return starts.concat(contains).slice(0, this.MAX);
  },

  // Подсветка совпавшей части
  highlight(text, query) {
    const n = this.norm(text);
    const q = this.norm(query);
    const idx = n.indexOf(q);
    if (idx === -1) return this.escape(text);
    const before = this.escape(text.slice(0, idx));
    const mid    = this.escape(text.slice(idx, idx + q.length));
    const after  = this.escape(text.slice(idx + q.length));
    return before + '<b>' + mid + '</b>' + after;
  },

  escape(s) {
    return s.replace(/[&<>"]/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
    }[c]));
  },

  /* ---------- Автодополнение (шапка + оверлей-меню) ---------- */
  initSuggest() {
    // Инициализируем ВСЕ формы поиска: десктопную в шапке
    // и мобильную/планшетную внутри оверлей-меню.
    const forms = App.$$('.header__search, .overlay-menu__search');
    forms.forEach(form => this.bindForm(form));
  },

  // Навешивает логику автодополнения на одну конкретную форму
  bindForm(form) {
    const input = App.$('input[type="search"]', form);
    const box   = App.$('[data-search-suggest]', form);
    if (!input || !box) return;

    let active = -1;   // индекс выделенной подсказки (клавиатура)
    let items = [];

    const render = () => {
      items = this.match(input.value);
      active = -1;
      if (!items.length) { this.close(box); return; }
      box.innerHTML = items.map((it, i) =>
        '<button type="button" class="search-suggest__item" data-i="' + i + '">' +
          this.highlight(it, input.value) +
        '</button>'
      ).join('');
      box.classList.add('is-open');
    };

    const go = (value) => {
      window.location.href = 'search.html?q=' + encodeURIComponent(value);
    };

    input.addEventListener('input', render);

    input.addEventListener('focus', () => {
      if (input.value.trim().length >= this.MIN) render();
    });

    // Навигация клавиатурой
    input.addEventListener('keydown', (e) => {
      if (!box.classList.contains('is-open')) return;
      const btns = App.$$('.search-suggest__item', box);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        active = Math.min(active + 1, btns.length - 1);
        this.setActive(btns, active);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        active = Math.max(active - 1, 0);
        this.setActive(btns, active);
      } else if (e.key === 'Enter') {
        if (active > -1 && items[active]) {
          e.preventDefault();
          go(items[active]);
        }
      } else if (e.key === 'Escape') {
        this.close(box);
      }
    });

    // Клик по подсказке
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('.search-suggest__item');
      if (!btn) return;
      const i = parseInt(btn.dataset.i, 10);
      if (items[i]) go(items[i]);
    });

    // Сабмит формы (в т.ч. клик по иконке-лупе)
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (v.length) go(v);
    });

    // Клик вне этой формы — закрыть её дропдаун
    document.addEventListener('click', (e) => {
      if (!form.contains(e.target)) this.close(box);
    });
  },

  setActive(btns, idx) {
    btns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
  },

  close(box) {
    box.classList.remove('is-open');
    box.innerHTML = '';
  },

  /* ---------- Страница результатов (search.html) ---------- */
  initResultsPage() {
    const page = App.$('.search-page');
    if (!page) return;

    const params = new URLSearchParams(window.location.search);
    const q = (params.get('q') || '').trim();

    const qEl    = App.$('[data-search-query]', page);
    const list   = App.$('[data-search-results]', page);
    const empty  = App.$('[data-search-empty]', page);
    const count  = App.$('[data-search-count]', page);

    if (qEl) qEl.textContent = q;

    // Подставляем запрос в поле шапки
    const headerInput = App.$('.header__search input[type="search"]');
    if (headerInput && q) headerInput.value = q;

    const results = q ? this.match2(q) : [];

    if (count) count.textContent = results.length;

    if (!results.length) {
      if (empty) empty.hidden = false;
      if (list) list.hidden = true;
      return;
    }

    if (empty) empty.hidden = true;
    if (list) {
      list.hidden = false;
      list.innerHTML = results.map(item =>
        '<a class="search-result" href="product.html">' +
          '<span class="search-result__title">' +
            this.highlight(item, q) +
          '</span>' +
          '<span class="search-result__cat">Каталог / Инструмент</span>' +
        '</a>'
      ).join('');
    }
  },

  // на странице результатов показываем все совпадения (без лимита MAX)
  match2(query) {
    const q = this.norm(query);
    const starts = [];
    const contains = [];
    this.DATA.forEach(item => {
      const n = this.norm(item);
      if (n.startsWith(q)) starts.push(item);
      else if (n.includes(q)) contains.push(item);
    });
    return starts.concat(contains);
  },

  init() {
    this.initSuggest();
    this.initResultsPage();
  }
};
