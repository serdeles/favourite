/* =========================================================
   utils.js — фундамент. Должен подключаться ПЕРВЫМ.
   Создаёт неймспейс App и общие хелперы.
   ========================================================= */
window.App = window.App || {};

App.$  = (selector, context = document) => context.querySelector(selector);
App.$$ = (selector, context = document) => [...context.querySelectorAll(selector)];

// Блокировка/разблокировка прокрутки (используется меню/модалками)
App.lockScroll   = () => document.body.classList.add('menu-open');
App.unlockScroll = () => document.body.classList.remove('menu-open');

// Медиа-хелперы
App.isMobile  = () => window.matchMedia('(max-width: 480px)').matches;
App.isTouchNav = () => window.matchMedia('(max-width: 1023px)').matches;