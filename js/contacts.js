/* =========================================================
   contacts.js — страница "Контакты" (contacts.html).
   Карта с одной меткой + переключатель Офис/Склад.
   Подключать после utils.js (и после API Яндекса в HTML).
   ========================================================= */
window.App = window.App || {};

App.contacts = {
  map: null,
  placemark: null,
  GREEN: '#00B28B',
  _hintTimer: null,

  initToggle() {
    const wrap = App.$('[data-contacts-toggle]');
    if (!wrap) return;
    this.buttons = App.$$('.contacts-toggle__btn', wrap);

    this.buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('is-active')) return;   // уже активна
        this.buttons.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.showPoint(btn);
      });
    });
  },

  currentBtn() {
    return App.$('.contacts-toggle__btn.is-active') ||
           (this.buttons && this.buttons[0]);
  },

  showPoint(btn) {
    if (!this.map || typeof ymaps === 'undefined') return;
    const coords = (btn.dataset.coords || '').split(',').map(Number);
    if (coords.length !== 2 || coords.some(isNaN)) return;

    const name = btn.dataset.name || '';
    const addr = btn.dataset.addr || '';

    if (!this.placemark) {
      this.placemark = new ymaps.Placemark(coords, {
        balloonContentHeader: name,
        balloonContentBody: addr
      }, {
        iconLayout: this._iconLayout,
        iconShape: { type: 'Rectangle', coordinates: [[-17, -44], [17, 0]] }
      });
      this.map.geoObjects.add(this.placemark);
    } else {
      this.placemark.geometry.setCoordinates(coords);
      this.placemark.properties.set({
        balloonContentHeader: name,
        balloonContentBody: addr
      });
    }

    this.map.setCenter(coords, 15, { checkZoomRange: true, duration: 300 });
  },

  initMap() {
    const el = App.$('[data-contacts-map]');
    if (!el) return;
    if (typeof ymaps === 'undefined') return;

    ymaps.ready(() => {
      const start = this.currentBtn();
      // fallback-центр — координаты офиса (на случай отсутствия активной кнопки)
      const startCoords = start
        ? (start.dataset.coords || '').split(',').map(Number)
        : [55.585247, 37.473118];

      this.map = new ymaps.Map(el, {
        center: startCoords,
        zoom: 15,
        controls: ['zoomControl', 'geolocationControl'],
        behaviors: ['drag', 'dblClickZoom', 'multiTouch']
      }, {
        suppressMapOpenBlock: true
      });

      // --- Зум колёсиком только при Ctrl / Cmd ---
      const behaviors = this.map.behaviors;
      const enableScroll = (e) => {
        if ((e.ctrlKey || e.metaKey) && !behaviors.isEnabled('scrollZoom')) {
          behaviors.enable('scrollZoom');
        }
      };
      const disableScroll = (e) => {
        if ((!e || (!e.ctrlKey && !e.metaKey)) && behaviors.isEnabled('scrollZoom')) {
          behaviors.disable('scrollZoom');
        }
      };
      document.addEventListener('keydown', enableScroll);
      document.addEventListener('keyup', disableScroll);
      window.addEventListener('blur', () => disableScroll());

      el.addEventListener('wheel', (e) => {
        if (!(e.ctrlKey || e.metaKey)) {
          el.classList.add('show-hint');
          clearTimeout(this._hintTimer);
          this._hintTimer = setTimeout(() => el.classList.remove('show-hint'), 1200);
        } else {
          el.classList.remove('show-hint');
        }
      }, { passive: true });

      // Кастомная зелёная метка
      const green = this.GREEN;
      this._iconLayout = ymaps.templateLayoutFactory.createClass(
        '<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:-17px;top:-44px;">' +
          '<path d="M17 0C7.6 0 0 7.6 0 17c0 12 17 27 17 27s17-15 17-27C34 7.6 26.4 0 17 0z" fill="' + green + '"/>' +
          '<circle cx="17" cy="17" r="6" fill="#fff"/>' +
        '</svg>'
      );

      // Ставим начальную метку (Офис)
      if (start) this.showPoint(start);
    });
  },

  init() {
    if (!App.$('.contacts-page')) return;
    this.initToggle();
    this.initMap();
  }
};

(function () {
  const orig = App.includePartials;
  App.includePartials = function () {
    orig.apply(this, arguments);
    App.contacts.init();
  };
})();