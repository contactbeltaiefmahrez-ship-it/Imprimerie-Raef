// Commun à toutes les pages : en-tête, menu, apparitions, boutons aimantés et icône de messages.
import { coarse, loop, still } from './core/loop.js';
import { clamp, damp } from './core/math.js';
import { $, $$, root } from './core/site.js';
import { bubble } from './ui/bubble.js';

/* ───── En-tête : il s’efface quand on lit, revient dès qu’on remonte ───── */
const top = $('[data-top]');
// sur l’accueil, il reste en place tant que dure le récit : les textes s’effacent avant de l’atteindre
const plain = $('[data-scene=places]');
let last = scrollY;
loop.add(({ y, vh }) => {
  if (Math.abs(y - last) < 6) return;
  const from = plain ? plain.offsetTop - vh * 0.5 : 160;
  top.classList.toggle('away', y > last && y > from);
  top.classList.toggle('set', y > (plain ? from : 40));
  last = y;
});

/* ───── Menu ───── */
const sheet = $('[data-sheet]');
const shut = () => sheet.close();
$('[data-menu]').addEventListener('click', () => {
  sheet.showModal();
  root.classList.add('locked');
});
$('[data-shut]').addEventListener('click', shut);
sheet.addEventListener('close', () => root.classList.remove('locked'));
sheet.addEventListener('click', (e) => e.target.closest('a') && setTimeout(shut, 80));
matchMedia('(min-width: 1000px)').addEventListener('change', (e) => e.matches && sheet.open && shut());

/* ───── Changer de langue sans perdre sa place ───── */
$$('[data-swap]').forEach((a) =>
  a.addEventListener('click', () => {
    const to = new URL(a.href);
    to.search = location.search;
    const here = $$('[data-scene]').findLast?.((s) => s.getBoundingClientRect().top <= innerHeight * 0.5);
    to.hash = here && scrollY > innerHeight ? here.dataset.scene : location.hash;
    a.href = to.href;
  }),
);
$('[data-year]').textContent = new Date().getFullYear(); // index.html garde sinon l’année où il a été écrit
$('[data-up]')?.addEventListener('click', (e) => {
  e.preventDefault();
  loop.go(0);
  $('.logo').focus({ preventScroll: true });
});

/* ───── Apparitions : une fois, à l’arrivée ───── */
const eye = new IntersectionObserver(
  (list) =>
    list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      eye.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -9% 0px' },
);
$$('.rise').forEach((el) => eye.observe(el));

/* ───── Parallaxe douce des images : data-drift="0.08" ───── */
const drifting = $$('[data-drift]').map((el) => ({ el, k: +el.dataset.drift, y: 0, top: 0, h: 0, seen: false }));
if (drifting.length && !still.matches) {
  const near = new IntersectionObserver((list) => list.forEach((e) => (drifting.find((d) => d.el === e.target).seen = e.isIntersecting)), { rootMargin: '20%' });
  const measure = () =>
    drifting.forEach((d) => {
      const r = d.el.getBoundingClientRect();
      Object.assign(d, { top: r.top + scrollY - d.y, h: r.height / 1.09 });
    });
  drifting.forEach((d) => near.observe(d.el));
  loop.onResize(measure);
  measure();
  loop.add((f) => {
    for (const d of drifting) {
      if (!d.seen) continue;
      const room = d.h * 0.043; // marge cachée par le cadre
      const goal = clamp((d.top + d.h / 2 - f.y - f.vh / 2) * -d.k, -room, room);
      const y = damp(d.y, goal, 9, f.dt);
      if (Math.abs(y - d.y) < 0.05) continue;
      d.y = y;
      d.el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    }
  });
}

/* ───── Boutons légèrement aimantés ───── */
if (!coarse.matches && !still.matches) {
  let held = null;
  document.addEventListener(
    'pointermove',
    (e) => {
      const btn = e.target.closest?.('.btn');
      if (btn !== held && held) held.style.translate = '';
      held = btn;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const [x, y] = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
      btn.style.translate = `${(clamp(x, -0.5, 0.5) * 9).toFixed(1)}px ${(clamp(y, -0.5, 0.5) * 6).toFixed(1)}px`;
    },
    { passive: true },
  );
}

const icon = $('[data-bubble]');
if (icon) bubble(icon);
