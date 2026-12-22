// Les maquettes imprimées, dessinées en direct avec le nom du visiteur.
// Chaque couleur du canevas est une couche d’impression : rouge = encre, vert = dorure, bleu = aplat, transparence = découpe.
import { clamp } from '../core/math.js';

const LAYER = { ink: '255,0,0', foil: '0,255,0', tint: '0,0,255' };
export const isArabic = (s) => /[\u0600-\u06FF]/.test(s);

export class Plate {
  constructor(canvas, w, h, q = 1) {
    this.w = w;
    this.h = h;
    canvas.width = Math.round(w * q);
    canvas.height = Math.round(h * q);
    const c = (this.c = canvas.getContext('2d'));
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    c.textBaseline = 'alphabetic';
    c.lineJoin = c.lineCap = 'round';
  }
  layer(name, strength = 1) {
    this.c.fillStyle = this.c.strokeStyle = `rgba(${LAYER[name]},${strength})`;
    return this;
  }
  rect(x, y, w, h) {
    this.c.fillRect(x, y, w, h);
    return this;
  }
  line(x0, y0, x1, y1, w = 2) {
    this.c.lineWidth = w;
    this.c.beginPath();
    this.c.moveTo(x0, y0);
    this.c.lineTo(x1, y1);
    this.c.stroke();
    return this;
  }
  frame(x, y, w, h, line = 2) {
    this.c.lineWidth = line;
    this.c.strokeRect(x, y, w, h);
    return this;
  }
  circle(x, y, r, line = 2) {
    this.c.lineWidth = line;
    this.c.beginPath();
    this.c.arc(x, y, r, 0, Math.PI * 2);
    this.c.stroke();
    return this;
  }
  /** Texte courant, dans la police du site. */
  text(s, x, y, size, { weight = 400, align = 'center', spacing = 0 } = {}) {
    const c = this.c;
    c.font = `${weight} ${size}px Ysabeau, Alyamama, sans-serif`;
    c.direction = isArabic(s) ? 'rtl' : 'ltr';
    c.textAlign = align;
    if ('letterSpacing' in c) c.letterSpacing = isArabic(s) ? '0px' : `${spacing}px`;
    c.fillText(s, x, y);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    return this;
  }
  /** Le nom, calligraphié : une, deux ou trois lignes, aussi grand que la place le permet. */
  name(s, x, y, maxW, maxH, cap) {
    const c = this.c;
    const ar = isArabic(s);
    const font = (z) => (ar ? `400 ${z}px Ruqaa, Alyamama` : `italic 500 ${z}px Ibarra, serif`);
    const lead = ar ? 1.16 : 0.98;
    c.direction = ar ? 'rtl' : 'ltr';
    c.textAlign = 'center';
    c.font = font(100);
    const words = s.trim().split(/\s+/);
    const width = (line) => c.measureText(line).width / 100;
    let best = null;
    for (let n = 1; n <= Math.min(3, words.length); n++) {
      for (const lines of splits(words, n)) {
        const size = Math.min(cap, maxW / Math.max(...lines.map(width)), maxH / (0.78 + lead * (n - 1)));
        if (!best || size > best.size * 1.12) best = { lines, size };
      }
    }
    const { lines, size } = best;
    c.font = font(size);
    const m = lines.map((l) => c.measureText(l));
    const top = m[0].actualBoundingBoxAscent;
    const bottom = m[m.length - 1].actualBoundingBoxDescent;
    const all = top + bottom + lead * size * (lines.length - 1);
    lines.forEach((l, i) => c.fillText(l, x, y - all / 2 + top + i * lead * size));
    return all;
  }
  /** Rameau d’olivier au trait. */
  olive(x, y, w, line = 2.4, n = 9) {
    const c = this.c;
    const k = w / 420;
    const P = (t) => [40 + 320 * t, 150 - 60 * Math.sin(t * 2.4) + 18 * t];
    c.save();
    c.translate(x - w / 2, y - 130 * k);
    c.scale(k, k);
    c.lineWidth = line / k;
    c.beginPath();
    for (let i = 0; i <= n; i++) c.lineTo(...P(i / n));
    for (let i = 1; i <= n; i++) {
      const [px, py] = P(i / n);
      for (const sd of [-1, 1]) {
        const L = 66 - Math.abs(i - n * 0.55) * 4;
        const a = ((-22 + i * 4 + sd * (46 + (i % 3) * 6)) * Math.PI) / 180;
        const [dx, dy] = [Math.cos(a) * L, Math.sin(a) * L];
        const [ox, oy] = [-dy * 0.16, dx * 0.16];
        c.moveTo(px, py);
        c.quadraticCurveTo(px + dx * 0.5 + ox, py + dy * 0.5 + oy, px + dx, py + dy);
        c.quadraticCurveTo(px + dx * 0.5 - ox, py + dy * 0.5 - oy, px, py);
      }
    }
    c.stroke();
    c.restore();
    return this;
  }
  /** Dessine en réserve : l’encre est retirée, le papier apparaît. */
  knock(draw) {
    const c = this.c;
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = c.strokeStyle = '#000';
    draw();
    c.restore();
    return this;
  }
  /** Repères de coupe. */
  marks(m = 26, len = 26) {
    const { w, h } = this;
    for (const [x, sx] of [[m, -1], [w - m, 1]])
      for (const [y, sy] of [[m, -1], [h - m, 1]]) {
        this.line(x + sx * 8, y, x + sx * (8 + len), y, 1.4).line(x, y + sy * 8, x, y + sy * (8 + len), 1.4);
      }
    return this;
  }
  /** Ne garde que la forme dessinée. */
  die(path) {
    const c = this.c;
    c.save();
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = '#fff';
    c.beginPath();
    path(c);
    c.fill();
    c.restore();
    return this;
  }
}
function* splits(words, n) {
  if (n === 1) return yield [words.join(' ')];
  for (let i = 1; i <= words.length - n + 1; i++) for (const rest of splits(words.slice(i), n - 1)) yield [words.slice(0, i).join(' '), ...rest];
}

/** Contour du tee-shirt, le même que celui du tissu simulé. */
const TEE = [[-0.075, 0.7], [-0.055, 0.665], [0, 0.645], [0.055, 0.665], [0.075, 0.7], [0.165, 0.672], [0.225, 0.648], [0.372, 0.5], [0.292, 0.418], [0.232, 0.468], [0.236, 0.3], [0.24, 0], [-0.24, 0], [-0.236, 0.3], [-0.232, 0.468], [-0.292, 0.418], [-0.372, 0.5], [-0.225, 0.648], [-0.165, 0.672]];
const SCALLOPS = 13;

/** Chaque maquette : dimensions, découpe éventuelle et dessin. `x.t` contient les textes de la langue. */
export const ART = {
  hero: {
    w: 780, h: 1080,
    draw(p, x) {
      p.layer('foil').name(x.name, 390, 470, 470, 300, 250);
      p.line(350, 670, 430, 670, 2.4);
      p.layer('ink', 0.85).text(x.t.place, 390, 734, 25, { weight: 400 });
      p.layer('ink', 0.4).marks(34, 24);
    },
  },
  name: {
    w: 1100, h: 740,
    draw(p, x) {
      p.layer('ink').name(x.name, 550, 340, 860, 400, 330);
      p.layer('foil').line(500, 600, 600, 600, 3);
      p.layer('ink', 0.4).marks(34, 26);
    },
  },
  print: {
    w: 880, h: 1200,
    draw(p, x) {
      const { c } = p;
      const cx = x.rtl ? 0 : 880;
      p.layer('tint').rect(0, 300, 880, 900);
      c.save();
      c.beginPath();
      c.rect(0, 300, 880, 900);
      c.clip();
      c.globalCompositeOperation = 'destination-out';
      c.strokeStyle = 'rgba(0,0,0,.3)';
      for (let i = 0; i < 18; i++) if (i % 4) p.circle(cx, 1200, 120 + i * 62, 2.6);
      c.globalCompositeOperation = 'lighter';
      p.layer('foil');
      for (let i = 0; i < 18; i += 4) p.circle(cx, 1200, 120 + i * 62, 2.8);
      c.restore();
      // le nom est réservé en blanc dans l’aplat : c’est le papier qu’on voit
      p.knock(() => p.name(x.name, 440, 760, 660, 330, 270));
      const side = x.rtl ? 790 : 90;
      p.layer('ink', 0.9).text(x.t.lead, side, 214, 42, { weight: 300, align: x.rtl ? 'right' : 'left' });
    },
  },
  fold: {
    w: 1440, h: 1080, die: true,
    draw(p, x) {
      p.layer('tint').rect(0, 0, 1440, 1080);
      // la face avant change de panneau selon le sens de lecture : la couture reste cachée derrière
      const front = x.rtl ? 900 : 540;
      p.layer('foil').name(x.name, front, 490, 262, 250, 128);
      p.line(front - 32, 660, front + 32, 660, 2.4);
      p.layer('ink', 0.9).text(x.t.care, front, 716, 23, { weight: 400 });
      for (const side of [x.rtl ? 540 : 900, x.rtl ? 1260 : 180]) {
        p.layer('foil', 0.9).olive(side, 520, 250, 2.4);
        p.layer('ink', 0.9).text(x.t.place, side, 850, 20);
      }
      p.die((c) => {
        c.rect(0, 180, 1440, 720);
        for (let i = 0; i < 4; i++)
          for (const [y0, y1] of [[180, 0], [900, 1080]]) {
            const e = i % 2 ? 0 : 26;
            c.moveTo(i * 360 + 2, y0);
            c.lineTo(i * 360 + 2 + e, y1);
            c.lineTo(i * 360 + 358 - e, y1);
            c.lineTo(i * 360 + 358, y0);
          }
      });
    },
  },
  wear: {
    w: 1000, h: 1000, die: true,
    draw(p, x) {
      const at = ([a, b]) => [(a / 0.8 + 0.5) * 1000, (0.94 - b / 0.8) * 1000];
      p.layer('ink').name(x.name, 500, 455, 340, 170, 120);
      p.layer('ink', 0.1);
      p.line(...at([-0.236, 0.022]), ...at([0.236, 0.022]), 2);
      for (const s of [-1, 1]) p.line(...at([s * 0.358, 0.514]), ...at([s * 0.279, 0.433]), 2);
      p.die((c) => TEE.forEach((q, i) => (i ? c.lineTo(...at(q)) : c.moveTo(...at(q)))));
    },
  },
  gift: {
    w: 1300, h: 380,
    draw(p, x) {
      p.layer('ink').name(x.name, 650, 190, 330, 200, 150);
    },
  },
  shade: {
    w: 1500, h: 589, die: true,
    draw(p) {
      const n = SCALLOPS;
      const s = 1500 / n;
      p.layer('tint');
      for (let i = 0; i < n; i += 2) p.rect(i * s, 0, s, 589);
      p.layer('ink', 0.09).line(0, 486, 1500, 486, 3);
      p.die((c) => {
        c.rect(0, 0, 1500, 538);
        for (let i = 0; i < n; i++) c.ellipse((i + 0.5) * s, 536, s * 0.5, 50, 0, 0, Math.PI);
      });
    },
  },
  wrap: {
    w: 1600, h: 737,
    draw(p, x) {
      const { c } = p;
      const wave = (dy) => {
        c.moveTo(0, 393 + dy);
        c.bezierCurveTo(308, 344 + dy, 554, 553 + dy, 923, 504 + dy);
        c.bezierCurveTo(1290, 455 + dy, 1415, 258 + dy, 1600, 289 + dy);
      };
      p.layer('tint');
      c.beginPath();
      wave(0);
      c.lineTo(1600, 737);
      c.lineTo(0, 737);
      c.fill();
      p.layer('foil');
      c.lineWidth = 6;
      c.beginPath();
      wave(-18);
      c.stroke();
      p.layer('ink').name(x.name, 470, 226, 560, 190, 200);
    },
  },
  unroll: {
    w: 560, h: 1330,
    draw(p, x) {
      p.layer('tint');
      const cx = x.rtl ? 0 : 560;
      for (let i = 0; i < 16; i++) if (i % 4) p.circle(cx, 760, 70 + i * 46, 2.4);
      p.layer('foil');
      for (let i = 0; i < 16; i += 4) p.circle(cx, 760, 70 + i * 46, 2.6);
      p.layer('ink').name(x.name, 280, 190, 430, 230, 170);
      const [a, b] = x.t.title;
      const side = x.rtl ? 500 : 60;
      const align = x.rtl ? 'right' : 'left';
      p.text(a, side, 1190, 46, { weight: 300, align }).text(b, side, 1250, 46, { weight: 300, align });
    },
  },
  invite: {
    w: 1500, h: 1000,
    draw(p, x) {
      p.layer('foil').frame(411, 36, 678, 928, 3).frame(423, 48, 654, 904, 1.4);
      p.olive(750, 210, 300, 2.8);
      p.layer('ink', 0.95).text(x.t.invited, 750, 372, 31, { weight: 300 });
      p.layer('foil').name(x.name, 750, 540, 540, 230, 170);
      p.line(710, 720, 790, 720, 2.4);
      p.layer('ink', 0.95).text(x.t.evening, 750, 800, 29, { weight: 300 });
      p.layer('foil', 0.9).frame(36, 36, 303, 928, 1.6).frame(1161, 36, 303, 928, 1.6);
    },
  },
  cut: {
    w: 1260, h: 900,
    draw(p, x) {
      for (let i = 0; i < 24; i++) {
        const [cx, cy] = [(i % 6) * 210 + 105, Math.floor(i / 6) * 225 + 112];
        const kind = (i * 7 + (i >> 1)) % 5;
        if (kind === 0) p.layer('ink').rect(cx - 105, cy - 112, 210, 225);
        if (kind === 2) p.layer('tint').rect(cx - 105, cy - 112, 210, 225);
        if (kind === 1 || kind === 3) p.layer('ink').name(x.name, cx, cy, 150, 90, 66);
        else if (kind === 4) p.layer('ink').olive(cx, cy, 150, 1.8, 8);
        else p.layer('foil').name(x.name, cx, cy, 140, 90, 62);
      }
    },
  },
  table: { w: 16, h: 16, draw() {} },
  places: { w: 16, h: 16, draw() {} },
  /** Bon de commande : se remplit pendant que le visiteur répond. */
  order: {
    w: 820, h: 1140,
    draw(p, x) {
      const [start, end, align] = x.rtl ? [730, 90, 'right'] : [90, 730, 'left'];
      p.layer('foil').name(x.name, 410, 170, 540, 170, 130);
      p.line(362, 290, 458, 290, 4);
      const rows = x.rows?.length ? x.rows : x.t.blank.map((k) => [k, '']);
      rows.slice(0, 8).forEach(([k, v], i) => {
        const y = 392 + i * 84;
        p.layer('ink', 0.62).text(k, start, y - 32, 21, { align });
        if (v) p.layer('ink').text(clip(v, 34), start, y + 6, 32, { align, weight: 400 });
        p.layer('ink', 0.28).line(start, y + 24, end, y + 24, 1.2);
      });
      p.layer('ink', 0.8).text(x.t.place, 410, 1084, 21);
    },
  },
  sign: {
    w: 1720, h: 200,
    draw(p, x) {
      p.layer('ink').name(x.name, 860, 100, 1400, 128, 150);
    },
  },
};
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);
export const quality = (width) => clamp(width / 1100, 0.62, 1);
