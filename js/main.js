/* =========================================================
   main.js — точка входа. Подключать ПОСЛЕДНИМ.
   ========================================================= */
(function () {
  function boot() {
    // 1. Вставляем общие блоки в DOM (шапка/оверлеи/модалки/футер)
    App.includePartials();

    // 2. Навешиваем логику на уже готовый DOM
    App.auth.init();       // состояние авторизации + бейджи
    App.overlays.init();   // бургер-меню, каталог, крестики
    App.modals.init();     // партнёр/логин + Escape
    App.sliders.init();    // главный/промо/галерея
    App.catalog.init();    // фильтры (только если есть .catalog-page)
    App.cards.init();      // лайк/цена/корзина
    App.discount.run();
    App.ui.init();         // шапка-скролл, наверх, табы, qty
    App.search.init();     // ← ДОБАВЛЕНО: автодополнение + страница результатов
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();