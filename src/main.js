import '@fontsource-variable/bricolage-grotesque/wdth.css';
import './style.css';
import { buildScene } from './scene.js';
import { CLOCK, STEPS } from './content.js';
import dishes from './dishes.json';
import { pauseScroll, resumeScroll, startScroll, drive, onFrame, pinProgress, scrollToTarget, clamp, lerp, range, smoothstep, easeOutCubic } from './engine.js';

// ---------- helpers
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('');
};
// Three keyframes: night (0), dawn (0.55), morning (1).
const ramp = (a, b, c, t) => (t < 0.55 ? mix(a, b, t / 0.55) : mix(b, c, (t - 0.55) / 0.45));

// ---------- the stage
const stage = document.getElementById('stage');
const scene = buildScene(stage);
const { q, layers } = scene;
const el = {
  skyA: q('#sky-a'), skyB: q('#sky-b'), stars: q('#stars'), moon: q('#moon'), dawn: q('#dawn'),
  far: q('#far'), farlit: q('#farlit'), wall: q('#wall'), glow: q('#glow'), kitchen: q('#kitchen'),
  baker: q('#baker'), doorglass: q('#doorglass'), open: q('#sign-open'), closed: q('#sign-closed'),
  pave: q('#pave'), puddle: q('#puddle'), lamp: q('#lampglow'),
  copy: q('.stage__copy'), hud: q('#hud'), clock: q('#clock'), bar: q('#bar'),
  title: q('#step-title'), text: q('#step-text'),
  bread: [...stage.querySelectorAll('.bread')].map((g) => ({ g, t: +g.dataset.t })),
};

// Beats, as windows of the stage's 0-1 scroll progress:
// 0.00-0.04  hold on the sleeping street
// 0.04-0.86  the clock runs 3:40 -> 7:00; sky, glow and bread follow it (t = 0-1)
// 0.08-0.20  the headline fades
// 0.86-1.00  the street lifts away and the paper page takes over
const RUN = [0.04, 0.86];
const fmt = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
let stepIndex = -1;
let opened = null;

const vh = (v) => `${v}vh`;
const place = (layer, y, scale) => {
  layer.style.transform = `translate3d(0, ${vh(y)}, 0) scale(${scale})`;
};

drive(stage, (p) => {
  const t = range(p, RUN[0], RUN[1]);
  const exit = easeOutCubic(range(p, 0.86, 1));
  const minutes = lerp(CLOCK.from, CLOCK.to, t);

  // Colour of the morning
  el.skyA.setAttribute('stop-color', ramp('#060a18', '#2a3a75', '#6f93c9', t));
  el.skyB.setAttribute('stop-color', ramp('#122049', '#e0917c', '#f4d9b0', t));
  el.far.setAttribute('fill', ramp('#070b20', '#454a82', '#8d9cc6', t));
  el.wall.setAttribute('fill', ramp('#161d40', '#3b487c', '#53689b', t));
  el.pave.setAttribute('fill', ramp('#0c1128', '#2a2f52', '#555b78', t));
  el.stars.style.opacity = String(1 - range(t, 0.12, 0.55));
  el.moon.style.opacity = String(1 - range(t, 0.25, 0.6));
  el.moon.style.transform = `translateY(${lerp(0, 200, smoothstep(range(t, 0.1, 0.65)))}px)`;
  el.dawn.style.opacity = String(smoothstep(range(t, 0.25, 0.75)) * lerp(0.95, 0.55, range(t, 0.8, 1)));
  el.farlit.style.opacity = String(0.7 * (1 - range(t, 0.2, 0.7)));

  // Light in the shop
  const glow = lerp(0.12, 1, easeOutCubic(range(t, 0.05, 0.55)));
  el.glow.style.opacity = String(glow);
  el.kitchen.style.opacity = String(lerp(0.5, 0.95, range(t, 0, 0.3)) * (1 - 0.45 * range(t, 0.7, 1)));
  el.doorglass.style.opacity = String(glow * 0.75);
  el.puddle.style.opacity = String(glow * 0.28 * (1 - range(t, 0.85, 1)));
  el.lamp.style.opacity = String(1 - range(t, 0.45, 0.75));
  el.baker.setAttribute('transform', `translate(${lerp(-24, 24, (Math.sin(t * 14) + 1) / 2)} 0)`);

  // Bread comes out
  for (const b of el.bread) {
    const k = easeOutCubic(range(t, b.t, b.t + 0.07));
    b.g.style.transform = `translateY(${(1 - k) * 46}px)`;
    b.g.style.opacity = String(k);
  }

  // Open sign flips once, at the end
  const isOpen = minutes >= CLOCK.to - 4;
  if (isOpen !== opened) {
    opened = isOpen;
    el.open.style.opacity = isOpen ? '1' : '0';
    el.closed.style.opacity = isOpen ? '0' : '1';
  }

  // Camera: the street pushes toward you; near layers move more
  place(layers.sky, -lerp(0, 5, p) - exit * 9, lerp(1.1, 1.04, p));
  place(layers.skyline, -lerp(0, 2, p) - exit * 22, lerp(1, 1.04, easeOutCubic(t)));
  place(layers.shop, -exit * 46, lerp(1, 1.06, easeOutCubic(t)));
  place(layers.fg, lerp(0, 2, t) - exit * 116, lerp(1, 1.08, easeOutCubic(t)));

  // Headline
  const hOut = range(p, 0.08, 0.2);
  el.copy.style.opacity = String(1 - hOut);
  el.copy.style.transform = `translate3d(0, ${-hOut * 6}vh, 0)`;
  el.copy.style.visibility = hOut >= 1 ? 'hidden' : '';

  // Clock card
  el.clock.textContent = fmt(minutes);
  el.bar.style.transform = `scaleX(${t})`;
  let i = 0;
  for (let s = 0; s < STEPS.length; s++) if (minutes >= STEPS[s].t) i = s;
  if (i !== stepIndex) {
    stepIndex = i;
    el.title.textContent = STEPS[i].title;
    el.text.textContent = STEPS[i].text;
  }
  const hudOut = range(p, 0.84, 0.93);
  el.hud.style.opacity = String(1 - hudOut);
  el.hud.style.transform = `translate3d(0, ${hudOut * 5}vh, 0)`;
});

// ---------- nav: light text over the night scene, dark over the paper page
const nav = document.getElementById('nav');
const foot = document.querySelector('.foot');
let navLight = null;
onFrame(() => {
  const covered = easeOutCubic(range(pinProgress(stage).p, 0.86, 1)) > 0.9; // the paper apron fills the screen
  const light = (covered || stage.getBoundingClientRect().bottom < 70) && foot.getBoundingClientRect().top > 70;
  if (light !== navLight) {
    navLight = light;
    nav.classList.toggle('is-light', light);
  }
});
nav.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToTarget(a.getAttribute('href'));
  }),
);

// ---------- dishes: cards from src/dishes.json, details in a dialog
const esc = (t = '') => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TONES = [['#f3d9b8', '#d9a05b'], ['#e7d3cf', '#7a4a3a'], ['#dfe6c9', '#e0a24c'], ['#d8e0ee', '#c98a5a']];
// A drawn cake for entries that have no photo yet
function stand(i) {
  const [bg, cake] = TONES[i % TONES.length];
  return `<svg viewBox="0 0 400 500" role="img" aria-label="Illustration of a cake, shown until a photo is added"><rect width="400" height="500" fill="${bg}"/><ellipse cx="200" cy="372" rx="150" ry="20" fill="#000" opacity=".1"/><rect x="95" y="260" width="210" height="100" rx="12" fill="${cake}"/><rect x="95" y="300" width="210" height="14" fill="#fbf0dc"/><path d="M90 262C90 214 140 222 160 236S210 206 240 236 290 214 310 262Z" fill="#fbf0dc"/><circle cx="200" cy="214" r="16" fill="#c0392b"/></svg>`;
}
const media = (d, i) => (d.image ? `<img src="${esc(d.image)}" alt="${esc(d.title)}" loading="lazy" decoding="async" />` : stand(i));

const grid = document.getElementById('grid');
grid.innerHTML = dishes
  .map(
    (d, i) => `<li data-reveal style="--i:${i % 3}">
      <button class="card" data-i="${i}" aria-haspopup="dialog">
        <span class="card__img">${media(d, i)}${d.sample ? '<em class="chip">Example entry</em>' : ''}</span>
        <span class="card__title">${esc(d.title)}</span>
        <span class="card__meta">${esc(d.date)}${d.source ? ' · ' + esc(d.source) : ''}</span>
        <span class="card__note">${esc(d.advice)}</span>
        <span class="card__cta">Recipe and advice</span>
      </button></li>`,
  )
  .join('');
// reveals added above are observed below; re-query so these cards are included.

const sheet = document.getElementById('sheet');
const fill = (id, html) => (document.getElementById(id).innerHTML = html);
const paras = (t = '') => esc(t).split(/\n{2,}/).map((x) => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('');
let lastFocus = null;
grid.addEventListener('click', (e) => {
  const btn = e.target.closest('.card');
  if (!btn) return;
  const i = +btn.dataset.i, d = dishes[i];
  lastFocus = btn;
  fill('sheet-img', media(d, i));
  fill('sheet-meta', `${esc(d.date)}${d.source ? ' · ' + esc(d.source) : ''}`);
  document.getElementById('sheet-title').textContent = d.title;
  fill('sheet-recipe', paras(d.recipe) || '<p>No recipe written down yet.</p>');
  fill('sheet-link', d.sourceUrl ? `<a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener noreferrer">Original recipe</a>` : '');
  fill('sheet-advice', paras(d.advice) || '<p>No advice yet.</p>');
  sheet.showModal();
  pauseScroll();
  sheet.querySelector('.sheet__scroll').scrollTop = 0;
});
sheet.addEventListener('close', () => { resumeScroll(); lastFocus?.focus(); });
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
document.getElementById('sheet-close').addEventListener('click', () => sheet.close());

// ---------- reveals (visible without script; never leave a blank page)
const targets = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
    { rootMargin: '0px 0px -8% 0px' },
  );
  targets.forEach((t) => io.observe(t));
}
setTimeout(() => targets.forEach((t) => t.classList.add('is-in')), 2500);

// ---------- footer wordmark, fitted edge to edge by measurement
const mark = document.getElementById('mark');
const markText = document.getElementById('mark-text');
function fit() {
  markText.style.fontSize = '100px';
  const w = markText.getBoundingClientRect().width;
  if (w) markText.style.fontSize = `${(mark.clientWidth / w) * 100}px`;
}
document.fonts.ready.then(fit);
addEventListener('resize', fit);

startScroll();
