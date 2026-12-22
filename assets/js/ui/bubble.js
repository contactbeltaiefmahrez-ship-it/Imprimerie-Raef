// L’icône de contact flotte en apesanteur, le logo à l’intérieur.
//   1. La dérive, très lente, est en CSS (trois mouvements de durées différentes).
//   2. Elle suit à peine le pointeur et garde un soupçon de l’élan du défilement (ressorts mous).
//   3. Une courte phrase apparaît à côté d’elle, une ou deux fois par page, si la place est libre.
//   4. Si elle s’arrête sur un texte ou une commande, elle se range dans la marge.
// Rien ne bouge si le système demande moins de mouvement.
import { coarse, loop, still } from '../core/loop.js';
import { clamp, Spring } from '../core/math.js';
import { dir, site } from '../core/site.js';

/** Réglages : tout le caractère de l’icône tient ici. */
const M = {
  reach: 190, // distance où le pointeur commence à l’attirer
  pull: 0.1, // part du chemin qu’elle fait vers lui
  lean: 8, // inclinaison la plus forte, en degrés
  drift: 9, // déplacement le plus grand au défilement, en pixels
  first: 8, // secondes avant la première phrase
  every: 24, // puis entre deux phrases
  peeks: 2, // phrases par page
};

/** Vrai si rien de lisible ni d’utile ne se trouve sous ce rectangle. */
function isFree(box, self) {
  const under = new Set();
  const steps = (a, b) => {
    const n = Math.max(1, Math.ceil((b - a) / 16));
    return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  };
  for (const y of steps(box.t + 1, box.b - 1))
    for (const x of steps(box.l + 1, box.r - 1)) {
      const el = document.elementsFromPoint(x, y).find((e) => !self.contains(e) && e.tagName !== 'CANVAS');
      if (el) under.add(el);
    }
  const range = document.createRange();
  for (const el of under) {
    if (el.closest('button, input, textarea, select, label, summary, .btn, [data-avoid]')) return false;
    if (el.closest('[aria-hidden=true], .scene:not(.on) .say, .scene:not(.on) .cap')) continue;
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) if (r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t) return false;
    }
  }
  return true;
}

export function bubble(root) {
  const body = root.querySelector('[data-body]');
  const say = root.querySelector('[data-peek]');
  const inward = -dir; // vers le centre de l’écran
  let home = { x: 0, y: 0, r: 35 };
  /** `offsetLeft` ignore les transformations : c’est sa vraie place, même rangée. */
  const measure = () => {
    const r = root.offsetWidth / 2;
    home = { x: root.offsetLeft + r, y: root.offsetTop + r, r };
  };
  const flash = (name, ms) => {
    root.classList.add(name);
    setTimeout(() => root.classList.remove(name), ms);
  };
  const s = { x: new Spring(0, 26, 9), y: new Spring(0, 26, 9), rx: new Spring(0, 30, 10), ry: new Spring(0, 30, 10), size: new Spring(1, 60, 13) };

  /* ───── Une phrase, de temps en temps ───── */
  let peeks = 0;
  let wait = M.first;
  let near = false;
  const quiet = () => {
    const at = document.activeElement;
    return document.hidden || near || at === root || root.classList.contains('tucked') || /^(INPUT|TEXTAREA|SELECT)$/.test(at?.tagName ?? '') || !!document.querySelector('dialog[open]');
  };
  const peek = () => {
    wait = M.every;
    const wide = 210 * inward;
    const box = { l: Math.min(home.x, home.x + wide), r: Math.max(home.x, home.x + wide), t: home.y - 26, b: home.y + 26 };
    if (innerWidth < 340 || !isFree(box, root)) return;
    say.textContent = site.peek[peeks++ % site.peek.length];
    flash('peek', 4200);
  };

  /* ───── Le pointeur l’attire à peine ───── */
  if (!coarse.matches && !still.matches)
    addEventListener(
      'pointermove',
      (e) => {
        const [dx, dy] = [e.clientX - home.x, e.clientY - home.y];
        const d = Math.hypot(dx, dy);
        const pull = clamp(1 - d / M.reach);
        near = d < home.r * 1.24;
        s.x.target = dx * M.pull * pull * 2;
        s.y.target = dy * M.pull * pull * 2;
        s.ry.target = clamp(dx / M.reach, -1, 1) * M.lean * Math.min(1, pull * 2);
        s.rx.target = -clamp(dy / M.reach, -1, 1) * M.lean * Math.min(1, pull * 2);
        s.size.target = near ? 1.05 : 1;
      },
      { passive: true },
    );
  root.addEventListener('pointerdown', () => s.size.kick(-0.6));

  /* ───── La boucle ───── */
  let [idle, lastY, check, hold, shown] = [0, scrollY, 0, 0, ''];
  loop.add((f) => {
    const scrolling = Math.abs(f.y - lastY) > 0.5;
    lastY = f.y;
    idle = scrolling ? 0 : idle + f.dt;
    hold = Math.max(0, hold - f.dt);
    if (scrolling) check = 0.16;
    else if (!hold && idle > check) {
      check = idle + 1.4; // la page peut changer sans qu’on défile
      measure();
      const r = home.r - 4; // elle ne se range que si elle recouvre vraiment un texte
      root.classList.toggle('tucked', !isFree({ l: home.x - r, r: home.x + r, t: home.y - r, b: home.y + r }, root));
    }
    if (peeks < M.peeks && !scrolling && !hold && !quiet() && (wait -= f.dt) <= 0) peek();
    if (still.matches) return;
    s.y.kick(clamp(-f.vel, -4, 4) * f.dt * 60);
    for (const k in s) s[k].step(f.dt);
    const next = `translate3d(${s.x.x.toFixed(1)}px,${clamp(s.y.x, -M.drift, M.drift).toFixed(1)}px,0) perspective(480px) rotateX(${s.rx.x.toFixed(1)}deg) rotateY(${s.ry.x.toFixed(1)}deg) scale(${clamp(s.size.x, 0.85, 1.15).toFixed(3)})`;
    if (next !== shown) body.style.transform = shown = next;
  }, 20);
  loop.onResize(() => {
    measure();
    check = 0;
  });
  measure();

  /* ───── L’avion en papier arrive ───── */
  addEventListener('raef:sent', () => {
    hold = 5;
    root.classList.remove('tucked', 'peek');
  });
  addEventListener('raef:landed', () => {
    if (still.matches) return;
    s.size.kick(1.4);
    flash('ripple', 2200);
  });
}
