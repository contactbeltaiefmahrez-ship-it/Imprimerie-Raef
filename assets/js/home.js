// Le récit de l’accueil. Le défilement choisit la scène, la scène commande la feuille, le soleil et les textes.
// La page est mesurée au chargement et au redimensionnement seulement, jamais pendant le mouvement.
import { coarse, loop, still } from './core/loop.js';
import { clamp, damp, light, mix, smooth } from './core/math.js';
import { $, $$, dir, fontsFor, memo, openStudio, root, rtl, site } from './core/site.js';
import { scenes } from './paper/scenes.js';
import { Wall } from './ui/wall.js';

const canvas = $('[data-studio]');
const sun = $('[data-sun]');
const cue = $('[data-cue]');
const theme = $('meta[name=theme-color]');
const parts = $$('[data-scene]').map((el) => ({ el, id: el.dataset.scene, text: $('.say, .cap', el), start: 0 }));
const N = parts.length;
const TABLE = parts.findIndex((p) => p.id === 'table');
const calm = () => still.matches;
const dwell = new Array(N).fill(0);
const pointer = [0, 0];

/** Clarté du fond de chaque scène : elle décide de la couleur de l’en-tête. */
const clarity = scenes.map((s) => light(s.bg).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0));

/** En paysage, ces objets sortent du côté du texte : il s’efface avant leur passage, et le suivant attend qu’ils soient loin. */
const CROSSING = new Set(['print', 'wear', 'gift', 'shade', 'wrap', 'unroll']);

let stage = null;
let wall = null;
let beside = false; // le texte est à côté de l’objet, et non dessous
let g = 0; // position continue dans le récit
let lead = -1;
let lit = -2;
let intro = 1; // la première feuille entre en scène
let end = 0; // défilement où le pied de page commence à recouvrir la scène

parts.forEach((p) => [...(p.text?.children ?? [])].forEach((c, i) => c.style.setProperty('--i', i)));

/* ───── Mesures ───── */
function measure() {
  for (const p of parts) p.start = p.el.offsetTop;
  const last = parts[N - 1];
  end = last.start + last.el.offsetHeight - loop.frame.vh;
  if (!stage) return;
  stage.resize();
  beside = stage.W / stage.safe >= 0.95;
  for (const p of parts) {
    if (!p.text || p.id === 'table') continue;
    const r = p.text.getBoundingClientRect();
    const top = r.top - p.text.offsetParent.getBoundingClientRect().top;
    stage.arrange(p.id, beside ? (rtl ? r.left : stage.W - r.right) : [top > 300 ? 84 : 66, top - 6]);
  }
  const box = $('.stay', parts[TABLE].el).getBoundingClientRect();
  const cap = parts[TABLE].text.getBoundingClientRect();
  wall.lay(stage, stage.W, stage.H, { l: cap.left, r: cap.right, t: cap.top - box.top, b: cap.bottom - box.top });
}

/** Scène en cours, et part de la suivante déjà entrée. */
function locate({ y, vh }) {
  let i = 0;
  while (i < N - 1 && y >= parts[i + 1].start - 1) i++;
  return [i, i < N - 1 ? clamp((y - (parts[i + 1].start - vh)) / vh) : 0];
}
/** Avancement du geste : il commence quand l’objet arrive et s’achève pendant qu’on lit encore. */
function progress({ y, vh }, k) {
  const p = parts[k];
  const early = k ? vh * 0.2 : 0;
  const pinned = (k === N - 1 ? end : parts[k + 1].start - vh) - p.start;
  return clamp((y - p.start + early) / Math.max(1, pinned + early + vh * 0.04));
}

/* ───── La course du soleil ───── */
const [disc, bite] = $$('circle', sun);
function shine(at) {
  const k = at / (N - 1);
  const a = (k * 2 - 1) * 0.848 * dir;
  const [x, y] = [60 + 72 * Math.sin(a), 81.6 - 72 * Math.cos(a)];
  // la nuit, l’astre devient croissant
  const moon = smooth(8.3, 9, at) * (1 - smooth(9.2, 9.8, at));
  disc.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
  bite.setAttribute('transform', `translate(${(x - (12 - moon * 9.6) * dir).toFixed(2)} ${(y - moon * 1.6).toFixed(2)})`);
}

/* ───── Une image ───── */
function frame(f) {
  const [i, enter] = locate(f);
  const quiet = calm();
  const goal = quiet ? Math.round(i + enter) : i + enter;
  if (Math.abs(goal - g) > 1.5) g = goal - Math.sign(goal - g) * 1.2; // un grand saut ne rejoue pas tout le récit
  g = quiet ? goal : damp(g, goal, coarse.matches ? 13 : 9, f.dt);
  if (Math.abs(g - goal) < 0.0005) g = goal;
  for (let k = 0; k < N; k++) dwell[k] = quiet ? (parts[k].id === 'cut' ? 0.6 : 0.88) : damp(dwell[k], progress(f, k), 7, f.dt);

  const passing = beside && CROSSING.has(parts[i].id);
  const reading = enter > (passing ? 0.78 : 0.56) ? i + 1 : enter < (passing ? 0.14 : 0.3) ? i : -1;
  if (reading !== lit) {
    lit = reading;
    parts.forEach((p, k) => p.el.classList.toggle('on', k === lit));
  }
  const now = Math.round(g);
  if (now !== lead) {
    lead = now;
    // sous la toile, la page prend la même couleur : rien ne clignote au chargement ni au rebond du défilement
    theme.content = document.body.style.backgroundColor = scenes[now].bg;
  }
  const at = Math.min(Math.floor(g), N - 2);
  root.classList.toggle('night', mix(clarity[at], clarity[at + 1], smooth(0.04, 0.96, g - at)) < 0.2);
  root.classList.toggle('mist', !!wall?.wide && Math.abs(g - TABLE) < 0.3);
  cue.classList.toggle('off', f.y > 30);
  sun.classList.toggle('on', f.y > 30 && g < TABLE - 0.5);
  shine(g);

  if (!stage || stage.lost || loop.resting()) return;
  const out = Math.max(0, f.y - end);
  if (out >= f.vh) return;
  intro = quiet ? 0 : damp(intro, 0, 1.9, f.dt);
  Object.assign(stage.offset, { y: out * (beside ? 0.4 : 1) + intro * stage.H * 0.62, roll: intro * 0.5 * dir, yaw: intro * -1.5 * dir });
  if (i === TABLE || i + 1 === TABLE) wall.step(stage, dwell[TABLE], f.dt, i === TABLE);
  stage.render({ g, dwell, time: quiet ? 1.2 : f.t, dt: f.dt, wind: f.wind, pointer });
  if (i >= TABLE - 6) stage.loadPhotos(site.atlas);
  if (Math.abs(f.vel) < 0.02) stage.warm(i);
}

/* ───── Le pointeur : un regard, un tour de main ───── */
let grab = null;
const main = $('#main');
main.addEventListener('pointerdown', (e) => {
  if (e.button || e.target.closest('button, input, form, a:not([data-print])')) return;
  grab = { id: e.pointerId, x: e.clientX, y: e.clientY, v: 0, t: e.timeStamp, on: false };
});
main.addEventListener('pointermove', (e) => {
  if (!coarse.matches) {
    pointer[0] = (e.clientX / innerWidth) * 2 - 1;
    pointer[1] = (e.clientY / innerHeight) * 2 - 1;
  }
  if (!stage || grab?.id !== e.pointerId) return;
  const dx = e.clientX - grab.x;
  if (!grab.on) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return;
    grab.on = true;
    main.setPointerCapture(e.pointerId);
    main.classList.add('held');
  }
  grab.v = grab.v * 0.6 + (dx / Math.max(1, e.timeStamp - grab.t)) * 0.4;
  if (lead === TABLE) wall.push.x += dx;
  else stage.drag((dx / innerWidth) * 4.4 * dir);
  Object.assign(grab, { x: e.clientX, y: e.clientY, t: e.timeStamp });
});
const drop = (e) => {
  if (grab?.id !== e.pointerId) return;
  if (grab.on) {
    if (lead === TABLE) wall.push.v = clamp(grab.v, -3, 3) * 900;
    else stage?.flick(clamp(grab.v * 7, -18, 18) * dir);
    main.classList.remove('held');
    dragged = e.timeStamp;
  }
  grab = null;
};
// relâcher une épreuve qu’on vient de faire glisser n’ouvre pas la galerie
let dragged = -1e3;
main.addEventListener('click', (e) => e.timeStamp - dragged < 80 && e.target.closest('[data-print]') && e.preventDefault(), true);
main.addEventListener('pointerup', drop);
main.addEventListener('pointercancel', drop);
document.addEventListener('pointerleave', () => (pointer[0] = pointer[1] = 0));

/* ───── Le nom du visiteur ───── */
const go = (id, now) => {
  const p = parts.find((q) => q.id === id);
  if (p) loop.go(p.start + 2, now);
};
const form = $('[data-name]');
const field = form.elements.n;
field.value = memo.get('name') ?? '';
let timer = 0;
const print = async () => {
  const text = field.value.trim().replace(/\s+/g, ' ');
  memo.set('name', text);
  await fontsFor(text || site.mark); // un nom arabe sur la page française, ou l’inverse
  stage?.setName(text || site.mark);
  return text;
};
// la feuille suit la frappe, lettre après lettre
field.addEventListener('input', () => {
  timer ||= setTimeout(() => {
    timer = 0;
    print();
  }, 80);
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearTimeout(timer);
  timer = 0;
  const text = await print();
  field.blur();
  $('[data-printed]').textContent = site.printed.replace('{n}', text || site.mark);
  stage?.reprint();
  setTimeout(() => go('print'), stage && !calm() ? 1500 : 0);
});

// Au clavier, atteindre un lien d’une autre scène y mène la page
parts.forEach((p, k) =>
  p.el.addEventListener('focusin', (e) => {
    if (k !== lit && e.target.matches(':focus-visible')) loop.go(p.start + 2, true);
  }),
);

/* ───── Lever de rideau ───── */
loop.onResize(measure);
measure();
loop.add(frame, 10);
document.fonts.ready.then(measure);
stage = await openStudio(canvas);
if (stage) {
  wall = new Wall($('[data-prints]'));
  measure();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('staged')));
}
const wanted = decodeURIComponent(location.hash.slice(1));
if (parts.some((p) => p.id === wanted)) go(wanted, true);
