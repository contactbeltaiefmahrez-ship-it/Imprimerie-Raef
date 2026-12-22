// Les vingt-quatre épreuves accrochées au mur. En paysage, quatre colonnes ; en portrait, deux rangées.
// Voisines, elles glissent en sens contraire au fil du défilement. On peut aussi pousser les rangées du doigt.
import { clamp, damp } from '../core/math.js';
import { rtl } from '../core/site.js';

const RATIO = 1.25; // hauteur sur largeur d’une épreuve
const COUNT = 24;

export class Wall {
  constructor(list) {
    this.links = [...list.querySelectorAll('a')];
    this.drift = 0;
    this.push = { x: 0, v: 0 };
    this.lift = new Float32Array(COUNT);
    this.over = -1;
    this.links.forEach((a, i) => {
      a.tabIndex = -1; // au clavier, le bouton « galerie » mène au même endroit
      a.addEventListener('pointerenter', () => (this.over = i));
      a.addEventListener('pointerleave', () => (this.over = -1));
      a.addEventListener('dragstart', (e) => e.preventDefault());
    });
    list.setAttribute('aria-hidden', 'true');
  }
  /** Répartit les épreuves dans la place laissée par le texte. `cap` : rectangle du texte dans la scène. */
  lay(stage, W, H, cap) {
    const wide = W / H > 0.95;
    const [cols, rows] = wide ? [4, 6] : [12, 2];
    const gap = clamp(W * 0.013, 9, 22);
    const box = wide ? { l: rtl ? 0 : cap.r + 44, r: rtl ? cap.l - 44 : W, t: 0, b: H } : { l: 0, r: W, t: cap.b + 26, b: H - 74 };
    const w = wide ? (box.r - box.l - gap * (cols + 1)) / cols : ((box.b - box.t - gap) / rows) / RATIO;
    const h = w * RATIO;
    const run = wide ? rows * (h + gap) : cols * (w + gap);
    Object.assign(this, { wide, cols, rows, gap, w, h, W, H, run, cx: (box.l + box.r) / 2, cy: (box.t + box.b) / 2, travel: Math.max(0, run - (wide ? H : W)) * 0.72 });
    stage.tileSize = [w, h];
    this.links.forEach((a) => a.style.setProperty('--w', `${w}px`) || a.style.setProperty('--h', `${h}px`));
  }
  step(stage, dwell, dt, active) {
    if (!this.w) return;
    this.drift = damp(this.drift, dwell - 0.5, 6, dt);
    this.push.v = damp(this.push.v, 0, 3, dt);
    this.push.x = clamp(this.push.x + this.push.v * dt, -this.run * 0.2, this.run * 0.2);
    const { cols, w, h, gap, W, H, cx, cy, wide, travel } = this;
    for (let i = 0; i < COUNT; i++) {
      const [c, r] = [i % cols, Math.floor(i / cols)];
      const side = (wide ? c : r) % 2 ? 1 : -1;
      let x = (c - (cols - 1) / 2) * (w + gap);
      let y = (r - (this.rows - 1) / 2) * (h + gap);
      if (wide) y += side * this.drift * travel + (c % 2 ? h * 0.3 : -h * 0.08);
      else x += side * this.drift * travel + (r ? w * 0.4 : 0) + this.push.x * (r ? 1 : 0.7);
      const [px, py] = [cx + x, cy + y];
      this.lift[i] = damp(this.lift[i], this.over === i ? 1 : 0, 9, dt);
      const t = stage.tiles[i];
      Object.assign(t, { x: px - W / 2, y: H / 2 - py, r: 0, s: 1, lift: this.lift[i] });
      if (active) this.links[i].style.transform = `translate3d(${(px - w / 2).toFixed(1)}px,${(py - h / 2).toFixed(1)}px,0)`;
    }
  }
}
