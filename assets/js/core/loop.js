// Une seule boucle pour tout le site : défilement, calculs, puis dessin.
import { clamp, damp } from './math.js';

export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const coarse = matchMedia('(pointer: coarse)');

class Loop {
  frame = { t: 0, dt: 0.016, y: 0, vel: 0, wind: 0, vw: innerWidth, vh: innerHeight };
  #tasks = [];
  #sized = [];
  #last = 0;
  #width = 0;
  #running = false;
  #glide = null; // position visée par la molette
  #active = 0; // dernier geste du visiteur
  #odd = false;

  /** Ajoute une tâche ; `order` décide qui passe d’abord. */
  add(fn, order = 0) {
    this.#tasks.push({ fn, order });
    this.#tasks.sort((a, b) => a.order - b.order);
    this.#start();
    return () => (this.#tasks = this.#tasks.filter((x) => x.fn !== fn));
  }
  onResize(fn) {
    this.#sized.push(fn);
  }
  #start() {
    if (this.#running) return;
    this.#running = true;
    this.#measure();
    new ResizeObserver(() => {
      // sur téléphone, la barre du navigateur qui se replie ne doit rien recalculer
      if (document.documentElement.clientWidth !== this.#width || !coarse.matches) this.#measure();
    }).observe(document.documentElement);
    ['scroll', 'pointermove', 'pointerdown', 'keydown', 'wheel'].forEach((k) => addEventListener(k, () => (this.#active = this.frame.t), { passive: true }));
    addEventListener('orientationchange', () => setTimeout(() => this.#measure(), 250));
    if (!still.matches && !coarse.matches) this.#wheel();
    requestAnimationFrame((n) => {
      this.#last = n;
      this.#tick(n);
    });
  }
  #measure() {
    this.#width = this.frame.vw = document.documentElement.clientWidth;
    this.frame.vh = document.getElementById('svh')?.offsetHeight || innerHeight;
    this.#sized.forEach((f) => f());
  }
  /** La molette gagne un peu d’inertie. Le doigt, le clavier et la barre de défilement restent natifs. */
  #wheel() {
    const stop = () => (this.#glide = null);
    addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || e.defaultPrevented || e.target.closest?.('[data-scroll],dialog[open],textarea,select')) return;
        const max = document.documentElement.scrollHeight - innerHeight;
        if (max <= 0 || document.documentElement.classList.contains('locked')) return;
        e.preventDefault();
        const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1;
        this.#glide = clamp((this.#glide ?? scrollY) + clamp(e.deltaY * unit, -240, 240), 0, max);
      },
      { passive: false },
    );
    ['keydown', 'pointerdown', 'touchstart'].forEach((k) => addEventListener(k, stop, { passive: true }));
  }
  #tick = (n) => {
    requestAnimationFrame(this.#tick);
    const f = this.frame;
    f.dt = clamp((n - this.#last) / 1000, 1 / 240, 0.1);
    this.#last = n;
    f.t += f.dt;
    if (this.#glide !== null) {
      const y = damp(scrollY, this.#glide, 8.5, f.dt);
      const end = Math.abs(this.#glide - y) < 0.6;
      scrollTo({ top: end ? this.#glide : y, behavior: 'instant' });
      if (end) this.#glide = null;
    }
    const y = scrollY;
    const v = (y - f.y) / f.dt / f.vh;
    f.y = y;
    f.vel = damp(f.vel, v, Math.abs(v) > Math.abs(f.vel) ? 30 : 5, f.dt);
    f.wind = still.matches ? 0 : clamp(Math.abs(f.vel) / 5);
    this.#odd = !this.#odd;
    for (const { fn } of this.#tasks) fn(f);
  };
  /** Vrai une image sur deux quand le visiteur ne touche à rien depuis cinq secondes : la batterie respire. */
  resting() {
    return this.#odd && this.frame.t - this.#active > 5;
  }
  go(y, now = false) {
    this.#glide = null;
    scrollTo({ top: y, behavior: now || still.matches ? 'instant' : 'smooth' });
  }
}
export const loop = new Loop();
