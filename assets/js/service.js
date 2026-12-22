// Page d’un service : l’objet se fabrique sous les yeux du visiteur, qui peut ensuite le faire tourner.
import { loop, still } from './core/loop.js';
import { clamp, mix, smooth } from './core/math.js';
import { $, $$, dir, openStudio, root, rtl, site } from './core/site.js';
import { sceneIndex, scenes } from './paper/scenes.js';

const host = $('[data-solo]');
const canvas = $('[data-studio]');
const at = sceneIndex(site.scene);
const dwell = scenes.map(() => 0);
const pointer = [0, 0];
let stage = null;
let clock = 0;

const night = () => root.classList.toggle('night', !!scenes[at].dark && scrollY < host.offsetHeight - 70);
night();

function measure() {
  if (!stage) return;
  stage.resize();
  const box = host.getBoundingClientRect();
  const r = $('[data-say]').getBoundingClientRect();
  stage.arrange(site.scene, stage.W / stage.safe < 0.95 ? [84, r.top - box.top - 6] : rtl ? r.left : stage.W - r.right);
}
loop.onResize(measure);
loop.add((f) => {
  night();
  if (!stage || stage.lost || f.y > host.offsetHeight || (clock > 5 && loop.resting())) return;
  clock += f.dt;
  // le geste se joue une fois, à l’arrivée
  dwell[at] = still.matches ? 0.8 : mix(0.03, 0.94, smooth(0.35, 3.7, clock));
  stage.render({ g: at, dwell, time: still.matches ? 1.2 : f.t, dt: f.dt, wind: f.wind * 0.4, pointer });
}, 10);

/* ───── Tour de main ───── */
let grab = null;
host.addEventListener('pointerdown', (e) => {
  if (!e.button && !e.target.closest('a')) grab = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, v: 0, on: false };
});
host.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    pointer[0] = (e.clientX / innerWidth) * 2 - 1;
    pointer[1] = (e.clientY / innerHeight) * 2 - 1;
  }
  if (!stage || grab?.id !== e.pointerId) return;
  const dx = e.clientX - grab.x;
  if (!grab.on) {
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - grab.y)) return;
    grab.on = true;
    host.setPointerCapture(e.pointerId);
    host.classList.add('held');
  }
  grab.v = grab.v * 0.6 + (dx / Math.max(1, e.timeStamp - grab.t)) * 0.4;
  stage.drag((dx / innerWidth) * 4.4 * dir);
  Object.assign(grab, { x: e.clientX, y: e.clientY, t: e.timeStamp });
});
const drop = (e) => {
  if (grab?.id !== e.pointerId) return;
  if (grab.on) stage.flick(clamp(grab.v * 7, -18, 18) * dir);
  host.classList.remove('held');
  grab = null;
};
host.addEventListener('pointerup', drop);
host.addEventListener('pointercancel', drop);

/* ───── La dorure passe sur les finitions, sous le pointeur ───── */
$$('[data-glint] span').forEach((s) =>
  s.addEventListener('pointermove', (e) => {
    if (still.matches || e.pointerType !== 'mouse') return;
    const r = s.getBoundingClientRect();
    s.style.animation = 'none';
    s.style.backgroundPosition = `${(1 - clamp((e.clientX - r.left) / r.width)) * 100}% 0`;
  }),
);

stage = await openStudio(canvas);
if (stage) {
  measure();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('staged')));
}
