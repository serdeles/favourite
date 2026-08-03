/* =========================================================
   catalog.js — dual-range мощности, форма фильтров,
   модалка фильтров (≤768). Работает только на category/tagged.
   Подключать после utils.js.
   ========================================================= */
window.App = window.App || {};

App.catalog = {

  initPowerRange() {
    const range = App.$('#powerRange');
    if (!range) return;

    const MIN  = parseInt(range.dataset.min, 10);
    const MAX  = parseInt(range.dataset.max, 10);
    const STEP = parseInt(range.dataset.step, 10);

    const slider    = App.$('.range__slider', range);
    const fill      = App.$('[data-role="fill"]', range);
    const thumbFrom = App.$('[data-role="thumb-from"]', range);
    const thumbTo   = App.$('[data-role="thumb-to"]', range);
    const inputFrom = App.$('[data-role="from"]', range);
    const inputTo   = App.$('[data-role="to"]', range);

    let valFrom = MIN;
    let valTo   = MAX;

    const roundStep = (v) => Math.round(v / STEP) * STEP;
    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

    function autoWidth(input) {
      const test = document.createElement('span');
      const cs = getComputedStyle(input);
      test.style.position = 'absolute';
      test.style.visibility = 'hidden';
      test.style.whiteSpace = 'pre';
      test.style.font = cs.font;
      test.style.letterSpacing = cs.letterSpacing;
      test.textContent = input.value || '0';
      document.body.appendChild(test);
      input.style.width = (test.offsetWidth + 2) + 'px';
      test.remove();
    }

    function render() {
      const span = MAX - MIN;
      const pFrom = (valFrom - MIN) / span * 100;
      const pTo   = (valTo - MIN) / span * 100;
      thumbFrom.style.left = pFrom + '%';
      thumbTo.style.left = pTo + '%';
      fill.style.left = pFrom + '%';
      fill.style.width = (pTo - pFrom) + '%';
      inputFrom.value = valFrom;
      inputTo.value = valTo;
      autoWidth(inputFrom);
      autoWidth(inputTo);
    }

    function pxToVal(clientX) {
      const rect = slider.getBoundingClientRect();
      let ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      return roundStep(MIN + ratio * (MAX - MIN));
    }

    function startDrag(isFrom) {
      return (e) => {
        e.preventDefault();
        const move = (ev) => {
          const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
          const v = pxToVal(clientX);
          if (isFrom) valFrom = clamp(v, MIN, valTo - STEP);
          else        valTo   = clamp(v, valFrom + STEP, MAX);
          render();
        };
        const up = () => {
          document.removeEventListener('mousemove', move);
          document.removeEventListener('mouseup', up);
          document.removeEventListener('touchmove', move);
          document.removeEventListener('touchend', up);
        };
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', up);
        document.addEventListener('touchmove', move, { passive: false });
        document.addEventListener('touchend', up);
      };
    }

    thumbFrom.addEventListener('mousedown', startDrag(true));
    thumbFrom.addEventListener('touchstart', startDrag(true), { passive: false });
    thumbTo.addEventListener('mousedown', startDrag(false));
    thumbTo.addEventListener('touchstart', startDrag(false), { passive: false });

    thumbFrom.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowDown') { valFrom = clamp(valFrom - STEP, MIN, valTo - STEP); render(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp')   { valFrom = clamp(valFrom + STEP, MIN, valTo - STEP); render(); }
    });
    thumbTo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowDown') { valTo = clamp(valTo - STEP, valFrom + STEP, MAX); render(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp')   { valTo = clamp(valTo + STEP, valFrom + STEP, MAX); render(); }
    });

    function sanitize(input) {
      input.value = input.value.replace(/\D/g, '').slice(0, 10);
      autoWidth(input);
    }
    inputFrom.addEventListener('input', () => sanitize(inputFrom));
    inputTo.addEventListener('input', () => sanitize(inputTo));

    function commitFrom() {
      let v = parseInt(inputFrom.value, 10);
      if (isNaN(v)) v = MIN;
      valFrom = clamp(roundStep(v), MIN, valTo - STEP);
      render();
    }
    function commitTo() {
      let v = parseInt(inputTo.value, 10);
      if (isNaN(v)) v = MAX;
      valTo = clamp(roundStep(v), valFrom + STEP, MAX);
      render();
    }
    inputFrom.addEventListener('blur', commitFrom);
    inputTo.addEventListener('blur', commitTo);
    inputFrom.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commitFrom(); } });
    inputTo.addEventListener('keydown',   (e) => { if (e.key === 'Enter') { e.preventDefault(); commitTo(); } });

    range.resetRange = () => {
      valFrom = MIN;
      valTo = MAX;
      render();
    };

    render();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { autoWidth(inputFrom); autoWidth(inputTo); });
    }
  },

  initFiltersForm() {
    const form = App.$('#filtersForm');
    if (!form) return;
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('reset', () => {
      const range = App.$('#powerRange');
      setTimeout(() => {
        if (range && typeof range.resetRange === 'function') range.resetRange();
      }, 0);
    });
  },

  initFiltersModal() {
    const page         = App.$('.catalog-page');
    const filtersEl    = App.$('.filters');
    const modalFilters = App.$('#modalFilters');
    const modalBody    = App.$('#modalFiltersBody');
    const toggleBtn    = App.$('[data-filters-toggle]');
    const closeBtn     = App.$('.js-close-filters-modal');
    if (!page || !filtersEl || !modalFilters || !modalBody || !toggleBtn) return;

    const homeParent  = filtersEl.parentNode;
    const placeholder = document.createComment('filters-placeholder');
    homeParent.insertBefore(placeholder, filtersEl);

    const mq = window.matchMedia('(max-width: 768px)');
    let inModal = false;

    function moveToModal() {
      if (inModal) return;
      modalBody.appendChild(filtersEl);
      inModal = true;
    }
    function moveToPage() {
      if (!inModal) return;
      placeholder.parentNode.insertBefore(filtersEl, placeholder);
      inModal = false;
      closeFiltersModal();
    }
    function openFiltersModal() {
      if (!mq.matches) return;
      moveToModal();
      modalFilters.classList.add('active');
      App.lockScroll();
      if (closeBtn) closeBtn.focus();
    }
    function closeFiltersModal() {
      modalFilters.classList.remove('active');
      App.unlockScroll();
    }
    function syncByWidth() {
      if (mq.matches) {
        if (!modalFilters.classList.contains('active')) {
          moveToModal();
          modalFilters.classList.remove('active');
          App.unlockScroll();
        }
      } else {
        moveToPage();
      }
    }

    toggleBtn.addEventListener('click', openFiltersModal);
    if (closeBtn) closeBtn.addEventListener('click', closeFiltersModal);
    modalFilters.addEventListener('click', (e) => {
      if (e.target === modalFilters) closeFiltersModal();
    });

    // Escape фильтров — регистрируем в общий реестр
    App._escHandlers = App._escHandlers || [];
    App._escHandlers.push(() => {
      if (modalFilters.classList.contains('active')) closeFiltersModal();
    });

    if (mq.addEventListener)  mq.addEventListener('change', syncByWidth);
    else if (mq.addListener)  mq.addListener(syncByWidth);

    syncByWidth();
  },

  init() {
    this.initPowerRange();
    this.initFiltersForm();
    this.initFiltersModal();
  }
};