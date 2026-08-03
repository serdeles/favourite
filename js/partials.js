/* =========================================================
   partials.js — общие блоки (шапка, оверлеи, модалки, футер).
   Подключать ПОСЛЕ utils.js.
   Вставка: App.includePartials() ищет [data-include] и заменяет.
   ========================================================= */
window.App = window.App || {};

App.PARTIALS = {

  /* ---------- HEADER ---------- */
  header: `
<header class="header">
  <div class="container header__container">
    <button class="header__burger" aria-label="Меню">
      <img src="images/hgw.svg" alt="" aria-hidden="true">
    </button>
    <a href="index.html" class="header__logo">
      <img src="images/Favourite_Top_Logo.svg" alt="Favourite">
    </a>
    <div class="header__search-block">
      <button class="header__catalog" type="button">КАТАЛОГ</button>
      <form class="header__search" role="search" action="search.html" method="get" autocomplete="off">
        <input type="search" name="q" placeholder="" autocomplete="off"
               role="combobox" aria-autocomplete="list" aria-expanded="false"
               aria-controls="searchSuggest">
        <button class="header__search-icon" type="submit" aria-label="Найти">
          <img src="images/Search_Icon.svg" alt="" aria-hidden="true">
        </button>
        <div class="search-suggest" id="searchSuggest" data-search-suggest role="listbox"></div>
      </form>
    </div>
    <div class="header__icons">
      <button class="header__icon-btn header__icon-btn--user" aria-label="Пользователь" data-user>
        <img src="images/userw.svg" alt="" aria-hidden="true">
        <span class="header__badge header__badge--hidden" aria-hidden="true" data-user-badge></span>
      </button>
      <a class="header__icon-btn header__icon-btn--fav" aria-label="Избранное" data-fav>
        <img src="images/heart-white.svg" alt="" aria-hidden="true">
        <span class="header__badge header__badge--hidden" aria-hidden="true" data-fav-badge></span>
      </a>
     <a class="header__icon-btn header__icon-btn--cart" aria-label="Корзина" data-cart>
  <img src="images/cartw.svg" alt="" aria-hidden="true">
  <span class="header__badge header__badge--hidden" aria-hidden="true" data-cart-badge></span>
</a>
    </div>
    <button class="header__partner" type="button" data-partner-btn>
      <span class="header__partner-guest js-open-partner-modal">СТАТЬ ПАРТНЕРОМ</span>
      <span class="header__partner-auth js-logout">ВЫХОД</span>
    </button>
  </div>
</header>`,

  /* ---------- OVERLAY MENU ---------- */
  overlayMenu: `
<div class="overlay-menu" id="overlayMenu">
 <div class="overlay-menu__icons">
    <button class="overlay-menu__icon-btn overlay-menu__icon-btn--user" aria-label="Пользователь" data-user>
      <img src="images/userw.svg" alt="" aria-hidden="true">
      <span class="header__badge header__badge--hidden" aria-hidden="true" data-user-badge></span>
    </button>
    <a class="overlay-menu__icon-btn overlay-menu__icon-btn--fav" aria-label="Избранное" data-fav>
      <img src="images/heart-white.svg" alt="" aria-hidden="true">
      <span class="header__badge header__badge--hidden" aria-hidden="true" data-fav-badge></span>
    </a>
    <a class="overlay-menu__icon-btn overlay-menu__icon-btn--cart" aria-label="Корзина" data-cart>
      <img src="images/cartw.svg" alt="" aria-hidden="true">
      <span class="header__badge header__badge--hidden" aria-hidden="true" data-cart-badge></span>
    </a>
  </div>
  <button class="overlay-menu__close" aria-label="Закрыть меню">
    <img src="images/close.svg" alt="" aria-hidden="true">
  </button>

  <form class="overlay-menu__search" role="search" action="search.html" method="get" autocomplete="off">
    <input type="search" name="q" placeholder="Поиск" autocomplete="off"
           role="combobox" aria-autocomplete="list" aria-expanded="false"
           aria-controls="searchSuggestMenu">
    <button class="overlay-menu__search-icon" type="submit" aria-label="Найти">
      <img src="images/Search_Icon.svg" alt="" aria-hidden="true">
    </button>
    <div class="search-suggest" id="searchSuggestMenu" data-search-suggest role="listbox"></div>
  </form>

  <nav class="overlay-menu__nav">
    <a href="index.html">ГЛАВНАЯ</a>
    <a href="categories.html">КАТАЛОГ</a>
    <a href="shops.html">МАГАЗИНЫ ПАРТНЕРОВ</a>
    <a href="services.html">СЕРВИСНЫЕ ЦЕНТРЫ</a>
    <a href="policy.html">ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ</a>
    <a href="contacts.html">КОНТАКТЫ</a>
  </nav>
  <button class="overlay-menu__partner" type="button" data-partner-btn>
    <span class="header__partner-guest js-open-partner-modal">Стать партнером</span>
    <span class="header__partner-auth js-logout">Выход</span>
  </button>
</div>`,

  /* ---------- OVERLAY CATALOG ---------- */
  overlayCatalog: `
<div class="overlay-catalog" id="overlayCatalog">
  <button class="overlay-catalog__close" aria-label="Закрыть каталог">
    <img src="images/close.svg" alt="" aria-hidden="true">
  </button>
  <div class="overlay-catalog__content">
    <div class="overlay-catalog__col">
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Дрели, шуруповёрты, миксеры, перфораторы</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Дрели</a></li>
          <li><a href="category.html">Шуруповёрты</a></li>
          <li><a href="category.html">Гайковёрты</a></li>
          <li><a href="category.html">Перфораторы</a></li>
          <li><a href="category.html">Миксеры строительные</a></li>
          <li><a href="category.html">Мотобуры</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Фрезеры и рубанки</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Фрезеры</a></li>
          <li><a href="category.html">Рубанки</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Пневмоинструмент</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Компрессоры</a></li>
          <li><a href="category.html">Краскопульты</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Пылесосы и воздуходувки</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Пылесосы</a></li>
          <li><a href="category.html">Воздуходувки</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Генераторы и зарядные устройства</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Генераторы</a></li>
          <li><a href="category.html">Зарядные устройства</a></li>
          <li><a href="category.html">Пуско-зарядные устройства</a></li>
        </ul>
      </div>
    </div>
    <div class="overlay-catalog__col">
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Пилы</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Пилы циркулярные</a></li>
          <li><a href="category.html">Пилы сабельные</a></li>
          <li><a href="category.html">Пилы цепные</a></li>
          <li><a href="category.html">Пилы ленточные</a></li>
          <li><a href="category.html">Пилы торцовочные</a></li>
          <li><a href="category.html">Лобзики</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Сварочное оборудование</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Сварочные аппараты</a></li>
          <li><a href="category.html">Аппараты для сварки пластиковых труб</a></li>
          <li><a href="category.html">Сварочные маски</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Водоснабжение и полив</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Насосы</a></li>
          <li><a href="category.html">Гидроаккумуляторы</a></li>
          <li><a href="category.html">Опрыскиватели</a></li>
          <li><a href="category.html">Шланги поливочные</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Садовый инструмент</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Газонокосилки</a></li>
          <li><a href="category.html">Триммеры</a></li>
          <li><a href="category.html">Культиваторы</a></li>
          <li><a href="category.html">Снегоуборщики</a></li>
          <li><a href="category.html">Секаторы</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Специнструмент</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Зернодробилки</a></li>
          <li><a href="category.html">Многофункциональный инструмент</a></li>
        </ul>
      </div>
    </div>
    <div class="overlay-catalog__col">
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Шлифовка и полировка</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">УШМ</a></li>
          <li><a href="category.html">Шлифмашины</a></li>
          <li><a href="category.html">Полировальные машины</a></li>
          <li><a href="category.html">Граверы</a></li>
          <li><a href="category.html">Станки точильные</a></li>
          <li><a href="category.html">Станки для заточки цепей</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Тепловое оборудование</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Тепловые пушки</a></li>
          <li><a href="category.html">Тепловентиляторы</a></li>
          <li><a href="category.html">Фены строительные</a></li>
          <li><a href="category.html">Обогреватели</a></li>
        </ul>
      </div>
      <div class="catalog-section">
        <h3 class="catalog-section__title"><a href="category.html">Оснастка и аксессуары</a></h3>
        <ul class="catalog-section__list">
          <li><a href="category.html">Насадки на инструмент</a></li>
          <li><a href="category.html">Оснастка</a></li>
          <li><a href="category.html">Кожухи</a></li>
          <li><a href="category.html">Стойки</a></li>
          <li><a href="category.html">Масло техническое</a></li>
        </ul>
      </div>
    </div>
  </div>
</div>`,

  /* ---------- MODAL PARTNER ---------- */
  modalPartner: `
<div class="modal-overlay" id="modalPartner">
  <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalPartnerTitle">
    <button class="modal__close js-close-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalPartnerTitle">Стать партнером</h2>
    <p class="modal__desc">Для того, чтобы начать работать с&nbsp;нашей компанией, заполните анкету. После обработки данных с&nbsp;вами свяжется менеджер по&nbsp;работе с&nbsp;новыми партнёрами, который предоставит более подробную информацию и&nbsp;ответит на&nbsp;все интересующие вопросы.</p>
    <form class="modal__form" id="partnerForm" novalidate>
      <div class="modal__fields">
        <input class="modal__input" type="text" placeholder="Название организации" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Имя и фамилия" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Должность" autocomplete="off">
        <input class="modal__input" type="tel" placeholder="Телефон" autocomplete="off">
        <input class="modal__input" type="email" placeholder="Электронная почта" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Сайт (опционально)" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Направление деятельности" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Количество торговых точек" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Канал сбыта" autocomplete="off">
        <input class="modal__input" type="text" placeholder="Регион" autocomplete="off">
      </div>
      <textarea class="modal__textarea" placeholder="Комментарий"></textarea>
      <div class="modal__checkbox-row">
        <input class="modal__checkbox" type="checkbox" id="partnerAgree">
        <label class="modal__checkbox-label" for="partnerAgree">Я&nbsp;соглашаюсь на&nbsp;обработку своих персональных данных и&nbsp;принимаю условия <a href="policy.html" class="modal__policy-link" target="_blank">Политики конфиденциальности</a></label>
      </div>
      <button class="modal__submit" type="submit">ОТПРАВИТЬ ЗАЯВКУ</button>
    </form>
  </div>
</div>`,

  /* ---------- MODAL LOGIN ---------- */
  modalLogin: `
<div class="modal-overlay" id="modalLogin">
  <div class="modal modal--login" role="dialog" aria-modal="true" aria-labelledby="modalLoginTitle">
    <button class="modal__close js-close-login-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalLoginTitle">Вход для партнеров</h2>
    <form class="modal__form" id="loginForm" novalidate>
      <div class="modal__fields modal__fields--login">
        <input class="modal__input" type="text" placeholder="Логин" autocomplete="off">
        <input class="modal__input" type="password" placeholder="Пароль" autocomplete="off">
      </div>
      <div class="modal__checkbox-row">
        <input class="modal__checkbox" type="checkbox" id="loginRemember">
        <label class="modal__checkbox-label" for="loginRemember">Запомнить меня на этом устройстве</label>
      </div>
      <button class="modal__submit" type="submit">ВОЙТИ</button>
      <a href="#" class="modal__forgot-link">Я забыл свой логин или пароль</a>
    </form>
  </div>
</div>`,

  /* ---------- MODAL CART EMPTY ---------- */
  modalCartEmpty: `
<div class="modal-overlay" id="modalCartEmpty">
  <div class="modal modal--cart-empty" role="dialog" aria-modal="true" aria-labelledby="modalCartEmptyTitle">
    <button class="modal__close js-close-cart-empty-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalCartEmptyTitle">Корзина пуста</h2>
    <button class="modal__submit js-close-cart-empty-modal" type="button">ОК</button>
  </div>
</div>`,

  /* ---------- MODAL FAV EMPTY ---------- */
  modalFavEmpty: `
<div class="modal-overlay" id="modalFavEmpty">
  <div class="modal modal--fav-empty" role="dialog" aria-modal="true" aria-labelledby="modalFavEmptyTitle">
    <button class="modal__close js-close-fav-empty-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalFavEmptyTitle">В избранном пока пусто</h2>
    <p class="modal__desc">Вы ещё ничего не&nbsp;добавили в&nbsp;избранное.</p>
    <button class="modal__submit js-close-fav-empty-modal" type="button">ОК</button>
  </div>
</div>`,

modalCartRemove: `
<div class="modal-overlay" id="modalCartRemove" role="dialog" aria-modal="true" aria-labelledby="cartRemoveTitle">
  <div class="modal modal--confirm">
    <button class="modal__close js-close-cart-remove" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="cartRemoveTitle">Удалить товар из&nbsp;корзины?</h2>
    <p class="modal__desc" data-remove-name></p>
    <div class="modal__actions">
      <button type="button" class="modal__submit" data-remove-confirm>Удалить</button>
      <button type="button" class="modal__cancel js-close-cart-remove">Отмена</button>
    </div>
  </div>
</div>`,

  /* ---------- MODAL ORDER OK (cart) ---------- */
  modalOrderOk: `
<div class="modal-overlay" id="modalOrderOk">
  <div class="modal modal--order-ok" role="dialog" aria-modal="true" aria-labelledby="modalOrderOkTitle">
    <button class="modal__close js-close-order-ok" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalOrderOkTitle">Заявка принята</h2>
    <p class="modal__desc">Менеджер свяжется с&nbsp;вами в&nbsp;течение рабочего дня, подтвердит наличие и&nbsp;выставит счёт. Отслеживать статус заказа можно в&nbsp;личном кабинете в&nbsp;разделе &laquo;Заказы&raquo;.</p>
    <button class="modal__submit js-order-ok-profile" type="button">ОК</button>
  </div>
</div>`,

  /* ---------- MODAL FILTERS (только category/tagged) ---------- */
  modalFilters: `
<div class="modal-overlay" id="modalFilters">
  <div class="modal modal--filters" role="dialog" aria-modal="true" aria-labelledby="modalFiltersTitle">
    <button class="modal__close js-close-filters-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalFiltersTitle">Фильтры</h2>
    <div class="modal__filters-body" id="modalFiltersBody"></div>
  </div>
</div>`,

  /* ---------- MODAL ADD EMPLOYEE (profile) ---------- */
  modalEmployee: `
<div class="modal-overlay" id="modalEmployee">
  <div class="modal modal--employee" role="dialog" aria-modal="true" aria-labelledby="modalEmployeeTitle">
    <button class="modal__close js-close-employee-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <h2 class="modal__title" id="modalEmployeeTitle">Добавить сотрудника</h2>
    <form class="modal__form" id="employeeForm" novalidate>
      <div class="modal__fields modal__fields--login">
        <input class="modal__input" type="text" placeholder="Имя и фамилия" autocomplete="off" data-emp-name>
        <input class="modal__input" type="text" placeholder="Должность" autocomplete="off" data-emp-post>
        <input class="modal__input" type="tel" placeholder="Телефон" autocomplete="off" data-emp-phone>
        <input class="modal__input" type="email" placeholder="Эл. почта" autocomplete="off" data-emp-mail>
      </div>
      <button class="modal__submit" type="submit">ДОБАВИТЬ СОТРУДНИКА</button>
    </form>
  </div>
</div>`,

  /* ---------- MODAL CONFIRM (profile: удаление сотрудника) ---------- */
  modalConfirm: `
<div class="modal-overlay" id="modalConfirm">
  <div class="modal modal--confirm" role="dialog" aria-modal="true" aria-labelledby="modalConfirmTitle">
    <button class="modal__close js-close-confirm-modal" aria-label="Закрыть">
      <img src="images/close.svg" alt="" aria-hidden="true">
    </button>
    <p class="modal__confirm-text" id="modalConfirmTitle">Вы уверены, что хотите удалить этого сотрудника?</p>
    <div class="modal__confirm-actions">
      <button class="modal__submit modal__submit--outline js-close-confirm-modal" type="button">ОТМЕНА</button>
      <button class="modal__submit" type="button" data-confirm-delete>УДАЛИТЬ</button>
    </div>
  </div>
</div>`,

  /* ---------- FOOTER ---------- */
  footer: `
<footer class="footer">
  <div class="container footer__container">
    <div class="footer__left">
      <div class="footer__logo">
        <img src="images/Favourite_Bottom_Logo.svg" alt="Favourite">
      </div>
      <nav class="footer__menu">
        <a href="index.html">ГЛАВНАЯ</a>
        <a href="categories.html">КАТАЛОГ</a>
        <a href="shops.html">МАГАЗИНЫ ПАРТНЕРОВ</a>
        <a href="services.html">СЕРВИСНЫЕ ЦЕНТРЫ</a>
        <a href="policy.html">ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ</a>
        <a href="contacts.html">КОНТАКТЫ</a>
      </nav>
      <div class="footer__address">г. Москва, Калужское шоссе, 24км, д.&nbsp;1, с.&nbsp;1, БЦ&nbsp;&laquo;Высота&raquo;</div>
      <div class="footer__contacts">
        <div>Тел.: +7&nbsp;495 135-82-72</div>
        <a href="mailto:mail@favourite-tools.ru" class="footer__email">mail@favourite-tools.ru</a>
      </div>
    </div>
    <button class="footer__totop" type="button" aria-label="Наверх">
      <img src="images/top-arrow.svg" alt="" aria-hidden="true">
    </button>
  </div>
  <div class="footer__bottom">
    <div class="footer__line"></div>
    <div class="container">
      <div class="footer__copyright">&copy;&nbsp;2026&nbsp;ООО &laquo;Оптторг&raquo;. All Rights Reserved</div>
    </div>
  </div>
</footer>`
};

App.includePartials = function () {
  document.querySelectorAll('[data-include]').forEach(slot => {
    const key = slot.getAttribute('data-include');
    if (App.PARTIALS[key]) slot.outerHTML = App.PARTIALS[key];
  });

  // Модалка «Избранное пусто» нужна на всех страницах, но в HTML её нет.
  // Инжектим автоматически, если ещё не вставлена (fallback без правки HTML).
  if (!document.getElementById('modalFavEmpty')) {
    document.body.insertAdjacentHTML('beforeend', App.PARTIALS.modalFavEmpty);
  }
};