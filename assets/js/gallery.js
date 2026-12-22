// Galerie : filtrer sans coupure, regarder de près, passer d’une image à l’autre.
import { coarse, still } from './core/loop.js';
import { clamp } from './core/math.js';
import { $, $$, dir } from './core/site.js';

const items = $$('[data-hang] li');
const buttons = $$('[data-show]');
/** Applique un changement avec une transition native quand le navigateur en est capable. Se termine toujours. */
function smoothly(change) {
  if (!document.startViewTransition || still.matches) {
    change();
    return Promise.resolve();
  }
  const move = document.startViewTransition(change);
  move.ready.catch(() => null); // une transition de page déjà en cours l’emporte : le changement a lieu quand même
  return move.finished.catch(() => null);
}

/* ───── Filtre ───── */
const families = new Set(buttons.map((b) => b.dataset.show));
function show(family, push = true) {
  const change = () => {
    items.forEach((li) => (li.hidden = !!family && li.dataset.family !== family));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.show === family)));
  };
  const seen = items.filter((li) => li.getBoundingClientRect().top < innerHeight * 1.5);
  seen.forEach((li) => (li.style.viewTransitionName = `print-${li.id}`)); // chaque image garde son identité pendant le mouvement
  smoothly(change).then(() => items.forEach((li) => (li.style.viewTransitionName = '')));
  if (push) {
    const url = new URL(location.href);
    family ? url.searchParams.set('f', family) : url.searchParams.delete('f');
    url.hash = '';
    history.replaceState(null, '', url);
  }
  $(`[data-show="${family}"]`).scrollIntoView({ block: 'nearest', inline: 'center', behavior: still.matches ? 'instant' : 'smooth' });
}
buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.show)));
const first = new URLSearchParams(location.search).get('f');
if (first && families.has(first)) show(first, false);

/* ───── Vue rapprochée ───── */
const viewer = $('[data-viewer]');
const big = $('[data-big]');
const plate = $('[data-plate]');
const loupe = $('[data-loupe]');
let at = 0;
const visible = () => items.filter((li) => !li.hidden);
const link = (li) => $('a', li);

function fill(li) {
  const a = link(li);
  const im = $('img', a);
  at = items.indexOf(li);
  big.width = im.getAttribute('width');
  big.height = im.getAttribute('height');
  big.src = im.currentSrc || im.src; // déjà en mémoire : l’image nette la remplace dès qu’elle arrive
  big.alt = im.alt;
  const sharp = new Image();
  sharp.src = a.href;
  sharp.decode().then(() => at === items.indexOf(li) && (big.src = a.href), () => null);
  loupe.style.backgroundImage = '';
  $('[data-title]').textContent = im.alt;
  const more = $('[data-family]', viewer);
  more.href = a.dataset.more;
  more.textContent = a.dataset.name;
  $('.btn', viewer).href = a.dataset.ask;
}
function open(li) {
  const im = $('img', li);
  im.style.viewTransitionName = 'print';
  smoothly(() => {
    im.style.viewTransitionName = '';
    fill(li);
    big.style.viewTransitionName = 'print';
    viewer.showModal();
    document.documentElement.classList.add('locked');
  });
  history.replaceState(null, '', `#${li.id}`);
}
function shut() {
  const im = $('img', items[at]);
  smoothly(() => {
    viewer.close();
    big.style.viewTransitionName = '';
    im.style.viewTransitionName = 'print';
  }).then(() => (im.style.viewTransitionName = ''));
}
viewer.addEventListener('close', () => {
  document.documentElement.classList.remove('locked');
  history.replaceState(null, '', location.pathname + location.search);
  link(items[at]).focus({ preventScroll: false });
});
viewer.addEventListener('cancel', (e) => {
  e.preventDefault();
  shut();
});
$('[data-shut-view]').addEventListener('click', shut);
items.forEach((li) =>
  link(li).addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(li);
  }),
);
/** `step` : 1 pour la suivante, -1 pour la précédente. */
function turn(step) {
  const list = visible();
  const next = list[(list.indexOf(items[at]) + step + list.length) % list.length];
  fill(next);
  history.replaceState(null, '', `#${next.id}`);
  if (still.matches) return;
  big.style.viewTransitionName = '';
  big.animate([{ opacity: 0, transform: `translateX(${step * 46 * dir}px) rotate(${step * 0.8 * dir}deg)` }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' });
}
$('[data-next]').addEventListener('click', () => turn(1));
$('[data-prev]').addEventListener('click', () => turn(-1));
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') turn((e.key === 'ArrowRight' ? 1 : -1) * dir);
});

/* ───── Le compte-fils : la loupe de l’imprimeur ───── */
const ZOOM = 1.9;
plate.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || coarse.matches) return;
  const r = big.getBoundingClientRect();
  const [x, y] = [e.clientX - r.left, e.clientY - r.top];
  const inside = x > 0 && y > 0 && x < r.width && y < r.height;
  loupe.classList.toggle('on', inside);
  plate.style.cursor = inside ? '' : 'default';
  if (!inside) return;
  if (!loupe.style.backgroundImage) loupe.style.backgroundImage = `url("${link(items[at]).href.replace('-1200.', '-full.')}")`;
  const p = plate.getBoundingClientRect();
  loupe.style.transform = `translate3d(${e.clientX - p.left}px,${e.clientY - p.top}px,0)`;
  loupe.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
  loupe.style.backgroundPosition = `${104 - x * ZOOM}px ${104 - y * ZOOM}px`;
});
plate.addEventListener('pointerleave', () => loupe.classList.remove('on'));

/* ───── Du doigt : on fait glisser ───── */
let swipe = null;
plate.addEventListener('pointerdown', (e) => e.pointerType !== 'mouse' && (swipe = swipe ? null : { id: e.pointerId, x: e.clientX, y: e.clientY }));
plate.addEventListener('pointermove', (e) => {
  if (swipe?.id !== e.pointerId) return;
  const dx = e.clientX - swipe.x;
  if (Math.abs(dx) > Math.abs(e.clientY - swipe.y)) big.style.transform = `translateX(${dx * 0.6}px) rotate(${clamp(dx / 90, -3, 3)}deg)`;
});
const end = (e) => {
  if (swipe?.id !== e.pointerId) return;
  const [dx, dy] = [e.clientX - swipe.x, e.clientY - swipe.y];
  swipe = null;
  big.style.transform = '';
  if (e.type === 'pointerup' && Math.abs(dx) > Math.max(48, Math.abs(dy))) turn(-Math.sign(dx) * dir);
};
plate.addEventListener('pointerup', end);
plate.addEventListener('pointercancel', end);

/* ───── Lien direct vers une image ───── */
const wanted = items.find((li) => li.id === decodeURIComponent(location.hash.slice(1)));
if (wanted) {
  if (wanted.hidden) show('', false);
  wanted.scrollIntoView({ block: 'center' });
  open(wanted);
}
