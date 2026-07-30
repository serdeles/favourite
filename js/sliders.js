/* =========================================================
   sliders.js — главный слайдер, промо-слайдеры, галерея товара.
   Если слайд один — он статичен (без анимации, клонов, автопрокрутки).
   Подключать после utils.js.
   ========================================================= */
window.App = window.App || {};

App.sliders = {

  initMain() {
    const wrapper = App.$('.slider__wrapper');
    if (!wrapper) return;

    const track            = App.$('.slider__track', wrapper);
    const bulletsContainer = App.$('.slider__bullets', wrapper);
    const realSlides       = App.$$('.slider__slide', track);
    const total            = realSlides.length;
    if (total === 0) return;

    // ← ОДИН СЛАЙД: статично, без клона/буллетов/таймера
    if (total === 1) {
      track.style.transition = 'none';
      track.style.transform = 'translateX(0%)';
      if (bulletsContainer) bulletsContainer.style.display = 'none';
      return;
    }

    const firstClone = realSlides[0].cloneNode(true);
    firstClone.setAttribute('aria-hidden', 'true');
    track.appendChild(firstClone);

    let current = 0, timer = null, isJumping = false;

    realSlides.forEach((_, i) => {
      const bullet = document.createElement('div');
      bullet.className = 'slider__bullet';
      const progress = document.createElement('div');
      progress.className = 'progress';
      bullet.appendChild(progress);
      bullet.addEventListener('click', () => goTo(i));
      bulletsContainer.appendChild(bullet);
    });
    const bullets = App.$$('.slider__bullet', bulletsContainer);

    function setActiveBullet(realIndex) {
      bullets.forEach(b => {
        b.classList.remove('active');
        const p = b.querySelector('.progress');
        p.style.transition = 'none';
        p.style.width = '0%';
      });
      const active = bullets[realIndex];
      active.classList.add('active');
      const p = active.querySelector('.progress');
      void p.offsetWidth;
      p.style.transition = '';
      p.style.width = '';
    }

    function nextSlide() {
      if (isJumping) return;
      const nextIndex = current + 1;
      track.style.transition = 'transform 0.6s ease';
      track.style.transform = `translateX(-${nextIndex * 100}%)`;
      if (nextIndex === total) {
        isJumping = true;
        setActiveBullet(0);
        const onEnd = () => {
          track.removeEventListener('transitionend', onEnd);
          track.style.transition = 'none';
          track.style.transform = 'translateX(0%)';
          void track.offsetWidth;
          current = 0;
          isJumping = false;
        };
        track.addEventListener('transitionend', onEnd);
      } else {
        current = nextIndex;
        setActiveBullet(current);
      }
      scheduleNext();
    }

    function goTo(realIndex) {
      if (isJumping) return;
      current = realIndex;
      track.style.transition = 'transform 0.6s ease';
      track.style.transform = `translateX(-${current * 100}%)`;
      setActiveBullet(current);
      scheduleNext();
    }

    function scheduleNext() {
      clearTimeout(timer);
      timer = setTimeout(nextSlide, 3000);
    }

    track.style.transition = 'none';
    track.style.transform = 'translateX(0%)';
    setActiveBullet(0);
    scheduleNext();
  },

  initPromo() {
    App.$$('.promo-slider').forEach(slider => {
      const slides = App.$$('.promo-slider__slide', slider);
      const total  = slides.length;
      if (total === 0) return;

      // ← ОДИН СЛАЙД: показываем статично, без интервала
      if (total === 1) {
        slides[0].style.transition = 'none';
        slides[0].style.transform = 'translateY(0)';
        slides[0].style.zIndex = '1';
        return;
      }

      let current  = 0, isAnimating = false;

      slides.forEach((slide, i) => {
        slide.style.transition = 'none';
        slide.style.transform = i === 0 ? 'translateY(0)' : 'translateY(100%)';
        slide.style.zIndex = i === 0 ? '1' : '0';
      });

      function next() {
        if (isAnimating) return;
        isAnimating = true;
        const prev = current;
        current = (current + 1) % total;

        slides[current].style.transition = 'none';
        slides[current].style.transform = 'translateY(100%)';
        slides[current].style.zIndex = '2';
        void slides[current].offsetWidth;

        slides[current].style.transition = 'transform 0.6s ease';
        slides[current].style.transform = 'translateY(0)';

        slides[prev].style.transition = 'transform 0.6s ease';
        slides[prev].style.zIndex = '1';
        slides[prev].style.transform = 'translateY(-100%)';

        setTimeout(() => {
          slides[prev].style.transition = 'none';
          slides[prev].style.transform = 'translateY(100%)';
          slides[prev].style.zIndex = '0';
          slides[current].style.zIndex = '1';
          isAnimating = false;
        }, 600);
      }

      setInterval(next, 2000);
    });
  },

  initGallery() {
    const wrapper = App.$('.product-gallery__wrapper');
    if (!wrapper) return;

    const track            = App.$('.product-gallery__track', wrapper);
    const bulletsContainer = App.$('.product-gallery__bullets', wrapper);
    const realSlides       = App.$$('.product-gallery__slide', track);
    const total            = realSlides.length;
    if (!track || !bulletsContainer || total === 0) return;

    // ← ОДИН СЛАЙД: статично, без клона/буллетов/таймера
    if (total === 1) {
      track.style.transition = 'none';
      track.style.transform = 'translateX(0%)';
      bulletsContainer.style.display = 'none';
      return;
    }

    const firstClone = realSlides[0].cloneNode(true);
    firstClone.setAttribute('aria-hidden', 'true');
    track.appendChild(firstClone);

    let current = 0, timer = null, isJumping = false;

    realSlides.forEach((_, i) => {
      const bullet = document.createElement('div');
      bullet.className = 'product-gallery__bullet';
      const progress = document.createElement('div');
      progress.className = 'progress';
      bullet.appendChild(progress);
      bullet.addEventListener('click', () => goTo(i));
      bulletsContainer.appendChild(bullet);
    });
    const bullets = App.$$('.product-gallery__bullet', bulletsContainer);

    function setActiveBullet(realIndex) {
      bullets.forEach(b => {
        b.classList.remove('active');
        const p = b.querySelector('.progress');
        p.style.transition = 'none';
        p.style.width = '0%';
      });
      const active = bullets[realIndex];
      active.classList.add('active');
      const p = active.querySelector('.progress');
      void p.offsetWidth;
      p.style.transition = '';
      p.style.width = '';
    }

    function nextSlide() {
      if (isJumping) return;
      const nextIndex = current + 1;
      track.style.transition = 'transform 0.6s ease';
      track.style.transform = `translateX(-${nextIndex * 100}%)`;
      if (nextIndex === total) {
        isJumping = true;
        setActiveBullet(0);
        const onEnd = () => {
          track.removeEventListener('transitionend', onEnd);
          track.style.transition = 'none';
          track.style.transform = 'translateX(0%)';
          void track.offsetWidth;
          current = 0;
          isJumping = false;
        };
        track.addEventListener('transitionend', onEnd);
      } else {
        current = nextIndex;
        setActiveBullet(current);
      }
      scheduleNext();
    }

    function goTo(realIndex) {
      if (isJumping) return;
      current = realIndex;
      track.style.transition = 'transform 0.6s ease';
      track.style.transform = `translateX(-${current * 100}%)`;
      setActiveBullet(current);
      scheduleNext();
    }

    function scheduleNext() {
      clearTimeout(timer);
      timer = setTimeout(nextSlide, 3000);
    }

    track.style.transition = 'none';
    track.style.transform = 'translateX(0%)';
    setActiveBullet(0);
    scheduleNext();
  },

  init() {
    this.initMain();
    this.initPromo();
    this.initGallery();
  }
};