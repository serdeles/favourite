window.App = window.App || {};

App.discount = {
  // "12 990 ₽" -> 12990
  parse(str) {
    return parseInt(str.replace(/[^\d]/g, ''), 10);
  },
  // 17320 -> "17 320 ₽"
  format(num) {
    return num.toLocaleString('ru-RU') + ' ₽';
  },

  apply(card) {
    const pct = parseInt(card.dataset.discount, 10);
    if (!pct || pct <= 0) return;                 // нет скидки — выходим

    const priceBox = App.$('.product-card__price', card);
    const cur = App.$('.product-card__price-current', card);
    if (!priceBox || !cur) return;

    const current = this.parse(cur.textContent);
    if (!current) return;

    // старая цена = текущая / (1 - pct/100), округление до рубля
    const old = Math.round(current / (1 - pct / 100));

    // плашка (если ещё нет)
    if (!App.$('.product-card__discount', card)) {
      const badge = document.createElement('span');
      badge.className = 'product-card__discount';
      badge.textContent = '-' + pct + '%';
      card.prepend(badge);
    }

    // старая цена (если ещё нет)
    if (!App.$('.product-card__price-old', priceBox)) {
      const oldEl = document.createElement('span');
      oldEl.className = 'product-card__price-old';
      oldEl.textContent = this.format(old);
      priceBox.appendChild(oldEl);
    }
  },

  run() {
    App.$$('.product-card[data-discount]').forEach(c => this.apply(c));
  }
};