/* =========================================================
   cards.js — действия в карточках товара (лайк, цена/корзина).
   Делегирование на document. Подключать после auth.js, modals.js.
   ========================================================= */
window.App = window.App || {};

App.cards = {
  init() {
    document.addEventListener('click', (e) => {
      // Кнопка цены: гость → модалка «Стать партнёром»; auth → toggle корзины
      const priceBtn = e.target.closest('.product-card__btn--price');
      if (priceBtn) {
        if (!App.auth.isAuth()) { App.modals.openPartner(); return; }
        const added = priceBtn.classList.toggle('is-added');
        if (added) App.auth.showBadges('[data-cart-badge]');
        return;
      }

      // Кнопка «в избранное»
      const likeBtn = e.target.closest('.product-card__btn--like');
      if (likeBtn) {
        e.stopPropagation();
        const liked = likeBtn.classList.toggle('is-liked');
        const img = likeBtn.querySelector('img');
        if (img) img.src = liked ? 'images/heart-green.svg' : 'images/heart-white.svg';
        if (liked) App.auth.showBadges('[data-fav-badge]');
      }
    });

    // Ховер «сердца» (не-тач)
    document.addEventListener('mouseover', (e) => {
      if (App.isMobile()) return;
      const likeBtn = e.target.closest('.product-card__btn--like');
      if (!likeBtn || likeBtn.classList.contains('is-liked')) return;
      const img = likeBtn.querySelector('img');
      if (img) img.src = 'images/heart-green.svg';
    });

    document.addEventListener('mouseout', (e) => {
      if (App.isMobile()) return;
      const likeBtn = e.target.closest('.product-card__btn--like');
      if (!likeBtn || likeBtn.classList.contains('is-liked')) return;
      const img = likeBtn.querySelector('img');
      if (img) img.src = 'images/heart-white.svg';
    });
  }
};