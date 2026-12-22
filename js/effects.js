/* Uses calm, panels, paused and blast from main.js */
(function () {
  const make = (tag, className, parent) => {
    const el = document.createElement(tag);
    el.className = className;
    if (parent) parent.appendChild(el);
    return el;
  };

  /* Build the floating objects */
  const layer = make('div', 'float3d');
  layer.setAttribute('aria-hidden', 'true');
  document.querySelector('#universe').after(layer);

  const faces = {
    cube: ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'],
    gyro: ['rotateY(0deg)', 'rotateY(60deg)', 'rotateY(120deg)', 'rotateX(90deg)'],
    gem: ['rotateY(0deg)', 'rotateY(60deg)', 'rotateY(120deg)'],
    tile: ['none']
  };
  const objects = [
    ['cube', 80], ['gyro', 130], ['tile', 100, '</>'], ['gem', 120],
    ['cube', 46], ['tile', 76, '{ }'], ['gyro', 70], ['tile', 64, '=>']
  ];
  const colours = ['#ff4fa7', '#a77bff', '#22e4ff', '#ff9d2e'];
  const slots = [[6, 16], [83, 13], [86, 43], [79, 70], [8, 71], [2, 43], [21, 9], [68, 10]];

  const items = objects.map(([type, size, text], n) => {
    const item = make('div', 'item', layer);
    item.style.cssText = `--w:${size}px; --d:${(n % 3 + 1) * 18}; --c:${colours[n % 4]}`;
    const bob = make('div', 'bob', item);
    bob.style.animationDelay = `${-n}s`;
    const shape = make('div', `shape ${type}`, bob);
    shape.style.animationDelay = `${-n * 2}s`;
    faces[type].forEach(f => {
      const face = make('i', '', shape);
      face.style.setProperty('--f', f);
      face.textContent = text || '';
    });
    return item;
  });

  /* Split headings into words */
  document.querySelectorAll('.panel h1, .panel h2').forEach(heading => {
    const words = heading.textContent.trim().split(/\s+/);
    heading.textContent = '';
    words.forEach((word, n) => {
      const span = make('span', 'w', heading);
      span.textContent = word;
      span.style.setProperty('--n', n);
      heading.append(' ');
    });
  });

  /* Progress bar and scene dots */
  const meter = make('div', 'meter', document.body);
  const dots = make('nav', 'dots', document.body);
  dots.setAttribute('aria-label', 'Scenes');
  const buttons = panels.map((panel, n) => {
    const button = make('button', '', dots);
    button.type = 'button';
    button.setAttribute('aria-label', `Go to scene ${n + 1}`);
    button.addEventListener('click', () => panel.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
    return button;
  });

  let scene = -1;
  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    meter.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

    const next = Math.max(0, Math.min(panels.length - 1, Math.round(scrollY / panels[0].offsetHeight)));
    if (next === scene) return;
    const first = scene === -1;
    scene = next;

    items.forEach((item, n) => {
      const [x, y] = slots[(n + scene * 3) % slots.length];
      item.style.left = `${x}%`;
      item.style.top = `${y}%`;
    });
    buttons.forEach((b, n) => {
      if (n === scene) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });

    if (!first && !calm && !paused) {
      blast = 0.45;
      [0, 1].forEach(() => {
        const ring = make('div', 'shock', document.body);
        ring.setAttribute('aria-hidden', 'true');
        setTimeout(() => ring.remove(), 1400);
      });
    }
  }
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();

  /* Objects lean away from the pointer */
  addEventListener('pointermove', e => {
    if (calm || paused) return;
    layer.style.setProperty('--px', `${0.5 - e.clientX / innerWidth}px`);
    layer.style.setProperty('--py', `${0.5 - e.clientY / innerHeight}px`);
  }, { passive: true });

  document.querySelector('.pause').addEventListener('click', () => {
    document.documentElement.classList.toggle('paused', paused);
  });
})();