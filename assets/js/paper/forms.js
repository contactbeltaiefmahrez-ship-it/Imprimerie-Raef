// Les gestes du papier. `d` : avancement dans la scène (0 → 1), `t` : temps.
import { clamp, easeOut, mix, smooth, TAU } from '../core/math.js';
import { arc, fold, profile, sum } from './profile.js';

const H = Math.PI / 2;
export const ROLLER = 0.115;
const TURN = 2.5;
/** Position du papier entre les deux rouleaux. */
export const nip = (d) => mix(0.84, 0.1, d);
/** Store : longueur de toile, longueur du lambrequin et angle une fois ouvert, relevés sur la façade. */
export const AWNING = { size: [1.5, 0.589], edge: 0.8238, slope: 1.1464, unit: 1.5 / 3.9 };
export const awningSlope = (d) => mix(0.42, AWNING.slope, smooth(0.02, 0.5, d));
export const VAN = 1.6 / 5.1;
export const STAND = 1.33 / 2.02;
export const MUG = 5.01;

const still = { wave: [0, 1, 1, 1], pin: [0, 0, 0] };

export const FORMS = {
  hero: (d, t) => ({
    size: [0.78, 1.08],
    u: profile(arc(0, 1, -0.34 - 0.07 * Math.sin(t * 0.55))),
    v: profile(sum(arc(0.6, 1, 0.95 + 0.14 * Math.sin(t * 0.7)), arc(0, 0.34, -0.42))),
    wave: [0.014, 0.6, 0.8, 0.95],
    pin: [0, 0.5, 0.5],
    spin: d * 0.35 + Math.sin(t * 0.32) * 0.05,
  }),
  name: (_, t) => ({
    size: [1.1, 0.74],
    u: profile(sum(arc(0, 0.5, 0.26), arc(0.5, 1, -0.42))),
    v: profile(arc(0.7, 1, -0.34)),
    wave: [0.009, 0.7, 0.5, 0.9],
    pin: [0.4, 0.4, 0.4],
    spin: Math.sin(t * 0.4) * 0.04,
  }),
  print: (d) => {
    const a = nip(d);
    const L = (TURN * ROLLER) / 1.2;
    const sag = clamp((1 - a) * 1.2);
    // la courbure reste entre les cylindres, la feuille défile
    return {
      size: [0.88, 1.2],
      u: profile(),
      v: profile((s) => TURN * (clamp((s - a + L) / L) - clamp((s - a) / L)) + sag * 0.42 * clamp((s - a - L * 1.4) / 0.6), {
        anchor: a, tilt: TURN, center: 0,
      }),
      wave: [0.0012, 0.6, 0.8, 1.1],
      pin: [0, 0.4, 0.2],
      print: a + 0.0001,
    };
  },
  fold: (d, t, rtl) => {
    const f = easeOut(d * 1.6, 2);
    const lid = smooth(0.32, 0.78, d);
    return {
      size: [1.44, 1.08],
      u: profile(sum(fold(0.25, -H * f), fold(0.5, -H * f), fold(0.75, -H * f)), { anchor: rtl ? 0.625 : 0.375 }),
      v: profile(sum(fold(1 / 6, -H * lid * 0.995, 0.012), fold(5 / 6, -H * f, 0.012)), { center: 0 }),
      wave: [0.003 * (1 - f), 1, 1, 1],
      pin: [0, 0, 1],
      spin: mix(0, -0.55, smooth(0.45, 1, d)),
    };
  },
  wear: (d, t) => ({
    size: [1, 1],
    u: profile(arc(0.18, 0.82, -0.7)),
    v: profile(),
    wave: [0.012, 1.1, 0.5, 1.1],
    pin: [0, 0.8, 0],
    drape: 1,
    spin: Math.sin(t * 0.45) * 0.07 + (d - 0.5) * 0.22,
  }),
  gift: (d, t) => ({
    size: [1.3, 0.38],
    u: profile(arc(0, 1, -TAU * 0.998)),
    v: profile(),
    ...still,
    ghost: smooth(0.12, 0.4, d),
    spin: mix(0.9, -0.42, smooth(0, 1, d)) + Math.sin(t * 0.35) * 0.04,
  }),
  shade: (d) => {
    const slope = awningSlope(d);
    return {
      size: AWNING.size,
      u: profile(),
      v: profile(fold(AWNING.edge, -slope, 0.02), { anchor: 0, tilt: slope, center: 0 }),
      wave: [0.006, 2.2, 0.2, 1.5],
      pin: [0, 0.6, 0],
      spin: mix(0.06, -0.06, d),
    };
  },
  wrap: (d) => {
    // le film se pose de l’arrière vers l’avant ; ce qui n’est pas encore collé se décolle vers nous
    const c = smooth(0.1, 0.78, d);
    return {
      size: [1.6, 0.7373],
      u: profile((s) => -clamp((s - c) / 0.09) * 1.15 - clamp((s - c - 0.09) / 0.5) * 0.5, { anchor: 0, tilt: 0, center: 0 }),
      v: profile(),
      wave: [0.006 * (1 - c), 0.7, 0.4, 1.2],
      pin: [0.8, 0, 0],
      peel: c,
      shift: -0.8,
      spin: mix(0.1, -0.05, d),
    };
  },
  unroll: (d, t) => ({
    size: [0.56, 1.33],
    u: profile(arc(0, 1, 0.03 * Math.sin(t * 0.7))),
    v: profile(() => 0, { anchor: 0, center: 0 }),
    wave: [0.004, 0.6, 0.7, 1.1],
    pin: [0, 0.5, 0],
    rise: mix(0.06, 1, smooth(0.02, 0.7, d)),
    spin: Math.sin(t * 0.35) * 0.04 + mix(0.08, -0.06, d),
  }),
  invite: (d, t) => {
    const o = mix(3.0, 0.5, smooth(0.06, 0.72, d)) + Math.sin(t * 0.6) * 0.012;
    return {
      size: [1.5, 1],
      u: profile(sum(fold(0.25, o, 0.012), fold(0.75, o, 0.012))),
      v: profile(),
      ...still,
      spin: mix(-0.14, 0.05, d),
    };
  },
  cut: (d, t) => ({
    size: [1.26, 0.9],
    u: profile(arc(0, 1, -0.24)),
    v: profile(arc(0, 1, 0.15)),
    wave: [0.006, 1, 1, 1],
    pin: [0, 0, 1],
    cut: smooth(0.14, 1, d) * 0.75,
    spin: Math.sin(t * 0.32) * 0.06 + d * 0.16,
  }),
  table: () => ({ size: [1.26, 0.9], u: profile(), v: profile(), ...still, cut: 0.75, table: 1 }),
  places: () => ({ size: [0.82, 1.14], u: profile(arc(0, 1, 0.8)), v: profile(arc(0, 1, 0.6)), wave: [0.02, 1, 1, 1], pin: [0, 0, 1] }),
  order: (_, t) => ({
    size: [0.82, 1.14],
    u: profile(arc(0, 1, 0.28 + 0.06 * Math.sin(t * 0.6))),
    v: profile(sum(arc(0.7, 1, 0.55), arc(0, 0.2, -0.3))),
    wave: [0.01, 0.8, 0.8, 0.95],
    pin: [0, 0.6, 0.4],
    spin: Math.sin(t * 0.36) * 0.08,
  }),
};
