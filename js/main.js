const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const panels = [...document.querySelectorAll('.panel')];
let blast = 0, paused = false, redraw = () => {};

/* Theme */
function setTheme(t) {
  root.dataset.theme = t;
  $('.theme').setAttribute('aria-label', `Switch to ${t === 'light' ? 'dark' : 'light'} theme`);
  redraw();
}
setTheme(root.dataset.theme);
$('.theme').addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', next); } catch (e) {}
  if (document.startViewTransition && !calm) document.startViewTransition(() => setTheme(next));
  else setTheme(next);
});

/* Mobile menu */
const burger = $('.burger'), menu = $('.menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  root.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  burger.textContent = open ? '✕' : '☰';
  document.querySelectorAll('main, footer, .pause').forEach(el => { el.inert = open; });
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
});
matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));

/* Page transitions and supernova */
const iris = $('.iris');
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (!link) {
    if (!e.target.closest('button, header') && !calm) blast = 1;
    return;
  }
  if (e.metaKey || e.ctrlKey || e.shiftKey || link.target === '_blank') return;
  const url = new URL(link.href);
  if (!/^(https?|file):$/.test(url.protocol) || url.origin !== location.origin) return;
  setMenu(false);
  if (calm || url.pathname === location.pathname) return;
  e.preventDefault();
  iris.style.setProperty('--x', `${e.clientX}px`);
  iris.style.setProperty('--y', `${e.clientY}px`);
  iris.classList.add('go');
  blast = 1;
  setTimeout(() => { location.href = link.href; }, 850);
});
addEventListener('pageshow', e => { if (e.persisted) iris.classList.remove('go'); });

/* Text flies in for each scene */
const observer = new IntersectionObserver(entries => entries.forEach(en => {
  en.target.classList.toggle('seen', en.isIntersecting);
}), { threshold: 0.35 });
panels.forEach(p => observer.observe(p));

$('.pause').addEventListener('click', e => {
  paused = !paused;
  e.target.textContent = paused ? 'Play motion' : 'Pause motion';
});

/* Particle universe (WebGL) */
function universe() {
  const canvas = $('#universe');
  const gl = canvas.getContext('webgl');
  if (!gl) return;

  const vertex = `
    attribute vec3 a, b; attribute float s;
    uniform float mixv, time, intro, boom, aspect, dpr, light;
    uniform vec2 ang, mouse;
    varying vec3 col;
    vec3 turn(vec3 p, float t) { return vec3(p.x*cos(t) - p.z*sin(t), p.y, p.x*sin(t) + p.z*cos(t)); }
    void main() {
      float m = smoothstep(0., 1., clamp(mixv*1.4 - s*.4, 0., 1.));
      float wave = sin(m*3.14159);
      vec3 p = mix(turn(a, ang.x), turn(b, ang.y), m);
      float v = wave*(2. - length(p.xy));
      p.xy = mat2(cos(v), sin(v), -sin(v), cos(v)) * p.xy;
      vec3 r = vec3(sin(s*91.), cos(s*47.), sin(s*233.));
      p += r * (wave*.6 + boom*1.5 + (1. - intro)*4.) * (.3 + s);
      p.xy += .007 * vec2(sin(time*2. + s*60.), cos(time*1.7 + s*80.));
      float k = 3. / max(3. + p.z, .4);
      vec2 c = p.xy * min(aspect*.92, 1.15) * k / vec2(aspect, 1.) + vec2(0., .3);
      vec2 d = (c - mouse) * vec2(aspect, 1.);
      c += normalize(d + .0001) * smoothstep(.3, 0., length(d)) * .16 / vec2(aspect, 1.);
      gl_Position = vec4(c, 0., 1.);
      gl_PointSize = (1. + s*2. + step(.985, s)*5.) * k * dpr;
      col = .55 + .45*cos(6.283*(s*.3 + p.x*.3 + time*.06 + vec3(0., .33, .67)));
      col *= 1. - .4*light;
    }`;
  const fragment = `
    precision mediump float; varying vec3 col;
    void main() {
      float al = smoothstep(.5, .05, length(gl_PointCoord - .5));
      gl_FragColor = vec4(col*al, al);
    }`;

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const count = innerWidth < 760 ? 12000 : 32000;
  const rand = () => Math.random() - 0.5;
  const build = fn => {
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) data.set(fn(i), i * 3);
    return data;
  };
  function words(text, size) {
    const c = document.createElement('canvas');
    c.width = 600; c.height = 240;
    const x = c.getContext('2d');
    x.font = `800 ${size}px Unbounded, sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 300, 120, 590);
    const pixels = x.getImageData(0, 0, 600, 240).data, dots = [];
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 128) dots.push([(i >> 2) % 600, Math.floor((i >> 2) / 600)]);
    }
    return build(() => {
      const [px, py] = dots[Math.floor(Math.random() * dots.length)];
      return [(px - 300) / 300, (120 - py) / 300, rand() * 0.18];
    });
  }
  const shapes = [
    words('devBamss', 116),
    words('</>', 190),
    build(i => {
      const r = Math.random() ** 0.7, t = (i % 4) * Math.PI / 2 + r * 5 + rand() * 0.6;
      const x = Math.cos(t) * r, z = Math.sin(t) * r, y = rand() * 0.15 * (1 - r);
      return [x, y * 0.85 - z * 0.5, y * 0.5 + z * 0.85];
    }),
    build(i => {
      const t = Math.random() * Math.PI * 2;
      if (i % 3 === 0) {
        const r = 0.75 + Math.random() * 0.25;
        return [r * Math.cos(t), r * Math.sin(t) * 0.3 + r * Math.cos(t) * 0.2, r * Math.sin(t)];
      }
      const h = Math.random() * 2 - 1, q = Math.sqrt(1 - h * h) * 0.48;
      return [q * Math.cos(t), h * 0.48, q * Math.sin(t)];
    })
  ];
  const spins = [false, false, true, true];

  function attribute(name, size, data) {
    const buffer = gl.createBuffer(), location = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    return buffer;
  }
  const from = attribute('a', 3, shapes[0]), to = attribute('b', 3, shapes[1]);
  attribute('s', 1, Float32Array.from({ length: count }, Math.random));

  const u = {};
  ['mixv', 'time', 'intro', 'boom', 'aspect', 'dpr', 'light', 'ang', 'mouse']
    .forEach(n => { u[n] = gl.getUniformLocation(program, n); });

  let time = 0, intro = calm ? 1 : 0, at = 0, loaded = 0, mouse = [9, 9];
  redraw = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }

    const target = Math.min(scrollY / panels[0].offsetHeight, 3);
    at = calm ? Math.round(target) : at + (target - at) * 0.08;
    const i = Math.min(Math.floor(at), 2);
    if (i !== loaded) {
      gl.bindBuffer(gl.ARRAY_BUFFER, from); gl.bufferData(gl.ARRAY_BUFFER, shapes[i], gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, to); gl.bufferData(gl.ARRAY_BUFFER, shapes[i + 1], gl.STATIC_DRAW);
      loaded = i;
    }
    const angle = n => spins[n] ? time * 0.35 : Math.sin(time * 0.7) * 0.35;
    const light = root.dataset.theme === 'light';

    gl.uniform1f(u.mixv, at - i);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.intro, intro);
    gl.uniform1f(u.boom, blast);
    gl.uniform1f(u.aspect, w / h);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1f(u.light, light ? 1 : 0);
    gl.uniform2f(u.ang, angle(i), angle(i + 1));
    gl.uniform2f(u.mouse, mouse[0], mouse[1]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  addEventListener('pointermove', e => {
    mouse = [e.clientX / canvas.clientWidth * 2 - 1, 1 - e.clientY / canvas.clientHeight * 2];
  }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') mouse = [9, 9]; });
  addEventListener('resize', redraw);

  redraw();
  if (calm) { addEventListener('scroll', redraw, { passive: true }); return; }
  (function loop() {
    if (!paused) {
      time += 0.016;
      intro += (1 - intro) * 0.035;
      blast *= 0.94;
      redraw();
    }
    requestAnimationFrame(loop);
  })();
}
document.fonts.load('800 100px Unbounded').catch(() => {}).finally(universe);