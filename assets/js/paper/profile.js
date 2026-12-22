// La feuille ne s’étire jamais. Une forme est décrite par l’angle de sa tangente le long du papier ;
// on intègre cet angle pour obtenir la courbe. Mélanger deux formes = mélanger leurs angles : le papier plie, il ne fond pas.
import { clamp, mix } from '../core/math.js';

export const SAMPLES = 256;
const step = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Pli net à la position `at` (0 → 1). */
export const fold = (at, angle, w = 0.02) => (s) => angle * step(at - w / 2, at + w / 2, s);
/** Courbure régulière entre deux positions. */
export const arc = (from, to, angle) => (s) => angle * clamp((s - from) / (to - from));
export const sum = (...f) => (s) => f.reduce((t, g) => t + g(s), 0);
/** `anchor` : point fixe du papier ; `tilt` : inclinaison en ce point ; `center` : 1 = recentrer sur l’encombrement. */
export const profile = (angle = () => 0, options = {}) => ({ angle, anchor: 0.5, tilt: 0, center: 1, ...options });

/** Écrit la courbe mélangée dans une ligne de texture : position (2) puis cosinus et sinus de la tangente. */
export function trace(a, b, k, out, row, down) {
  const n = SAMPLES;
  const ds = 1 / n;
  const base = row * (n + 1) * 4;
  const at = (s) => (k <= 0 ? a.angle(s) : k >= 1 ? b.angle(s) : mix(a.angle(s), b.angle(s), k));
  const anchor = mix(a.anchor, b.anchor, k);
  const start = at(anchor) - mix(a.tilt, b.tilt, k);
  let [x, z, x0, x1, z0, z1] = [0, 0, 1e9, -1e9, 1e9, -1e9];
  for (let i = 0; i <= n; i++) {
    const s = i * ds;
    const t = at(s) - start;
    out.set([x, z, Math.cos(t), Math.sin(t)], base + i * 4);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
    const m = at(s + ds / 2) - start;
    x += Math.cos(m) * ds;
    z += Math.sin(m) * ds;
  }
  const ai = base + Math.round(anchor * n) * 4;
  const c = mix(a.center, b.center, k);
  const ox = mix(out[ai], (x0 + x1) / 2, c);
  const oz = mix(out[ai + 1], (z0 + z1) / 2, c);
  let low = 1e9;
  for (let i = 0; i <= n; i++) {
    const o = base + i * 4;
    out[o] = down ? ox - out[o] : out[o] - ox;
    out[o + 1] -= oz;
    low = Math.min(low, out[o]);
  }
  return low; // point le plus bas, pour poser l’objet au sol
}
