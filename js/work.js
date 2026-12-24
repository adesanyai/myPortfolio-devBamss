/* Uses calm and paused from main.js */
(function () {
  const track = document.querySelector('.track');
  const slides = [...track.querySelectorAll('.project')];
  const tabs = [...document.querySelectorAll('.tab')];
  const prev = document.querySelector('.prev');
  const next = document.querySelector('.next');
  let current = 0;

  document.querySelectorAll('.visual img').forEach(img => {
    img.addEventListener('error', () => img.remove());
    if (img.complete && !img.naturalWidth) img.remove();
  });

  function go(n) {
    const slide = slides[Math.max(0, Math.min(slides.length - 1, n))];
    track.scrollTo({ left: slide.offsetLeft, behavior: calm ? 'auto' : 'smooth' });
  }

  /* Rotate and fade cards according to their position */
  function update() {
    const width = track.clientWidth;
    if (!width) return;
    current = Math.round(track.scrollLeft / width);
    slides.forEach((slide, n) => {
      const offset = Math.max(-1, Math.min(1, (slide.offsetLeft - track.scrollLeft) / width));
      slide.style.setProperty('--o', offset);
      slide.style.setProperty('--a', Math.abs(offset));
      slide.inert = n !== current;
    });
    tabs.forEach((tab, n) => {
      if (n === current) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
  }

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  tabs.forEach((tab, n) => tab.addEventListener('click', () => go(n)));
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', () => { go(current); update(); });
  track.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(current + (e.key === 'ArrowRight' ? 1 : -1));
  });

  /* Mouse swipe (touch screens swipe natively) */
  let startX = null;
  track.addEventListener('pointerdown', e => {
    startX = e.pointerType === 'mouse' && !e.target.closest('a, summary') ? e.clientX : null;
  });
  addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 60) go(current + (e.clientX < startX ? 1 : -1));
    startX = null;
  });

  /* Gentle 3D tilt */
  if (!calm) {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        if (paused || e.pointerType !== 'mouse') return;
        const box = card.getBoundingClientRect();
        card.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 8}deg`);
        card.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -8}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  update();
})();