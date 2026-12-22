// Page des services : une pile de tirages qui suit la lecture, et une recherche qui comprend ce qu’on tape.
import { coarse, still } from './core/loop.js';
import { hash } from './core/math.js';
import { $, $$, dir } from './core/site.js';
import { distance, norm, phon, words } from './ui/text.js';

/* ───── La pile : chaque famille y pose son tirage ───── */
const prints = new Map($$('[data-pile] figure').map((f) => [f.dataset.of, f]));
let [on, depth] = ['', 0];
function lay(id) {
  const print = prints.get(id);
  if (!print || id === on) return;
  on = id;
  print.style.zIndex = ++depth;
  const turn = depth === 1 ? 0 : (hash(depth) - 0.5) * 3.6;
  print.style.transform = `rotate(${turn}deg)`;
  const first = !print.classList.contains('laid') && depth === 1;
  print.classList.add('laid');
  if (first || still.matches) return;
  print.animate([{ transform: `translateY(108%) rotate(${turn + 7 * dir}deg)` }, { transform: `rotate(${turn}deg)` }], { duration: 950, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' });
}
lay(prints.keys().next().value);
const rows = $$('[data-nine] li');
rows.forEach((li) => {
  li.addEventListener('pointerenter', () => !coarse.matches && lay(li.dataset.family));
  li.addEventListener('focusin', () => lay(li.dataset.family));
});
const reading = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && !e.target.parentElement.matches(':hover') && lay(e.target.dataset.family)), { rootMargin: '-46% 0px -46% 0px' });
rows.forEach((li) => reading.observe(li));

/* ───── La recherche ───── */
const input = $('[data-find]');
const [nine, list, none, heard] = ['[data-nine]', '[data-hits]', '[data-none]', '[data-heard]'].map((s) => $(s));
const all = $$('li', list).map((el) => ({ el, keys: words(el.dataset.keys), wide: words(el.dataset.wide), sound: phon(el.dataset.keys).split(' ') }));

/** Rien d’exact : les services dont un mot sonne le plus près de ce qui est tapé. */
function closest(typed) {
  const gap = (r) =>
    Math.max(...typed.map((w) => (w.length < 3 ? 9 : Math.min(...r.sound.filter((k) => k.length > 3).map((k) => distance(w, k.slice(0, w.length + 1)) + Math.abs(w.length - k.length) * 0.1)))));
  const near = all.map((r) => ({ r, d: gap(r) })).filter((x) => x.d <= (typed.join('').length > 5 ? 2.2 : 1.2));
  const best = Math.min(...near.map((x) => x.d));
  return near.filter((x) => x.d <= best + 0.35).map((x) => x.r);
}
function search() {
  const typed = words(input.value);
  const active = norm(input.value).length > 1;
  const match = (pick) => all.filter((r) => typed.every((w) => pick(r).some((k) => k.startsWith(w))));
  const own = match((r) => r.keys);
  const exact = own.length ? own : match((r) => [...r.keys, ...r.wide]); // un mot du service passe avant un mot de sa famille
  const hits = exact.length || !active ? exact : closest(phon(input.value).split(' '));
  all.forEach((r) => (r.el.hidden = !active || !hits.includes(r)));
  list.hidden = !active || !hits.length;
  none.hidden = !active || hits.length > 0;
  nine.hidden = active;
  heard.textContent = active ? (hits.length ? hits.map((r) => $('strong', r.el).textContent).join(', ') : none.firstChild.textContent) : '';
  if (active && hits[0]) lay(hits[0].el.dataset.family);
}
input.addEventListener('input', search);
input.addEventListener('keydown', (e) => e.key === 'Enter' && $('li:not([hidden]) a', list)?.click());
if (input.value) search(); // retour arrière du navigateur
