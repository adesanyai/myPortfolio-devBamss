/* Uses calm from main.js */
(function () {
  const track = document.querySelector('.track');
  const slides = [...track.querySelectorAll('.project')];
  const tabs = [...document.querySelectorAll('.tab')];
  const prev = document.querySelector('.prev');
  const next = document.querySelector('.next');
  let current = -1;

  document.querySelectorAll('.visual img').forEach(img => {
    img.addEventListener('error', () => img.remove());
    if (img.complete && !img.naturalWidth) img.remove();
  });

  const clamp = n => Math.max(0, Math.min(slides.length - 1, n));

  function go(n) {
    track.scrollTo({ left: slides[clamp(n)].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
  }

  /* Only changes the page when a different card reaches the centre */
  function update() {
    if (!track.clientWidth) return;
    const n = clamp(Math.round(track.scrollLeft / track.clientWidth));
    if (n === current) return;
    current = n;
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === n);
      slide.inert = i !== n;
    });
    tabs.forEach((tab, i) => {
      if (i === n) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    prev.disabled = n === 0;
    next.disabled = n === slides.length - 1;
  }

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  tabs.forEach((tab, n) => tab.addEventListener('click', () => go(n)));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(current + (e.key === 'ArrowRight' ? 1 : -1));
  });

  /* Re-align only when the width changes, not when a phone's address bar moves */
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    track.scrollTo({ left: slides[current].offsetLeft, behavior: 'auto' });
  });

  /* Mouse drag (touch screens swipe natively) */
  let startX = null;
  track.addEventListener('pointerdown', e => {
    startX = e.pointerType === 'mouse' && !e.target.closest('a, summary') ? e.clientX : null;
  });
  addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 60) go(current + (e.clientX < startX ? 1 : -1));
    startX = null;
  });

  update();
})();