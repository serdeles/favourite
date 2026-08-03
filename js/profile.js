/* =========================================================
   profile.js — логика страницы личного кабинета (profile.html).
   ========================================================= */
window.App = window.App || {};

App.profile = {

  _inited: false,

  MONTHS: ['января','февраля','марта','апреля','мая','июня',
           'июля','августа','сентября','октября','ноября','декабря'],

  /* ---------- ХЕЛПЕРЫ МОДАЛОК ---------- */
  openModal(el) {
    if (!el) return;
    el.classList.add('active');
    App.lockScroll();
  },
  closeModal(el) {
    if (!el) return;
    el.classList.remove('active');
    if (!App.$('.modal-overlay.active')) App.unlockScroll();
  },

  /* ---------- АКТ СВЕРКИ: заполнение селектов ---------- */
  initReconcile() {
    const fill = (sel, values, current) => {
      if (!sel) return;
      sel.innerHTML = '';
      values.forEach((v) => {
        const opt = document.createElement('option');
        if (Array.isArray(v)) { opt.value = v[0]; opt.textContent = v[1]; }
        else { opt.value = v; opt.textContent = v; }
        sel.appendChild(opt);
      });
      if (current !== undefined) sel.value = String(current);
    };

    const days = [];
    for (let d = 1; d <= 31; d++) days.push(String(d).padStart(2, '0'));
    const monthPairs = this.MONTHS.map((m, i) => [String(i), m]);
    const years = [];
    for (let y = 2010; y <= 2026; y++) years.push(String(y));

    const curDay = '12', curMonth = '7', curYear = '2026';

    fill(App.$('[data-day-from]'),   days,       curDay);
    fill(App.$('[data-month-from]'), monthPairs, curMonth);
    fill(App.$('[data-year-from]'),  years,      curYear);
    fill(App.$('[data-day-to]'),     days,       curDay);
    fill(App.$('[data-month-to]'),   monthPairs, curMonth);
    fill(App.$('[data-year-to]'),    years,      curYear);
  },

  /* Скрыть колонку "Удалить" когда сотрудник один; показать когда 2+ */
  syncEmployeeDelete() {
    const list = App.$('[data-employees]');
    if (!list) return;
    const count = App.$$('.party-row', list).length;
    list.classList.toggle('is-single', count <= 1);
  },

  /* ---------- ДОБАВЛЕНИЕ СОТРУДНИКА ---------- */
  initEmployeeAdd() {
    const modal = App.$('#modalEmployee');
    const form  = App.$('#employeeForm');
    if (!modal || !form) return;

    App.$$('.js-add-employee').forEach(btn =>
      btn.addEventListener('click', () => this.openModal(modal))
    );
    App.$$('.js-close-employee-modal', modal).forEach(btn =>
      btn.addEventListener('click', () => this.closeModal(modal))
    );
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal(modal);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name  = App.$('[data-emp-name]', form).value.trim();
      const post  = App.$('[data-emp-post]', form).value.trim();
      const phone = App.$('[data-emp-phone]', form).value.trim();
      const mail  = App.$('[data-emp-mail]', form).value.trim();
      if (!name || !post || !phone || !mail) return;

      const list = App.$('[data-employees]');
      if (list) list.appendChild(this.buildRow(name, post, phone, mail));

      this.syncEmployeeDelete();
      form.reset();
      this.closeModal(modal);
    });
  },

  buildRow(name, post, phone, mail) {
    const row = document.createElement('div');
    row.className = 'party-row';
    row.innerHTML =
      '<div class="party-row__name"><b></b><span></span></div>' +
      '<div class="party-row__contacts"><span></span><a class="profile-link"></a></div>' +
      '<label class="profile-check party-table__center">' +
        '<input type="checkbox"><span class="profile-check__box"></span></label>' +
      '<div class="party-table__center">' +
        '<button type="button" class="party-del js-del-employee" aria-label="Удалить">−</button></div>';
    App.$('.party-row__name b', row).textContent = name;
    App.$('.party-row__name span', row).textContent = post;
    App.$('.party-row__contacts span', row).textContent = phone;
    const a = App.$('.party-row__contacts a', row);
    a.textContent = mail;
    a.href = 'mailto:' + mail;
    return row;
  },

  /* ---------- УДАЛЕНИЕ СОТРУДНИКА ---------- */
  initEmployeeDelete() {
    const modal = App.$('#modalConfirm');
    if (!modal) return;
    let pending = null;

    document.addEventListener('click', (e) => {
      const del = e.target.closest('.js-del-employee');
      if (del) {
        pending = del.closest('.party-row');
        this.openModal(modal);
        return;
      }
      if (e.target.closest('[data-confirm-delete]')) {
        if (pending) pending.remove();
        pending = null;
        this.syncEmployeeDelete();
        this.closeModal(modal);          // ← модалка закрывается после удаления
      }
    });

    App.$$('.js-close-confirm-modal', modal).forEach(btn =>
      btn.addEventListener('click', () => { pending = null; this.closeModal(modal); })
    );
    modal.addEventListener('click', (e) => {
      if (e.target === modal) { pending = null; this.closeModal(modal); }
    });
  },

  /* ---------- ESCAPE ---------- */
  initEsc() {
    App._escHandlers = App._escHandlers || [];
    App._escHandlers.push(() => {
      const emp = App.$('#modalEmployee');
      const cnf = App.$('#modalConfirm');
      if (emp && emp.classList.contains('active')) this.closeModal(emp);
      if (cnf && cnf.classList.contains('active')) this.closeModal(cnf);
      this.removeColFilter();
    });
  },

  /* =========================================================
     ТАБЛИЦА ЗАКАЗОВ
     ========================================================= */
  STATUS_OPTIONS: {
    status:  ['Счет выставлен', 'На сборке', 'Отгружен', 'Доставлен', 'Отменен'],
    payment: ['Ожидает оплаты', 'Частично оплачен', 'Оплачен', 'Просрочен']
  },
  SORT_LABELS: {
    date:    ['Сначала новые', 'Сначала старые'],
    sum:     ['По убыванию', 'По возрастанию'],
    term:    ['Сначала близкие', 'Сначала дальние']
  },

  table: null,
  body: null,
  rows: [],
  filters: {},
  mobileFilterCols: null,
  mobileLabelByCol: null,

  initOrders() {
    this.table = App.$('[data-orders-table]');
    if (!this.table) return;
    this.body = App.$('[data-orders-body]', this.table);
    this.rows = App.$$('tr', this.body);

    App.$$('th.is-sortable', this.table).forEach(th => {
      th.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleColFilter(th);
      });
    });

    // Мобилка (≤768): клик по подписи-ячейке карточки открывает тот же фильтр.
    // Фильтруемые колонки — те, у которых есть is-sortable th.
    this.mobileFilterCols = App.$$('th.is-sortable', this.table).map(th => th.dataset.col);
    this.mobileLabelByCol = {};
    App.$$('th.is-sortable', this.table).forEach(th => {
      this.mobileLabelByCol[th.dataset.col] = th.textContent.trim();
    });

    this.body.addEventListener('click', (e) => {
      // работает только когда thead скрыт (мобильная карточная раскладка)
      if (!window.matchMedia('(max-width: 768px)').matches) return;
      const cell = e.target.closest('td.is-filter-cell');
      if (!cell) return;
      e.stopPropagation();
      const col = cell.dataset.col;
      if (col) this.openColFilterFor(col, cell);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.col-filter') &&
          !e.target.closest('th.is-sortable') &&
          !e.target.closest('td.is-filter-cell')) {
        this.removeColFilter();
      }
    });

    const resetAll = App.$('[data-reset-all]');
    if (resetAll) resetAll.addEventListener('click', () => {
      this.filters = {};
      this.apply();
    });

    this.tagMobileCells();
  },

  removeColFilter() {
    const d = App.$('.col-filter');
    if (d) d.remove();
  },

  toggleColFilter(th) {
    const wasOpen = App.$('.col-filter', th);
    this.removeColFilter();
    if (wasOpen) return;
    th.appendChild(this.buildColFilter(th.dataset.col));
  },

  /* Открыть фильтр колонки, привязав дропдаун к произвольному элементу
     (используется на мобилке — якорь = ячейка карточки) */
  openColFilterFor(col, anchor) {
    const wasOpen = App.$('.col-filter', anchor);
    this.removeColFilter();
    if (wasOpen) return;
    anchor.appendChild(this.buildColFilter(col));
  },

  /* Помечаем ячейки карточки, соответствующие фильтруемым колонкам,
     чтобы на мобилке по ним можно было открыть фильтр + показать треугольник. */
  tagMobileCells() {
    if (!this.body || !this.mobileFilterCols) return;
    App.$$('tr', this.body).forEach(tr => {
      if (tr.classList.contains('data-table__empty')) return;
      App.$$('td', tr).forEach(td => {
        const label = (td.getAttribute('data-label') || '').trim();
        const col = Object.keys(this.mobileLabelByCol)
          .find(c => this.mobileLabelByCol[c] === label);
        if (col) {
          td.classList.add('is-filter-cell');
          td.dataset.col = col;
        }
      });
    });
  },

  buildColFilter(col) {
    const box = document.createElement('div');
    box.className = 'col-filter';
    const f = this.filters[col] || {};
    let html = '';

    // Сортировка есть только у date / sum / term
    if (this.SORT_LABELS[col]) {
      html += '<div class="col-filter__group"><div class="col-filter__title">Сортировка</div>';
      html += this._radio('sort_' + col, 'desc', this.SORT_LABELS[col][0], f.sort === 'desc');
      html += this._radio('sort_' + col, 'asc',  this.SORT_LABELS[col][1], f.sort === 'asc');
      html += '</div>';
    }

    if (col === 'status' || col === 'payment') {
      html += '<div class="col-filter__group"><div class="col-filter__title">Фильтр</div>';
      this.STATUS_OPTIONS[col].forEach(opt => {
        const checked = f.checks && f.checks.indexOf(opt) !== -1;
        html += '<label class="col-filter__opt"><input type="checkbox" value="' + opt + '"' +
                (checked ? ' checked' : '') + '><span>' + opt + '</span></label>';
      });
      html += '</div>';
    } else if (col === 'sum') {
      html += '<div class="col-filter__hr"></div>';
      html += this._range('Сумма, ₽', 'number', f.from, f.to);
    } else if (col === 'date') {
      html += '<div class="col-filter__hr"></div>';
      html += this._range('Период', 'date', f.from, f.to);
    } else if (col === 'term') {
      html += '<div class="col-filter__hr"></div>';
      html += '<div class="col-filter__group"><div class="col-filter__title">Фильтр</div>';
      html += this._radio('term_' + col, 'all',     'Все',                 !f.term);
      html += this._radio('term_' + col, 'overdue', 'Только просроченные', f.term === 'overdue');
      html += this._radio('term_' + col, '7',       'До 7 дней',           f.term === '7');
      html += this._radio('term_' + col, '30',      'До 30 дней',          f.term === '30');
      html += '</div>';
    }

    html += '<div class="col-filter__actions">' +
            '<button type="button" class="profile-btn" data-apply>Применить</button>' +
            '<button type="button" class="col-filter__clear" data-clear>Сбросить</button></div>';

    box.innerHTML = html;
    box.addEventListener('click', (e) => e.stopPropagation());
    App.$('[data-apply]', box).addEventListener('click', () => {
      this.readColFilter(box, col);
      this.apply();
      this.removeColFilter();
    });
    App.$('[data-clear]', box).addEventListener('click', () => {
      delete this.filters[col];
      this.apply();
      this.removeColFilter();
    });
    return box;
  },

  _radio(name, val, label, checked) {
    return '<label class="col-filter__opt col-filter__opt--radio"><input type="radio" name="' + name +
           '" value="' + val + '"' + (checked ? ' checked' : '') +
           '><span>' + label + '</span></label>';
  },

  _range(title, type, from, to) {
    return '<div class="col-filter__group"><div class="col-filter__title">' + title + '</div>' +
           '<div class="col-filter__range">' +
           '<input type="' + type + '" data-from placeholder="от" value="' + (from || '') + '">' +
           '<input type="' + type + '" data-to placeholder="до" value="' + (to || '') + '">' +
           '</div></div>';
  },

  readColFilter(box, col) {
    const f = {};
    const sort = App.$('input[name="sort_' + col + '"]:checked', box);
    if (sort) f.sort = sort.value;

    if (col === 'status' || col === 'payment') {
      f.checks = App.$$('.col-filter__opt input[type="checkbox"]:checked', box)
        .map(i => i.value);
    } else if (col === 'sum' || col === 'date') {
      const from = App.$('[data-from]', box).value;
      const to   = App.$('[data-to]', box).value;
      if (from) f.from = from;
      if (to)   f.to = to;
    } else if (col === 'term') {
      const t = App.$('input[name="term_' + col + '"]:checked', box);
      if (t && t.value !== 'all') f.term = t.value;
    }

    if (Object.keys(f).length) this.filters[col] = f;
    else delete this.filters[col];
  },

  apply() {
    let rows = this.rows.filter(row =>
      Object.keys(this.filters).every(col => this.matchRow(row, col, this.filters[col]))
    );

    let sortCol = null;
    Object.keys(this.filters).forEach(col => {
      if (this.filters[col].sort) sortCol = col;
    });
    if (sortCol) {
      const dir = this.filters[sortCol].sort === 'asc' ? 1 : -1;
      rows.sort((a, b) => this.compareBy(a, b, sortCol) * dir);
    }

    this.body.innerHTML = '';
    rows.forEach(r => this.body.appendChild(r));

    this.tagMobileCells();

    if (!rows.length) {
      const tr = document.createElement('tr');
      tr.className = 'data-table__empty';
      tr.innerHTML = '<td colspan="7">Ничего не найдено</td>';
      this.body.appendChild(tr);
    }

    App.$$('th.is-sortable', this.table).forEach(th => {
      th.classList.toggle('is-active', !!this.filters[th.dataset.col]);
    });

    // подсветка активной колонки в мобильных карточках
    App.$$('td.is-filter-cell', this.body).forEach(td => {
      td.classList.toggle('is-col-active', !!this.filters[td.dataset.col]);
    });

    this.renderBar();
  },

  matchRow(row, col, f) {
    if (col === 'status' || col === 'payment') {
      if (!f.checks || !f.checks.length) return true;
      return f.checks.indexOf(row.dataset[col]) !== -1;
    }
    if (col === 'sum') {
      const v = +row.dataset.sum;
      if (f.from && v < +f.from) return false;
      if (f.to && v > +f.to) return false;
      return true;
    }
    if (col === 'date') {
      const d = row.dataset.date;
      if (f.from && d < f.from) return false;
      if (f.to && d > f.to) return false;
      return true;
    }
    if (col === 'term') {
      const term = row.dataset.term;
      if (!term) return false;
      const days = Math.round((new Date(term) - new Date()) / 86400000);
      if (f.term === 'overdue') return days < 0;
      if (f.term === '7')  return days >= 0 && days <= 7;
      if (f.term === '30') return days >= 0 && days <= 30;
      return true;
    }
    return true;
  },

  compareBy(a, b, col) {
    if (col === 'sum')  return (+a.dataset.sum) - (+b.dataset.sum);
    if (col === 'date') return a.dataset.date < b.dataset.date ? -1 : 1;
    if (col === 'term') {
      const ta = a.dataset.term || '9999-99-99';
      const tb = b.dataset.term || '9999-99-99';
      return ta < tb ? -1 : (ta > tb ? 1 : 0);
    }
    return 0;
  },

  /* Плашка над таблицей: только ссылка «Сбросить фильтры», без текста */
  renderBar() {
    const bar = App.$('[data-active-filters]');
    if (!bar) return;
    const hasFilters = Object.keys(this.filters).length > 0;
    bar.hidden = !hasFilters;
  },

  /* ---------- ЗАГРУЗИТЬ ЕЩЁ ---------- */
  initLoadMore() {
    App.$$('[data-load-more]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.loadMore;
        const body = target === 'orders'
          ? App.$('[data-orders-body]')
          : App.$('[data-log-body]');
        if (!body) return;

        App.$$('tr', body).forEach(r => {
          if (r.classList.contains('data-table__empty')) return;
          const clone = r.cloneNode(true);
          body.appendChild(clone);
          if (target === 'orders') this.rows.push(clone);
        });

        if (target === 'orders') this.tagMobileCells();
      });
    });
  },

  /* ---------- INIT ---------- */
  init() {
    if (this._inited) return;
    this._inited = true;

    if (!App.$('.profile-page')) return;

    // Если пришли на профиль без активной сессии (F5 сбросил вход
    // или зашли гостем по прямой ссылке) — выкидываем на главную.
    if (App.auth && !App.auth.isAuth()) {
      window.location.href = 'index.html';
      return;
    }

    this.initReconcile();
    this.initEmployeeAdd();
    this.initEmployeeDelete();
    this.syncEmployeeDelete();   // ← первичная синхронизация колонки "Удалить"
    this.initEsc();
    this.initOrders();
    this.initLoadMore();
  }
};

(function () {
  const orig = App.includePartials;
  App.includePartials = function () {
    orig.apply(this, arguments);
    // Сначала поднимаем состояние авторизации из sessionStorage,
    // потом инициализируем профиль (ему нужно знать isAuth()).
    if (App.auth && typeof App.auth.init === 'function') App.auth.init();
    App.profile.init();
  };
})();