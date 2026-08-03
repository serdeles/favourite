/* =========================================================
   shops.js — страница "Магазины партнеров" (shops.html).
   Фильтр по городам + метки на Яндекс.Карте (JavaScript API 2.1).
   Метки — кастомные, фирменного зелёного цвета.
   Подключать после utils.js (и после API Яндекса в HTML).
   ========================================================= */
window.App = window.App || {};

App.shops = {
  map: null,
  placemarks: [],
  GREEN: '#00B28B',

  initFilter() {
    const select = App.$('[data-city-select]');
    const reset  = App.$('[data-shops-reset]');
    const grid   = App.$('[data-shops-grid]');
    const empty  = App.$('[data-shops-empty]');
    if (!select || !grid) return;

    const cards = App.$$('.shop-card', grid);

    const applyCity = (city) => {
      let shown = 0;
      cards.forEach(card => {
        const match = (city === 'all') || (card.dataset.city === city);
        card.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
      this.fitMap(city);
    };

    select.addEventListener('change', () => applyCity(select.value));

    if (reset) {
      reset.addEventListener('click', () => {
        select.value = 'all';
        applyCity('all');
      });
    }
  },

  initMap() {
    const el = App.$('[data-shops-map]');
    if (!el) return;
    if (typeof ymaps === 'undefined') return;

    ymaps.ready(() => {
      this.map = new ymaps.Map(el, {
        center: [55.751244, 37.618423],
        zoom: 4,
        controls: ['zoomControl', 'geolocationControl'],
        // все поведения КРОМЕ scrollZoom (зум колёсиком выключен)
        behaviors: ['drag', 'dblClickZoom', 'multiTouch']
      }, {
        suppressMapOpenBlock: true
      });

      // --- Зум колёсиком только при Ctrl / Cmd ---
      const behaviors = this.map.behaviors;

      const enableScroll = (e) => {
        if ((e.ctrlKey || e.metaKey) && !behaviors.isEnabled('scrollZoom')) {
          behaviors.enable('scrollZoom');
          el.classList.remove('is-zoom-locked');
        }
      };
      const disableScroll = (e) => {
        // выключаем, когда Ctrl/Cmd отпущены
        if ((!e || (!e.ctrlKey && !e.metaKey)) && behaviors.isEnabled('scrollZoom')) {
          behaviors.disable('scrollZoom');
        }
      };

      document.addEventListener('keydown', enableScroll);
      document.addEventListener('keyup', disableScroll);
      window.addEventListener('blur', () => disableScroll());

      // Подсказка "Зажмите Ctrl…" при попытке скролла без Ctrl
      el.classList.add('is-zoom-locked');
      el.addEventListener('wheel', (e) => {
        if (!(e.ctrlKey || e.metaKey)) {
          el.classList.add('show-hint');
          clearTimeout(this._hintTimer);
          this._hintTimer = setTimeout(() => el.classList.remove('show-hint'), 1200);
        } else {
          el.classList.remove('show-hint');
        }
      }, { passive: true });

      // --- Метки (как было) ---
      const green = this.GREEN;
      const iconLayout = ymaps.templateLayoutFactory.createClass(
        '<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:-17px;top:-44px;">' +
          '<path d="M17 0C7.6 0 0 7.6 0 17c0 12 17 27 17 27s17-15 17-27C34 7.6 26.4 0 17 0z" fill="' + green + '"/>' +
          '<circle cx="17" cy="17" r="6" fill="#fff"/>' +
        '</svg>'
      );

      App.$$('.shop-card').forEach(card => {
        const coords = (card.dataset.coords || '').split(',').map(Number);
        if (coords.length !== 2 || coords.some(isNaN)) return;

        const name  = App.$('.shop-card__name', card)?.textContent || '';
        const addr  = App.$('.shop-card__addr', card)?.textContent || '';
        const hours = App.$('.shop-card__hours', card)?.textContent || '';

        const pm = new ymaps.Placemark(coords, {
          balloonContentHeader: name,
          balloonContentBody: addr + '<br>' + hours
        }, {
          iconLayout: iconLayout,
          iconShape: {
            type: 'Rectangle',
            coordinates: [[-17, -44], [17, 0]]
          }
        });

        pm.shopCity = card.dataset.city;
        this.map.geoObjects.add(pm);
        this.placemarks.push(pm);
      });

      this.fitMap('all');
    });
  },

  fitMap(city) {
    if (!this.map || typeof ymaps === 'undefined' || !this.placemarks.length) return;
    const visible = (city === 'all')
      ? this.placemarks
      : this.placemarks.filter(pm => pm.shopCity === city);
    if (!visible.length) return;

    const bounds = ymaps.geoQuery(visible).getBounds();
    if (bounds) {
      this.map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 50 });
    }
  },

  init() {
    if (!App.$('.shops-page')) return;
    this.initFilter();
    this.initMap();
  }
};

(function () {
  const orig = App.includePartials;
  App.includePartials = function () {
    orig.apply(this, arguments);
    App.shops.init();
  };
})();