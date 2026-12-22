// Petites fonctions de calcul partagées par tout le site.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t, p = 3) => 1 - (1 - clamp(t)) ** p;
/** Lissage indépendant de la fréquence d’affichage. */
export const damp = (a, b, lambda, dt) => mix(a, b, 1 - Math.exp(-lambda * dt));
/** Hasard stable : même graine, même valeur. */
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Couleur « #RRGGBB » en lumière linéaire, pour les calculs d’éclairage. */
export const light = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
};

/** Ressort amorti à pas fixe : même mouvement à 60, 90 ou 120 images par seconde. */
export class Spring {
  constructor(x = 0, stiffness = 120, damping = 20) {
    Object.assign(this, { x, target: x, v: 0, stiffness, damping });
  }
  step(dt) {
    for (let t = Math.min(dt, 0.064); t > 0; t -= 1 / 120) {
      const h = Math.min(t, 1 / 120);
      this.v += (-this.stiffness * (this.x - this.target) - this.damping * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  set(x) {
    this.x = this.target = x;
    this.v = 0;
  }
  kick(v) {
    this.v += v;
  }
}
