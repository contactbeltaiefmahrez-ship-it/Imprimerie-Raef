// Fichier produit par tools/export.php à partir de assets/js : modifiez ces modules, pas celui-ci.
(() => {
'use strict';
const files = {
'site': async (use) => {
// Commun à toutes les pages : en-tête, menu, apparitions, boutons aimantés et icône de messages.
const { coarse, loop, still } = use('core/loop');
const { clamp, damp } = use('core/math');
const { $, $$, root } = use('core/site');
const { bubble } = use('ui/bubble');

/* ───── En-tête : il s’efface quand on lit, revient dès qu’on remonte ───── */
const top = $('[data-top]');
// sur l’accueil, il reste en place tant que dure le récit : les textes s’effacent avant de l’atteindre
const plain = $('[data-scene=places]');
let last = scrollY;
loop.add(({ y, vh }) => {
  if (Math.abs(y - last) < 6) return;
  const from = plain ? plain.offsetTop - vh * 0.5 : 160;
  top.classList.toggle('away', y > last && y > from);
  top.classList.toggle('set', y > (plain ? from : 40));
  last = y;
});

/* ───── Menu ───── */
const sheet = $('[data-sheet]');
const shut = () => sheet.close();
$('[data-menu]').addEventListener('click', () => {
  sheet.showModal();
  root.classList.add('locked');
});
$('[data-shut]').addEventListener('click', shut);
sheet.addEventListener('close', () => root.classList.remove('locked'));
sheet.addEventListener('click', (e) => e.target.closest('a') && setTimeout(shut, 80));
matchMedia('(min-width: 1000px)').addEventListener('change', (e) => e.matches && sheet.open && shut());

/* ───── Changer de langue sans perdre sa place ───── */
$$('[data-swap]').forEach((a) =>
  a.addEventListener('click', () => {
    const to = new URL(a.href);
    to.search = location.search;
    const here = $$('[data-scene]').findLast?.((s) => s.getBoundingClientRect().top <= innerHeight * 0.5);
    to.hash = here && scrollY > innerHeight ? here.dataset.scene : location.hash;
    a.href = to.href;
  }),
);
$('[data-year]').textContent = new Date().getFullYear(); // index.html garde sinon l’année où il a été écrit
$('[data-up]')?.addEventListener('click', (e) => {
  e.preventDefault();
  loop.go(0);
  $('.logo').focus({ preventScroll: true });
});

/* ───── Apparitions : une fois, à l’arrivée ───── */
const eye = new IntersectionObserver(
  (list) =>
    list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('on');
      eye.unobserve(e.target);
    }),
  { rootMargin: '0px 0px -9% 0px' },
);
$$('.rise').forEach((el) => eye.observe(el));

/* ───── Parallaxe douce des images : data-drift="0.08" ───── */
const drifting = $$('[data-drift]').map((el) => ({ el, k: +el.dataset.drift, y: 0, top: 0, h: 0, seen: false }));
if (drifting.length && !still.matches) {
  const near = new IntersectionObserver((list) => list.forEach((e) => (drifting.find((d) => d.el === e.target).seen = e.isIntersecting)), { rootMargin: '20%' });
  const measure = () =>
    drifting.forEach((d) => {
      const r = d.el.getBoundingClientRect();
      Object.assign(d, { top: r.top + scrollY - d.y, h: r.height / 1.09 });
    });
  drifting.forEach((d) => near.observe(d.el));
  loop.onResize(measure);
  measure();
  loop.add((f) => {
    for (const d of drifting) {
      if (!d.seen) continue;
      const room = d.h * 0.043; // marge cachée par le cadre
      const goal = clamp((d.top + d.h / 2 - f.y - f.vh / 2) * -d.k, -room, room);
      const y = damp(d.y, goal, 9, f.dt);
      if (Math.abs(y - d.y) < 0.05) continue;
      d.y = y;
      d.el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    }
  });
}

/* ───── Boutons légèrement aimantés ───── */
if (!coarse.matches && !still.matches) {
  let held = null;
  document.addEventListener(
    'pointermove',
    (e) => {
      const btn = e.target.closest?.('.btn');
      if (btn !== held && held) held.style.translate = '';
      held = btn;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const [x, y] = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
      btn.style.translate = `${(clamp(x, -0.5, 0.5) * 9).toFixed(1)}px ${(clamp(y, -0.5, 0.5) * 6).toFixed(1)}px`;
    },
    { passive: true },
  );
}

const icon = $('[data-bubble]');
if (icon) bubble(icon);
},
'core/loop': (use) => {
// Une seule boucle pour tout le site : défilement, calculs, puis dessin.
const { clamp, damp } = use('core/math');

const still = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');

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
const loop = new Loop();
return { still, coarse, loop };
},
'core/math': (use) => {
// Petites fonctions de calcul partagées par tout le site.
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (t, p = 3) => 1 - (1 - clamp(t)) ** p;
/** Lissage indépendant de la fréquence d’affichage. */
const damp = (a, b, lambda, dt) => mix(a, b, 1 - Math.exp(-lambda * dt));
/** Hasard stable : même graine, même valeur. */
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Couleur « #RRGGBB » en lumière linéaire, pour les calculs d’éclairage. */
const light = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
};

/** Ressort amorti à pas fixe : même mouvement à 60, 90 ou 120 images par seconde. */
class Spring {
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
return { TAU, clamp, mix, mix3, smooth, easeOut, damp, hash, light, Spring };
},
'core/site': (use) => {
// Ce que PHP transmet à la page, et la mémoire de la visite.
const root = document.documentElement;
const rtl = root.dir === 'rtl';
/** Sens de lecture : 1 vers la droite, -1 vers la gauche. */
const dir = rtl ? -1 : 1;
const site = JSON.parse(document.getElementById('site').textContent);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mémoire de l’onglet. Sans stockage disponible, le site fonctionne quand même. */
const memo = {
  get(key) {
    try {
      return JSON.parse(sessionStorage.getItem(`raef-${key}`));
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      sessionStorage.setItem(`raef-${key}`, JSON.stringify(value));
    } catch {
      /* navigation privée ou aperçu isolé */
    }
  },
};
/** Met l’adresse à jour sans recharger la page. Certains navigateurs le refusent à un fichier ouvert depuis le disque. */
const address = (to) => {
  try {
    history.replaceState(null, '', to);
  } catch {
    /* l’adresse reste celle d’arrivée */
  }
};
/** Nom écrit par le visiteur, sinon celui de la maison. */
const name = () => memo.get('name') || site.mark;

const FACES = ['400 60px Ruqaa', 'italic 500 60px Ibarra', '400 30px Alyamama', '300 30px Ysabeau'];
/** Attend les polices utiles à ce texte, sans jamais bloquer plus de deux secondes et demie. */
const fontsFor = (text) => Promise.race([Promise.all(FACES.map((f) => document.fonts.load(f, text))), wait(2500)]).catch(() => null);

/** index.html ouvert d’un double-clic : ni fetch ni image du disque dans WebGL. Un script apporte alors les formes et la planche ; il sert aussi là où un hébergement refuse les .bin. */
const unpack = () =>
  new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = site.pack;
    s.onload = () => ok(Object.assign(site, window.raef));
    s.onerror = () => no(new Error(`${site.pack} introuvable`));
    document.head.append(s);
  });

/** Ouvre le studio 3D dans un canevas. Renvoie null si l’appareil ne sait pas le faire. */
async function openStudio(canvas) {
  try {
    if (new URLSearchParams(location.search).has('sans3d')) throw new Error('3D désactivée');
    if (site.pack && !location.protocol.startsWith('http')) await unpack();
    const [{ Studio }] = await Promise.all([use('paper/studio'), fontsFor(name() + site.words.lead)]);
    const stage = new Studio(canvas, { rtl, name: name(), words: site.words, assets: { objects: site.objects, drape: site.drape, spare: site.pack && unpack } });
    canvas.addEventListener('webglcontextlost', () => {
      stage.lost = true;
      root.classList.remove('staged');
      root.classList.add('no-gl');
    });
    return stage;
  } catch (e) {
    console.info('Scène 3D indisponible, les photos prennent le relais.', e.message);
    root.classList.add('no-gl');
    return null;
  }
}
return { root, rtl, dir, site, $, $$, wait, memo, address, name, fontsFor, openStudio };
},
'paper/studio': (use) => {
// Le studio : une feuille, un décor, un soleil. Tout ce qui est en 3D sur le site passe par ici.
const { clamp, damp, easeOut, hash, light, mix, mix3, smooth, Spring } = use('core/math');
const { geometry, mul, perspective, place, Program, sunView, target, texture, upload } = use('core/gl');
const { ART, Plate, quality } = use('paper/art');
const { AWNING, FORMS, MUG, nip, ROLLER, STAND, VAN } = use('paper/forms');
const { SAMPLES, trace } = use('paper/profile');
const { inks, scenes } = use('paper/scenes');
const S = use('paper/shaders');

const FOV = (28 * Math.PI) / 180;
/** Nombre de degrés de douceur de l’ombre, du bord net à la pénombre large. */
const SOFTNESS = 7;
const COLS = 6;
const ROWS = 4;
/** Matières des objets, dans l’ordre du fichier `objets.bin` : couleur et rugosité. */
const SKIN = [
  ['#F8F8F3', 0.8], ['#1B1B1B', 0.45], ['#3C3C3C', 0.3], ['#26282A', 0.08], ['#FBFBF8', 0.2], ['#DEDEDC', 0.3], ['#2B2B2C', 0.5], ['#D9CBA2', 0.6],
  ['#29292A', 0.85], ['#E6E6E4', 0.32], ['#FCFCF9', 0.25], ['#161616', 0.45], ['#F6F2D6', 0.9], ['#F2F4F4', 0.1], ['#8B9A3A', 0.6], ['#C89B5C', 0.75],
  ['#FAFAF7', 0.95], ['#F1F1EC', 0.95],
];
const skins = (over = {}) => new Float32Array(SKIN.flatMap(([c, r], i) => [...light(over[i]?.[0] ?? c), over[i]?.[1] ?? r]));

class Studio {
  /** @param {HTMLCanvasElement} canvas  @param {{rtl:boolean,name:string,words:object,assets:object}} o */
  constructor(canvas, o) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', stencil: false });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('WebGL 2 indisponible');
    Object.assign(this, { gl, canvas, o, dir: o.rtl ? -1 : 1 });
    this.x = { name: o.name, rtl: o.rtl, t: o.words, rows: [] };
    this.art = new Map();
    this.stale = new Set();
    this.models = null;
    this.quality = 1;
    this.slow = this.count = 0;
    this.best = 1;
    this.photos = 0;
    this.flash = 0;
    this.offset = { x: 0, y: 0, roll: 0, yaw: 0, scale: 1 };
    this.gaze = [0, 0];
    this.spin = new Spring(0, 26, 7);
    this.fly = new Spring(0, 60, 13);
    this.fitted = new Map();
    this.tiles = Array.from({ length: 24 }, () => ({ x: 0, y: 0, r: 0, s: 0 }));
    this.tileSize = [150, 100];
    this.path = new Float32Array((SAMPLES + 1) * 2 * 4);
    /** Avancements neutres, pour une scène posée. */
    this.rest = scenes.map(() => 0.5);

    this.programs = {
      room: new Program(gl, S.ROOM_VERT, S.ROOM_FRAG),
      sheet: new Program(gl, S.SHEET_VERT, S.SHEET_FRAG),
      prop: new Program(gl, S.PROP_VERT, S.PROP_FRAG),
      sheetDepth: new Program(gl, S.SHEET_DEPTH_VERT, S.SHEET_DEPTH_FRAG),
      propDepth: new Program(gl, S.PROP_DEPTH_VERT, S.PROP_DEPTH_FRAG),
      blur: new Program(gl, S.ROOM_VERT, S.BLUR_FRAG),
    };
    this.blank = gl.createVertexArray();
    this.sheet = this.#grid();
    this.shadow = target(gl, 1024, { depth: true });
    this.soft = [0, 1].map(() => target(gl, 512, { levels: SOFTNESS }));
    if (!this.shadow.ok || !this.soft[0].ok) throw new Error('Ombres indisponibles');

    const exact = { wrap: gl.CLAMP_TO_EDGE, min: gl.NEAREST, mag: gl.NEAREST };
    this.tPath = texture(gl, exact);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, SAMPLES + 1, 2, 0, gl.RGBA, gl.FLOAT, this.path);
    this.tDrape = texture(gl, exact);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 73, 73, 0, gl.RGBA, gl.FLOAT, new Float32Array(73 * 73 * 4));
    this.tNoise = this.#noise();
    this.tOlive = this.#olive();
    this.tAtlas = texture(gl);
    upload(gl, this.tAtlas, blankCanvas());
    this.skin = { base: skins(), ink: skins({ 5: [inks.deep, 0.34] }), steel: skins({ 2: ['#DEDEDC', 0.3] }) };
    this.#load(o.assets);
    this.resize();
  }

  /* ───────────── Ressources ───────────── */

  async #load({ objects, drape, spare }) {
    // binaire sur un serveur ordinaire ; en base 64 dans un .json là où les binaires ne sont pas servis
    const get = async (u) => {
      const r = await fetch(u);
      if (!r.ok || r.headers.get('content-type')?.includes('html')) throw new Error(`${r.status} ${u}`);
      return u.endsWith('.json') ? Uint8Array.from(atob(await r.json()), (c) => c.charCodeAt(0)).buffer : r.arrayBuffer();
    };
    try {
      const both = (o, d) => Promise.all([get(o), get(d)]);
      const [a, b] = await both(objects, drape).catch(async (e) => {
        if (!spare) throw e;
        const s = await spare();
        return both(s.objects, s.drape);
      });
      const { gl } = this;
      const q = new Int16Array(b);
      const f = new Float32Array((q.length / 3) * 4);
      for (let i = 0; i < q.length / 3; i++) for (let k = 0; k < 3; k++) f[i * 4 + k] = q[i * 3 + k] / 32767;
      gl.bindTexture(gl.TEXTURE_2D, this.tDrape);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 73, 73, 0, gl.RGBA, gl.FLOAT, f);
      const head = new DataView(a);
      const [jl, vl] = [head.getUint32(4, true), head.getUint32(8, true)];
      const list = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 12, jl)));
      this.models = {};
      for (const [k, m] of Object.entries(list)) {
        const v = new Uint8Array(a, 12 + jl + m.v, m.n * 12);
        const draw = geometry(gl, {
          0: [v, 3, gl.SHORT, true, 12, 0],
          1: [v, 3, gl.BYTE, true, 12, 8],
          2: [v, 1, gl.UNSIGNED_BYTE, true, 12, 11],
          3: [v, 1, gl.SHORT, false, 12, 6],
        }, new Uint16Array(a.slice(12 + jl + vl + m.i, 12 + jl + vl + m.i + m.c * 2)));
        this.models[k] = { draw, box: [...m.o, m.s] };
      }
    } catch (e) {
      console.warn('Objets 3D non chargés : la feuille joue seule.', e);
    }
  }
  /** Grille de 6 × 4 pièces : continue tant que la feuille est entière, séparable au moment de la coupe. */
  #grid() {
    const [nx, ny] = [24, 26];
    const [uv, tile, idx] = [[], [], []];
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const o = uv.length / 2;
        for (let y = 0; y <= ny; y++)
          for (let x = 0; x <= nx; x++) {
            uv.push((i + x / nx) / COLS, (j + y / ny) / ROWS);
            tile.push((i + 0.5) / COLS, (j + 0.5) / ROWS, j * COLS + i);
          }
        for (let y = 0; y < ny; y++)
          for (let x = 0; x < nx; x++) {
            const a = o + y * (nx + 1) + x;
            const b = a + nx + 1;
            idx.push(a, b, a + 1, a + 1, b, b + 1);
          }
      }
    return geometry(this.gl, { 0: [new Float32Array(uv), 2], 1: [new Float32Array(tile), 3] }, new Uint32Array(idx));
  }
  #noise() {
    const { gl } = this;
    const n = 256;
    const layers = [2, 5, 1].map((r, l) => softNoise(n, r, l));
    const d = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) d.set([layers[0][i], layers[1][i], layers[2][i], 255], i * 4);
    const t = texture(gl, { wrap: gl.REPEAT });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  /** Le rameau d’olivier dont on ne voit que l’ombre. */
  #olive() {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 512, 512);
    x.fillStyle = x.strokeStyle = '#000';
    const branch = (ox, oy, angle, length, leaf, seed) => {
      x.save();
      x.translate(ox, oy);
      x.rotate(angle);
      x.lineWidth = 5;
      const P = (t) => [length * t, length * 0.16 * Math.sin(t * 1.9)];
      x.beginPath();
      for (let i = 0; i <= 12; i++) x.lineTo(...P(i / 12));
      x.stroke();
      for (let i = 0; i < 15; i++) {
        const t = 0.06 + (i / 14) * 0.92;
        const [px, py] = P(t);
        for (const s of [-1, 1]) {
          const a = 0.2 - t * 0.35 + s * (0.55 + hash(seed + i * 3 + s) * 0.4) * (1 - 0.35 * t);
          const L = leaf * (1 - 0.35 * t) * (0.85 + hash(seed + i * 5 + s) * 0.3);
          x.save();
          x.translate(px, py);
          x.rotate(a);
          x.beginPath();
          x.moveTo(0, 0);
          x.quadraticCurveTo(L * 0.45, -L * 0.17, L, 0);
          x.quadraticCurveTo(L * 0.45, L * 0.17, 0, 0);
          x.fill();
          x.restore();
        }
      }
      x.restore();
    };
    branch(40, 70, 0.5, 400, 92, 1);
    branch(300, 30, 1.15, 330, 84, 20);
    branch(60, 250, 0.12, 300, 80, 40);
    x.fillStyle = '#fff'; // bord neutre, la texture ne se répète pas
    for (const r of [[0, 0, 512, 10], [0, 502, 512, 10], [0, 0, 10, 512], [502, 0, 10, 512]]) x.fillRect(...r);
    const t = texture(this.gl);
    upload(this.gl, t, c);
    return t;
  }
  /** Planche des vingt-quatre épreuves accrochées au mur. */
  loadPhotos(url) {
    if (this.asked) return;
    this.asked = true;
    const im = new Image();
    im.src = url;
    im.decode().then(() => {
      upload(this.gl, this.tAtlas, im, 8);
      this.photos = 1;
    }, () => (this.asked = false));
  }

  /* ───────────── Maquettes ───────────── */

  setName(name) {
    if (name === this.x.name) return;
    this.x.name = name;
    for (const id of this.art.keys()) this.stale.add(id);
  }
  setRows(rows) {
    this.x.rows = rows;
    this.stale.add('order');
  }
  /** Rejoue le passage de l’encre sur la feuille visible. */
  reprint() {
    this.flash = 1;
  }
  #texture(id) {
    let t = this.art.get(id);
    if (!t) {
      t = texture(this.gl);
      t.canvas = document.createElement('canvas');
      this.art.set(id, t);
      this.stale.add(id);
    }
    if (this.stale.delete(id)) {
      const a = ART[id];
      a.draw(new Plate(t.canvas, a.w, a.h, a.w < 20 ? 1 : quality(this.W * Math.min(devicePixelRatio, 2))), this.x);
      upload(this.gl, t, t.canvas, 8);
    }
    return t;
  }
  /** Prépare une maquette voisine à la fois, pour qu’aucune scène n’attende. */
  warm(i) {
    const next = [i, i + 1, i - 1, i + 2].map((j) => scenes[j]?.id).find((id) => id && (!this.art.has(id) || this.stale.has(id)));
    if (next) this.#texture(next);
    if (next === 'shade') this.#texture('sign');
  }

  /* ───────────── Cadre ───────────── */

  resize() {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    if (!w || !h) return;
    this.W = w;
    this.H = h;
    this.safe = Math.min(h, document.getElementById('svh')?.offsetHeight || h);
    this.base = Math.min(w * 0.9, this.safe * 0.6);
    this.D = h / 2 / Math.tan(FOV / 2);
    this.lens = perspective(FOV, w / h, this.D * 0.1, this.D * 4);
    this.fitted.clear();
    this.#sharpen();
  }
  #sharpen() {
    const dpr = Math.min(devicePixelRatio || 1, this.W < 800 ? 2 : 1.75) * this.quality;
    this.pixels = [Math.round(this.W * dpr), Math.round(this.H * dpr)];
  }
  indexOf(id) {
    return scenes.findIndex((s) => s.id === id);
  }
  sceneOf(id) {
    return scenes[this.indexOf(id)];
  }
  /** Pose d’une scène, corrigée si besoin pour laisser le texte libre. */
  poseOf(s) {
    return this.fitted.get(s.id) ?? (this.W / this.safe < 0.95 ? s.m : s.d);
  }
  fit(id, change) {
    const s = scenes.find((q) => q.id === id);
    this.fitted.delete(id);
    this.fitted.set(id, { ...this.poseOf(s), ...change });
  }
  /**
   * Pose l’objet dans la place laissée par le texte.
   * Portrait : `free` = [haut, bas] de la bande libre. Paysage : `free` = largeur libre depuis le bord opposé au texte.
   */
  arrange(id, free) {
    const s = scenes.find((q) => q.id === id);
    const { W, H, base } = this;
    if (Array.isArray(free)) {
      // les poses « m » sont dessinées pour une bande libre de 375 px, sur un écran de 390 × 780
      const p = s.m;
      const k = Math.min(1.12, (free[1] - free[0]) / (1.068 * base));
      const middle = H / 2 - (free[0] + free[1]) / 2;
      this.fitted.set(id, { ...p, s: p.s * k, y: (middle + ((p.y * 780 - 119) / 351) * base * k) / H });
      return;
    }
    const p = s.d;
    const [inner, outer] = (this.o.rtl && s.spanRtl) || s.span || [0.5, 0.5];
    const k = Math.min(1, (free - 30) / ((inner + outer) * p.s * base));
    const size = p.s * k * base;
    const centre = Math.max(Math.min(W / 2 - p.x * W, free - 30 - inner * size), outer * size);
    this.fitted.set(id, { ...p, s: p.s * k, x: 0.5 - centre / W });
  }
  drag(dx) {
    this.spin.x += dx;
    this.spin.v = 0;
  }
  flick(v) {
    this.spin.kick(v);
  }

  /* ───────────── Une image ───────────── */

  /** @param v { g, dwell[], time, dt, wind, pointer:[x,y] } */
  render(v) {
    const { gl, canvas, pixels } = this;
    // changer la taille efface la toile : on ne le fait qu’au moment de redessiner, sinon l’écran clignote en noir
    if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) [canvas.width, canvas.height] = pixels;
    const m = this.#moment(v);
    this.#shape(m, v);
    const set = this.#light(m, v);
    const body = this.#sheet(m, v);
    const props = this.#dress(m, v);
    this.#shadows(m, body, props);
    const view = this.#camera(m, v);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const world = { ...set, ...this.sun, ...view, tShadow: this.soft[0].map, tGobo: this.tOlive, uTime: v.time, uGrain: 1 };
    gl.disable(gl.DEPTH_TEST);
    this.programs.room.use(world);
    gl.bindVertexArray(this.blank);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);

    const prop = this.programs.prop;
    const sign = props.some((p) => p.sign) ? this.#texture('sign') : this.tNoise;
    const decal = props.some((p) => p.decal) ? this.#texture('wrap') : this.tNoise;
    prop.use(world, { tNoise: this.tNoise, tSign: sign, tDecal: decal, uDecalInk: light(inks.text), uDecalTint: light(inks.ink), uSignInk: light('#F6F7EC'), uSignBg: light(inks.ink), uGold: light(inks.citron) });
    for (const p of props) {
      prop.use({ uModel: p.at, uBox: p.model.box, uSkin: this.skin[p.skin ?? 'base'], uGloss: [0, 1, p.glow ?? 0, p.neon ?? 0], uDecal: [p.decal ?? 0, 0, 0, 0], uSee: p.see ? 1 : 0 });
      p.model.draw();
    }
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    this.programs.sheet.use(world, body, { tNoise: this.tNoise, tAtlas: this.tAtlas });
    this.sheet();
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    this.#adapt(v.dt);
  }

  /** Entre quelles scènes sommes-nous, et avec quelles formes ? */
  #moment(v) {
    const last = scenes.length - 1;
    const g = clamp(v.g, 0, last);
    const i = Math.min(Math.floor(g), last - 1);
    const k = g - i;
    const e = smooth(0.04, 0.96, k);
    const [A, B] = [scenes[i], scenes[i + 1]];
    const dA = v.dwell[i] ?? 0;
    const dB = v.dwell[i + 1] ?? 0;
    const [fa, fb] = [FORMS[A.id](dA, v.time, this.o.rtl), FORMS[B.id](dB, v.time, this.o.rtl)];
    const lerp = (a, b) => mix(a, b, e);
    const [a, b] = [this.poseOf(A), this.poseOf(B)];
    const scale = lerp(a.s, b.s) * this.base * this.offset.scale;
    return { A, B, fa, fb, dA, dB, k, e, lerp, a, b, scale };
  }
  /** Plie le papier et le fait respirer. */
  #shape(m, v) {
    const { fa, fb, e } = m;
    const { gl } = this;
    const flat = m.lerp(fa.table ?? 0, fb.table ?? 0);
    trace(fa.u, fb.u, e, this.path, 0, false);
    m.low = trace(fa.v, fb.v, e, this.path, 1, true);
    gl.bindTexture(gl.TEXTURE_2D, this.tPath);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SAMPLES + 1, 2, gl.RGBA, gl.FLOAT, this.path);
    m.breath = m.lerp(fa.wave[0], fb.wave[0]) * (1 + v.wind * 1.6) + v.wind * 0.006 * (1 - flat);
  }

  /** Heure du jour : soleil, ciel, fond et teinte des ombres. */
  #light({ A, B, e, lerp }) {
    const c = (k) => mix3(light(A[k]), light(B[k]), e);
    // en arabe, toute la scène est retournée, soleil compris
    const [az, el] = [lerp(A.az, B.az) * this.dir, lerp(A.el, B.el)].map((d) => (d * Math.PI) / 180);
    this.sunDir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
    const amb = lerp(A.ambient, B.ambient);
    // le soleil complète le ciel : un papier blanc face au visiteur garde toujours la même clarté
    const force = (lerp(A.expo, B.expo) * 1.03 - amb) / clamp((this.sunDir[2] + 0.22) / 1.22, 0.3, 1);
    const sky = c('sky').map((x) => x * amb * 1.12);
    const bg = c('bg');
    const lum = 0.35 + 0.65 * Math.max(...bg);
    this.sunDir[0] += this.gaze[0] * 0.1;
    return {
      uBg: bg,
      uSun: c('sun').map((x) => x * force),
      uSky: sky,
      uGround: bg.map((x, i) => (x * 0.7 + 0.18) * amb * lum * (i === 2 ? 0.96 : 1)),
      uShade: mix3(A.shade, B.shade, e),
      uGold: c('foil'),
      uGlow: mix3(A.glow ?? [0, 0, 0], B.glow ?? [0, 0, 0], e),
      uGobo: A.olive.map((x, i) => lerp(x, B.olive[i])).map((x, i) => (i === 1 ? x / this.base : x)),
    };
  }

  /** Place la feuille : pose dessinée, élan entre deux scènes, geste du visiteur. */
  #sheet(m, v) {
    const { A, B, fa, fb, k, e, lerp, a, b, scale } = m;
    const { W, H, dir, offset } = this;
    const flat = lerp(fa.table ?? 0, fb.table ?? 0);
    const loose = 1 - flat;
    const whirl = Math.sin(k * Math.PI) * loose;
    this.spin.target = 0;
    const own = lerp(fa.spin ?? 0, fb.spin ?? 0) + this.spin.step(v.dt) * loose;
    const x = lerp(a.x, b.x) * dir * W + offset.x;
    const y = lerp(a.y, b.y) * H + whirl * H * 0.045 + offset.y;
    m.at = [x, y, whirl * this.base * 0.16];
    m.yaw = lerp(a.yaw, b.yaw) * dir + own * dir;
    const roll = lerp(a.roll, b.roll) * dir + whirl * 0.12 * dir + offset.roll;
    const rise = lerp(fa.rise ?? 1, fb.rise ?? 1);
    if (rise < 1) m.at[1] -= (1 - rise) * 1.33 * scale;
    const model = mul(place(m.at, [0, m.yaw + whirl * 0.5 * dir + offset.yaw, roll]), place([lerp(fa.shift ?? 0, fb.shift ?? 0) * scale, 0, 0]));
    const size = [lerp(fa.size[0], fb.size[0]) * scale, lerp(fa.size[1], fb.size[1]) * scale];

    // découpe, puis accrochage : les pièces ne se recollent pas, elles filent vers le mur
    const leaving = A.id === 'table';
    const cut = B.id === 'table' ? mix(fa.cut ?? 0, 0.75, k) : leaving ? 0.75 : lerp(fa.cut ?? 0, fb.cut ?? 0);
    const table = B.id === 'table' ? smooth(0.05, 0.98, k) : leaving ? 1 : 0;
    const tiles = new Float32Array(96);
    if (table) {
      const away = leaving ? easeOut(k * 1.9, 1.5) : 0;
      const [ox, oy] = [m.at[0], m.at[1]];
      const c = Math.cos(-m.yaw);
      this.tiles.forEach((t, q) => {
        const lift = t.lift ?? 0;
        tiles.set([(t.x - ox * (1 - 0)) / (c || 1), t.y - oy + away * H * (1.35 + hash(q) * 0.5), t.r, t.s * (1 + lift * 0.05)], q * 4);
      });
      if (table === 1) model.set(place([ox, oy, 0]));
    }
    const pal = (s) => [s.paper, s.ink, s.tint, s.back].map(light);
    const [pa, pb] = [pal(A), pal(B)];
    // l’intérieur de la boîte fonce quand elle est fermée : aucun jour clair entre les rabats
    if (A.id === 'fold') pa[3] = mix3(pa[3], pa[2], smooth(0.55, 0.8, m.dA));
    if (B.id === 'fold') pb[3] = mix3(pb[3], pb[2], smooth(0.55, 0.8, m.dB));
    this.flash = Math.max(0, this.flash - v.dt / 1.5);
    const print = this.flash > 0 ? -(1 - this.flash) - 1e-4 : fb.print && k > 0.5 ? fb.print : fa.print && k <= 0.5 ? mix(fa.print, 0, k * 2) : 0;
    const die = (s) => (ART[s.id].die ? 1 : 0);
    const flap = [A, B].map((s) => (s.id === 'fold' ? 1 : 0));
    const drape = [A, B].map((s) => (s.id === 'wear' && this.models ? 1 : 0));
    return {
      uModel: model, uSize: size, tPath: this.tPath, tDrape: this.tDrape,
      uWave: [m.breath * scale, lerp(fa.wave[1], fb.wave[1]), lerp(fa.wave[2], fb.wave[2]), v.time * lerp(fa.wave[3], fb.wave[3])],
      uPin: [0, 1, 2].map((q) => lerp(fa.pin[q], fb.pin[q])),
      uPlane: clamp(this.fly.step(v.dt)), uCut: cut, uTable: table, uTiles: tiles, uTile: this.tileSize,
      uDrape: lerp(...drape), uFlap: lerp(...flap),
      tA: this.#texture(A.id), tB: this.#texture(B.id),
      uPaperA: pa[0], uInkA: pa[1], uTintA: pa[2], uBackA: pa[3], uPaperB: pb[0], uInkB: pb[1], uTintB: pb[2], uBackB: pb[3],
      uDie: [die(A) * (1 - smooth(0.02, 0.3, k)), die(B) * smooth(0.66, 0.96, k)],
      uMat: A.mat.map((q, i) => lerp(q, B.mat[i])),
      uWipe: smooth(0.2, 0.82, k), uPrint: print,
      uPhotos: this.photos * (B.id === 'table' ? smooth(0.03, 0.3, k) : leaving ? 1 : 0),
      uGhost: Math.max((fa.ghost ?? 0) * (1 - smooth(0, 0.12, k)), (fb.ghost ?? 0) * smooth(0.88, 1, k)),
      uPeel: Math.max((fa.peel ?? 0) * (1 - smooth(0.0, 0.05, k)), (fb.peel ?? 0) * smooth(0.95, 1, k)),
      uClip: rise < 1 ? rise + 0.0 : 1,
    };
  }

  /** Accessoires : chaque plateau glisse hors champ quand la feuille part vers le suivant. */
  #dress(m, v) {
    const list = [];
    if (!this.models) return list;
    const slide = smooth(0.0, 0.9, m.k);
    const reach = this.W * 0.5 + this.base * 1.5;
    const add = (scene, form, d, pose, x, gone) => {
      const dress = DRESS[scene.id];
      if (!dress || gone >= 1) return;
      const s = pose.s * this.base * this.offset.scale;
      const yaw = (pose.yaw + (form.spin ?? 0) + this.spin.x) * this.dir;
      const root = place([pose.x * this.dir * this.W + x + this.offset.x, pose.y * this.H + this.offset.y, 0], [0, yaw, 0], s);
      dress({ d, t: v.time, form, dir: this.dir, gone, leaving: scene === m.A }, (name, at, extra = {}) => {
        if (this.models[name]) list.push({ model: this.models[name], at: mul(root, at), ...extra });
      });
    };
    add(m.A, m.fa, m.dA, m.a, -slide * reach * this.dir, slide);
    add(m.B, m.fb, m.dB, m.b, (1 - slide) * reach * this.dir, 1 - slide);
    return list;
  }

  /** Carte d’ombre adoucie, vue depuis le soleil. */
  #shadows(m, body, props) {
    const { gl } = this;
    const wide = Math.max((m.fa.table ?? 0) * (1 - m.k), m.B.id === 'table' ? m.k : 0, m.A.id === 'table' ? 1 - m.k * 0.6 : 0);
    const reach = m.lerp(REACH[m.A.id] ?? 1.15, REACH[m.B.id] ?? 1.15) * m.scale;
    const radius = mix(reach, Math.max(this.W, this.H) * 0.62, wide);
    const drop = m.lerp(DROP[m.A.id] ?? 0, DROP[m.B.id] ?? 0) * m.scale;
    const centre = [mix(m.at[0], 0, wide), mix(m.at[1] - drop, 0, wide), 0];
    const s = sunView(this.sunDir, centre, radius);
    this.sun = { uL: s.n, uLu: s.u.map((q) => q * this.dir), uLv: s.v, uShadowM: s.m };
    this.pool = [...centre, radius];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadow.fb[0]);
    gl.viewport(0, 0, this.shadow.size, this.shadow.size);
    gl.clearColor(1, 1, 0, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.programs.sheetDepth.use(body, { uShadowM: s.m });
    this.sheet();
    const p = this.programs.propDepth.use({ uShadowM: s.m });
    for (const q of props) {
      p.use({ uModel: q.at, uBox: q.model.box });
      q.model.draw();
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.blank);
    const blur = (from, to, level, dir) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb[level]);
      gl.viewport(0, 0, to.size >> level, to.size >> level);
      this.programs.blur.use({ tMap: from.map, uDir: dir, uLevel: level });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const [soft, spare] = this.soft;
    blur(this.shadow, spare, 0, [1 / soft.size, 0]);
    blur(spare, soft, 0, [0, 1 / soft.size]);
    gl.bindTexture(gl.TEXTURE_2D, soft.map);
    gl.generateMipmap(gl.TEXTURE_2D);
    // chaque réduction est adoucie à son tour : sans cela, une ombre très douce montre des marches
    for (let level = 1; level < SOFTNESS; level++) {
      const px = 2 ** level / soft.size;
      blur(soft, spare, level, [px, 0]);
      blur(spare, soft, level, [0, px]);
    }
  }

  /** Caméra : elle plonge un peu quand l’objet est posé, et suit le regard du visiteur. */
  #camera(m, v) {
    const { D, W, H } = this;
    const loose = 1 - m.lerp(m.fa.table ?? 0, m.fb.table ?? 0);
    this.gaze[0] = damp(this.gaze[0], v.pointer?.[0] ?? 0, 3.2, v.dt);
    this.gaze[1] = damp(this.gaze[1], v.pointer?.[1] ?? 0, 3.2, v.dt);
    const p = m.lerp(m.a.pitch, m.b.pitch) + this.gaze[1] * 0.018 * loose;
    const y = this.gaze[0] * 0.035 * loose;
    const [sp, cp, sy, cy] = [Math.sin(p), Math.cos(p), Math.sin(y), Math.cos(y)];
    const cam = [D * sy * cp, D * sp, D * cy * cp];
    const front = [-sy * cp, -sp, -cy * cp];
    const right = [cy, 0, -sy];
    const up = [-sy * sp, cp, -cy * sp];
    const dot = (a) => -(a[0] * cam[0] + a[1] * cam[1] + a[2] * cam[2]);
    const back = front.map((q) => -q);
    const look = new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, dot(right), dot(up), dot(back), 1]);
    // le sol se place sous l’objet posé ; sinon il descend hors champ
    const floor = (s, f, pose, low) => (s.floor ? pose.y * H + this.offset.y + (FLOOR[s.id]?.(low) ?? low * f.size[1]) * pose.s * this.base : -H * 0.95);
    const F = mix(floor(m.A, m.fa, m.a, m.low), floor(m.B, m.fb, m.b, m.low), smooth(0.1, 0.9, m.k));
    const k = Math.tan(FOV / 2);
    const back2 = m.lerp(WALL[m.A.id] ?? 0.62, WALL[m.B.id] ?? 0.62) * this.base;
    return {
      uView: mul(this.lens, look), uCam: cam, uRight: right, uUp: up, uFront: front, uLens: [(k * W) / H, k],
      uRoom: [F, -back2, this.base * 0.55], uPool: this.pool,
    };
  }

  /** Allège l’image si l’appareil peine. Un écran bridé à 30 images par seconde (économie d’énergie) n’est pas un appareil lent. */
  #adapt(dt) {
    this.count++;
    this.slow = damp(this.slow, dt, 1.2, dt);
    this.best = Math.min(this.best, dt);
    if (this.count < 90) return;
    const limit = this.best > 0.029 ? 1 / 25 : 1 / 42;
    this.count = 0;
    this.best = 1;
    if (this.slow < limit || this.quality <= 0.55) return;
    this.quality = Math.max(0.55, this.quality * 0.82);
    this.#sharpen();
  }
}

/* ───────────── Plateaux ───────────── */

const REACH = { shade: 1.55, wrap: 1.25, unroll: 1.15, wear: 0.95, gift: 0.62, print: 1.05, fold: 0.95 };
const DROP = { shade: 0.35, unroll: 0.7, wrap: 0 };
const WALL = { hero: 0.42, name: 0.4, print: 0.75, fold: 0.9, wear: 0.2, gift: 0.7, shade: 1.4, wrap: 1.3, unroll: 0.8, invite: 0.9, cut: 0.45, table: 0.03, order: 0.42 };
/** Hauteur du sol sous l’objet, en unités de l’objet, quand elle ne se déduit pas de la feuille. */
const FLOOR = {
  gift: () => -0.049 * MUG,
  shade: () => -2.86 * AWNING.unit,
  wrap: () => -1.195 * VAN,
  unroll: () => -2.12 * STAND,
  invite: () => -0.5,
};
const DRESS = {
  print({ d, gone, leaving }, add) {
    const R = ROLLER;
    const turn = ((nip(0) - nip(d)) * 1.2) / R;
    const back = leaving ? -0.55 * easeOut(gone / 0.03) : 0; // la presse recule et laisse la feuille se détacher
    add('roller', place([0, 0.598 * R, back - 0.801 * R], [turn, 0, 0], [1, 0.97, 0.97]), { skin: 'ink' });
    add('roller', place([0, -0.598 * R, back + 0.801 * R], [-turn, 0, 0], [1, 0.95, 0.95]));
    add('plates', place([0, 0, back]));
  },
  wear(_, add) {
    add('hanger', place([0, 0.369, -0.012], [0, 0, 0], 1.25));
    add('tee', place([0, -0.5, 0], [0, 0, 0], 1.25));
  },
  gift({ dir }, add) {
    add('mug', place([0, -0.049 * MUG, 0], [0, dir > 0 ? 0.1 : Math.PI - 0.1, 0], MUG));
  },
  shade({ d, form }, add) {
    const u = AWNING.unit;
    const at = (x, y, z, r = [0, 0, 0], s = u) => place([x * u, (y - 2.86) * u, (z - 0.02) * u], r, s);
    const slope = form.v.tilt;
    const T = [2.86 - 1.262 * Math.cos(slope) + 0.012, 0.02 + 1.262 * Math.sin(slope) + 0.02];
    const night = smooth(0.62, 1, d);
    add('shop', at(0, 0, 0), { sign: true, see: true, glow: mix(0.35, 1, night), neon: night });
    add('tree', at(2.22, 0, 0.42));
    add('rod', at(0, T[0], T[1], [0, 0, 0], [3.9 * u, 0.014 * u, 0.014 * u]));
    for (const s of [-1, 1]) {
      const [dy, dz] = [T[0] - 2.24, T[1] - 0.02];
      const len = Math.hypot(dy, dz);
      add('rod', mul(at(s * 1.83, 2.24 + dy / 2, 0.02 + dz / 2, [Math.atan2(-dy, dz), Math.PI / 2, 0], [len * u, 0.011 * u, 0.011 * u]), place()));
    }
  },
  wrap({ form, gone, dir }, add) {
    const at = (x, y, z, r = [0, 0, 0], s = VAN) => place([(x - 2.55) * VAN, (y - 1.195) * VAN, (z - 1.03) * VAN], r, s);
    const roll = (gone * 26 * dir) % (Math.PI * 2);
    add('van', at(0, 0, 0), { decal: form.peel >= 0.995 ? 1.1 : form.peel });
    for (const x of [4.18, 1.0]) for (const s of [-1, 1]) add('wheel', at(x, 0.36, s * 0.845, [(s * Math.PI) / 2, s * roll, 0]));
  },
  unroll({ form }, add) {
    const at = (y, z = 0) => place([0, (y - 2.12) * STAND, z * STAND], [0, 0, 0], STAND);
    const top = 0.1 + 2.02 * form.rise;
    add('stand', at(0));
    add('rod', place([0, (top + 0.012 - 2.12) * STAND, 0], [0, 0, 0], [0.9 * STAND, 0.02 * STAND, 0.016 * STAND]), { skin: 'steel' });
    add('rod', place([0, (top / 2 + 0.05 - 2.12) * STAND, -0.04 * STAND], [0, 0, Math.PI / 2], [top * STAND, 0.009 * STAND, 0.009 * STAND]), { skin: 'steel' });
  },
  invite({ t, dir }, add) {
    add('sprig', place([dir * 0.32, -0.492, 0.42], [-Math.PI / 2 + Math.PI / 2, 0.4 * dir, 0], 0.62));
  },
  fold({ dir }, add) {
    add('sprig', place([dir * -0.62, -0.352, 0.36], [0, dir > 0 ? 0.35 : 2.8, 0], 0.55));
  },
};

function blankCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = 4;
  return c;
}
/** Bruit doux et répétable, pour le grain du papier. */
function softNoise(n, r, seed) {
  let a = new Float32Array(n * n).map((_, i) => hash(i + seed * 9973));
  for (let pass = 0; pass < 2; pass++) {
    const b = new Float32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let s = 0;
        for (let k = -r; k <= r; k++) s += pass ? a[((y + k + n) % n) * n + x] : a[y * n + ((x + k + n) % n)];
        b[y * n + x] = s / (2 * r + 1);
      }
    a = b;
  }
  let [lo, hi] = [1, 0];
  for (const v of a) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return a.map((v) => ((v - lo) / (hi - lo)) * 255);
}
return { Studio };
},
'core/gl': (use) => {
// Socle WebGL2 minimal : programmes, géométries, textures, cibles de rendu et matrices.
class Program {
  constructor(gl, vs, fs) {
    this.gl = gl;
    const p = (this.p = gl.createProgram());
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, `#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n${src}`);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    this.u = {};
    let unit = 0;
    const F = { [gl.FLOAT]: '1fv', [gl.FLOAT_VEC2]: '2fv', [gl.FLOAT_VEC3]: '3fv', [gl.FLOAT_VEC4]: '4fv' };
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const { name, type } = gl.getActiveUniform(p, i);
      const at = gl.getUniformLocation(p, name);
      this.u[name.replace('[0]', '')] = F[type]
        ? (v) => gl[`uniform${F[type]}`](at, v.length === undefined ? [v] : v)
        : type === gl.FLOAT_MAT4
          ? (v) => gl.uniformMatrix4fv(at, false, v)
          : ((slot) => (v) => {
              gl.activeTexture(gl.TEXTURE0 + slot);
              gl.bindTexture(gl.TEXTURE_2D, v);
              gl.uniform1i(at, slot);
            })(unit++);
    }
  }
  /** Active le programme et transmet les valeurs ; les noms inconnus sont ignorés. */
  use(...sets) {
    this.gl.useProgram(this.p);
    for (const set of sets) for (const k in set) this.u[k]?.(set[k]);
    return this;
  }
}

/** Géométrie : attributs { emplacement: [données, taille, type, normalisé, pas, décalage] } et indices. */
function geometry(gl, attributes, index) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const seen = new Map();
  for (const [at, [data, size, type = gl.FLOAT, norm = false, stride = 0, offset = 0]] of Object.entries(attributes)) {
    if (!seen.has(data)) {
      seen.set(data, gl.createBuffer());
      gl.bindBuffer(gl.ARRAY_BUFFER, seen.get(data));
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    } else gl.bindBuffer(gl.ARRAY_BUFFER, seen.get(data));
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, type, norm, stride, offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const type = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  return () => {
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, index.length, type, 0);
  };
}

function texture(gl, { wrap = gl.CLAMP_TO_EDGE, min = gl.LINEAR_MIPMAP_LINEAR, mag = gl.LINEAR } = {}) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
  return t;
}
/** Envoie une image ou un canevas dans une texture, avec ses réductions. */
function upload(gl, t, image, sharp = 4) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  const x = gl.getExtension('EXT_texture_filter_anisotropic');
  if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(sharp, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}
/** Cible de rendu en demi-flottants : deux nombres par point, assez pour des ombres très douces. `levels` : réductions où l’on dessine aussi. */
function target(gl, size, { depth = false, levels = 1 } = {}) {
  const map = texture(gl);
  gl.texStorage2D(gl.TEXTURE_2D, Math.log2(size) + 1, gl.RG16F, size, size);
  const fb = Array.from({ length: levels }, (_, level) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, level);
    return f;
  });
  if (depth) {
    const rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  }
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { map, fb, size, ok };
}

/* ---- Matrices 4 × 4, colonne par colonne ---- */
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const perspective = (fov, aspect, near, far) => {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
};
/** Position, rotation (x puis y puis z) et échelle. */
const place = ([x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], s = 1) => {
  const [sx, cx, sy, cy, sz, cz] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  const [i, j, k] = s.length ? s : [s, s, s];
  return new Float32Array([
    cy * cz * i, (sx * sy * cz + cx * sz) * i, (sx * sz - cx * sy * cz) * i, 0,
    -cy * sz * j, (cx * cz - sx * sy * sz) * j, (sx * cz + cx * sy * sz) * j, 0,
    sy * k, -sx * cy * k, cx * cy * k, 0,
    x, y, z, 1,
  ]);
};
const unit = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Regard du soleil : base orthonormée, et matrice qui ramène la zone éclairée entre −1 et 1. */
function sunView(dir, center, radius) {
  const n = unit(dir);
  const u = unit(cross([0, 1, 0], n));
  const v = cross(n, u);
  const d = (a) => -(a[0] * center[0] + a[1] * center[1] + a[2] * center[2]) / radius;
  const k = 1 / radius;
  // la profondeur grandit en s’éloignant du soleil
  const m = new Float32Array([u[0] * k, v[0] * k, (-n[0] * k) / 1.6, 0, u[1] * k, v[1] * k, (-n[1] * k) / 1.6, 0, u[2] * k, v[2] * k, (-n[2] * k) / 1.6, 0, d(u), d(v), -d(n) / 1.6, 1]);
  return { m, n, u, v };
}
return { Program, geometry, texture, upload, target, mul, perspective, place, sunView };
},
'paper/art': (use) => {
// Les maquettes imprimées, dessinées en direct avec le nom du visiteur.
// Chaque couleur du canevas est une couche d’impression : rouge = encre, vert = dorure, bleu = aplat, transparence = découpe.
const { clamp } = use('core/math');

const LAYER = { ink: '255,0,0', foil: '0,255,0', tint: '0,0,255' };
const isArabic = (s) => /[\u0600-\u06FF]/.test(s);

class Plate {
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
const ART = {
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
const quality = (width) => clamp(width / 1100, 0.62, 1);
return { isArabic, Plate, ART, quality };
},
'paper/forms': (use) => {
// Les gestes du papier. `d` : avancement dans la scène (0 → 1), `t` : temps.
const { clamp, easeOut, mix, smooth, TAU } = use('core/math');
const { arc, fold, profile, sum } = use('paper/profile');

const H = Math.PI / 2;
const ROLLER = 0.115;
const TURN = 2.5;
/** Position du papier entre les deux rouleaux. */
const nip = (d) => mix(0.84, 0.1, d);
/** Store : longueur de toile, longueur du lambrequin et angle une fois ouvert, relevés sur la façade. */
const AWNING = { size: [1.5, 0.589], edge: 0.8238, slope: 1.1464, unit: 1.5 / 3.9 };
const awningSlope = (d) => mix(0.42, AWNING.slope, smooth(0.02, 0.5, d));
const VAN = 1.6 / 5.1;
const STAND = 1.33 / 2.02;
const MUG = 5.01;

const still = { wave: [0, 1, 1, 1], pin: [0, 0, 0] };

const FORMS = {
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
return { ROLLER, nip, AWNING, awningSlope, VAN, STAND, MUG, FORMS };
},
'paper/profile': (use) => {
// La feuille ne s’étire jamais. Une forme est décrite par l’angle de sa tangente le long du papier ;
// on intègre cet angle pour obtenir la courbe. Mélanger deux formes = mélanger leurs angles : le papier plie, il ne fond pas.
const { clamp, mix } = use('core/math');

const SAMPLES = 256;
const step = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Pli net à la position `at` (0 → 1). */
const fold = (at, angle, w = 0.02) => (s) => angle * step(at - w / 2, at + w / 2, s);
/** Courbure régulière entre deux positions. */
const arc = (from, to, angle) => (s) => angle * clamp((s - from) / (to - from));
const sum = (...f) => (s) => f.reduce((t, g) => t + g(s), 0);
/** `anchor` : point fixe du papier ; `tilt` : inclinaison en ce point ; `center` : 1 = recentrer sur l’encombrement. */
const profile = (angle = () => 0, options = {}) => ({ angle, anchor: 0.5, tilt: 0, center: 1, ...options });

/** Écrit la courbe mélangée dans une ligne de texture : position (2) puis cosinus et sinus de la tangente. */
function trace(a, b, k, out, row, down) {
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
return { SAMPLES, fold, arc, sum, profile, trace };
},
'paper/scenes': (use) => {
// ─── La scénographie ───
// Une journée de lumière, du petit matin à la nuit. Une scène = un fond, un soleil, un papier et une pose.
// Pour changer une ambiance, tout se passe ici.

/** Les couleurs viennent du logo : citron #D9FC03, fuchsia #FD027D, noir. Fonds en teintes claires, objets et textes en teintes foncées. */
const inks = {
  ink: '#161616', // noir du logo
  text: '#161616',
  deep: '#8C0D49', // fuchsia foncé
  fuchsia: '#C40F63', // dorure fuchsia
  citron: '#CFE23A', // dorure citron
  lime: '#DDEA8C',
  rose: '#F5B7CF',
  paper: '#FDFDFA',
  cream: '#FBFBF2',
};
const { ink, text, deep, fuchsia, citron, lime, rose, paper, cream } = inks;

// x et y : fraction de l’écran depuis le centre, x > 0 vers la fin de ligne (à gauche en arabe).
const pose = (x, y, s, yaw = 0, roll = 0, pitch = 0) => ({ x, y, s, yaw, roll, pitch });
// `span` : place occupée de part et d’autre du centre, vers le texte puis vers le bord de l’écran (le bord peut couper la façade).
// `spanRtl` : la même mesure en arabe, quand l’objet n’est pas symétrique.
// `glow` : halo de lampe autour de l’objet, pour les scènes du soir.
/** Heure du jour : azimut et hauteur du soleil, sa couleur, l’exposition, le ciel, la teinte des ombres. */
const hour = (az, el, sun, expo, sky, ambient, shade) => ({ az, el, sun, expo, sky, ambient, shade });
const DAWN = hour(-52, 32, '#FFFCEE', 0.97, '#EEF3E8', 0.48, [0.78, 0.8, 0.77]);
const MORNING = hour(-46, 40, '#FFFDF4', 0.98, '#F0F3EE', 0.48, [0.78, 0.79, 0.79]);
const NOON = hour(-30, 52, '#FFFEF9', 0.98, '#F1F3F1', 0.49, [0.79, 0.8, 0.79]);
const AFTER = hour(50, 36, '#FFFAF2', 1, '#F3F0F2', 0.47, [0.8, 0.77, 0.79]);
const GOLDEN = hour(-36, 36, '#FFFBEE', 0.98, '#F2F2EF', 0.55, [0.8, 0.8, 0.76]);
const SUNSET = hour(-50, 26, '#FFEDF0', 0.97, '#EFE4EB', 0.44, [0.78, 0.69, 0.75]);
const BLUE = hour(-42, 38, '#FFF6F6', 0.97, '#E9E4EB', 0.45, [0.76, 0.73, 0.77]);
const NIGHT = hour(-34, 42, '#FFF3F1', 0.97, '#E8DFE7', 0.44, [0.76, 0.7, 0.75]);

const scenes = [
  {
    id: 'hero', bg: '#F0F5D5', span: [0.44, 0.44], ...DAWN, olive: [0.5, 0.59, 0.5, 0.42],
    paper, ink: text, tint: ink, back: '#F7F7F2', foil: fuchsia, mat: [0.6, 0.2, 0.5, 0],
    m: pose(0.02, 0.16, 0.84, -0.42, 0.1, 0.02), d: pose(0.19, 0.03, 1.1, -0.44, 0.1, 0.02),
  },
  {
    id: 'name', bg: '#F0F0EB', span: [0.6, 0.58], ...MORNING, olive: [0.42, 0.55, 0.62, 0.5],
    paper, ink, tint: ink, back: '#F4F4EE', foil: fuchsia, mat: [0.6, 0.2, 0.45, 0],
    m: pose(0, 0.17, 0.86, 0.2, -0.05, 0.02), d: pose(0.2, 0.02, 1.04, -0.32, 0.04, 0.02),
  },
  {
    id: 'print', bg: '#FAE5ED', span: [0.7, 0.74], ...MORNING, olive: [0.3, 0.52, 0.2, 0.55],
    paper, ink: text, tint: ink, back: '#FAFAF6', foil: citron, mat: [0.55, 0.25, 0.35, 0],
    m: pose(0, 0.13, 0.62, 0.62, 0, 0.1), d: pose(0.19, 0.06, 0.94, -0.6, 0, 0.1),
  },
  {
    id: 'fold', bg: '#EFF4D2', span: [0.42, 0.5], ...NOON, olive: [0.42, 0.52, 0.45, 0.3], floor: true,
    paper: '#FBE6EE', ink: '#F8D9E5', tint: deep, back: '#F8DCE7', foil: citron, mat: [0.45, 0.35, 0, 0],
    m: pose(0, 0.13, 0.74, 0.56, 0, 0.2), d: pose(0.18, 0.01, 0.98, -0.56, 0, 0.2),
  },
  {
    id: 'wear', bg: '#F9E0E9', span: [0.5, 0.5], ...NOON, olive: [0.45, 0.46, 0.72, 0.3],
    paper: '#FAFAF7', ink: text, tint: ink, back: '#F1F1EC', foil: fuchsia, mat: [0.95, 0, 0.12, 1],
    m: pose(0, 0.13, 0.86, 0.14, 0, 0.02), d: pose(0.19, 0.03, 1.22, -0.2, 0, 0.02),
  },
  {
    id: 'gift', bg: '#F1F5DB', span: [0.24, 0.3], ...AFTER, olive: [0.36, 0.52, 0.2, 0.5], floor: true,
    paper: '#FBFBF8', ink: text, tint: ink, back: '#FBFBF8', foil: fuchsia, mat: [0.2, 0.8, 0, 0],
    m: pose(0, 0.12, 1.12, 0.1, 0, 0.24), d: pose(0.18, 0.0, 1.5, -0.1, 0, 0.24),
  },
  {
    id: 'shade', bg: '#F3F6DC', span: [0.92, 0.88], spanRtl: [1, 0.72], ...GOLDEN, olive: [0, 1, 0, 0], floor: true,
    paper: '#FBFBF6', ink: text, tint: '#A3114F', back: '#F6F0EC', foil: citron, mat: [0.85, 0.05, 0.6, 0.5],
    m: pose(0, 0.235, 0.52, 0.34, 0, 0.05), d: pose(0.19, 0.17, 0.8, -0.36, 0, 0.05),
  },
  {
    id: 'wrap', bg: '#F8D9E4', span: [0.72, 0.86], spanRtl: [0.72, 0.98], ...SUNSET, olive: [0, 1, 0, 0], floor: true,
    paper: '#FBFBF8', ink: text, tint: ink, back: '#F4F4EE', foil: citron, mat: [0.35, 0.5, 0, 0],
    m: pose(0, 0.13, 0.54, 0.42, 0, 0.12), d: pose(0.185, 0.01, 0.94, -0.46, 0, 0.12),
  },
  {
    id: 'unroll', bg: '#EAE6E9', span: [0.32, 0.36], ...BLUE, olive: [0, 1, 0, 0], floor: true,
    paper: ink, ink: cream, tint: '#8F1450', back: '#D9D6D8', foil: citron, mat: [0.45, 0.3, 0, 0],
    m: pose(0, 0.36, 0.56, 0.3, 0, 0.06), d: pose(0.2, 0.37, 0.74, -0.38, 0, 0.06),
  },
  {
    id: 'invite', bg: '#F7DEE8', span: [0.72, 0.84], ...NIGHT, olive: [0, 1, 0, 0], floor: true,
    paper: '#FDFCF8', ink: text, tint: lime, back: '#E3EEA0', foil: fuchsia, mat: [0.7, 0.15, 0.3, 0],
    m: pose(0, 0.14, 0.58, -0.16, 0, 0.16), d: pose(0.18, 0.03, 0.96, -0.2, 0, 0.16),
  },
  {
    id: 'cut', bg: '#F0F5D6', span: [1.02, 0.94], ...DAWN, olive: [0.2, 0.52, 0.4, 0.5],
    paper, ink, tint: lime, back: rose, foil: '#E0267E', mat: [0.6, 0.2, 0.3, 0],
    m: pose(0, 0.145, 0.56, 0.3, 0.05, 0.08), d: pose(0.2, 0.02, 0.82, -0.34, 0.05, 0.08),
  },
  {
    id: 'table', bg: '#F5F6EC', ...MORNING, olive: [0.34, 0.37, 0.2, 0.3],
    paper, ink, tint: lime, back: paper, foil: fuchsia, mat: [0.55, 0.2, 0, 0], m: pose(0, 0, 1), d: pose(0, 0, 1),
  },
  {
    // les quatre points de vente : la feuille attend hors champ
    id: 'places', bg: '#EEF4D2', ...MORNING, olive: [0.4, 0.5, 0.4, 0.45],
    paper, ink, tint: ink, back: '#F4F4EE', foil: fuchsia, mat: [0.6, 0.2, 0.45, 0],
    m: pose(0.1, 1.3, 0.72, 0.9, 0.5, 0.02), d: pose(0.22, 1.3, 1.02, -0.9, 0.5, 0.02),
  },
  {
    id: 'order', bg: '#FBE9F0', span: [0.46, 0.46], ...MORNING, olive: [0.42, 0.53, 0.5, 0.42],
    paper, ink, tint: ink, back: '#F4F4EE', foil: fuchsia, mat: [0.6, 0.2, 0.45, 0],
    m: pose(0, 0.17, 0.72, 0.28, 0.05, 0.02), d: pose(0.22, 0.02, 1.02, -0.4, 0.06, 0.02),
  },
];
const sceneIndex = (id) => scenes.findIndex((s) => s.id === id);
return { inks, scenes, sceneIndex };
},
'paper/shaders': (use) => {
const { SAMPLES } = use('paper/profile');

/* ─────────────  Position d’un point de la feuille  ───────────── */
const PLACE = `
uniform sampler2D tPath, tDrape;
uniform vec2 uSize;
uniform vec4 uWave;   // souffle : amplitude, fréquence u, fréquence v, phase
uniform vec3 uPin;    // là où le papier est libre : le long de u, de v, partout
uniform float uPlane, uCut, uTable, uDrape, uFlap;
uniform vec4 uTiles[24];  // épreuves au mur : x, y, rotation, échelle
uniform vec2 uTile;
const float N = ${SAMPLES}.;
float hash(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
vec4 path(float s, int row){
  float x = clamp(s,0.,1.)*N; float i = min(floor(x), N-1.);
  return mix(texelFetch(tPath, ivec2(int(i),row),0), texelFetch(tPath, ivec2(int(i)+1,row),0), x-i);
}
vec3 drape(vec2 p){
  vec2 q = clamp(vec2(p.x,1.-p.y),0.,1.)*72.; vec2 i = min(floor(q),71.), f = q-i; ivec2 c = ivec2(i);
  vec3 a = mix(texelFetch(tDrape,c,0).xyz, texelFetch(tDrape,c+ivec2(1,0),0).xyz, f.x);
  vec3 b = mix(texelFetch(tDrape,c+ivec2(0,1),0).xyz, texelFetch(tDrape,c+ivec2(1,1),0).xyz, f.x);
  return mix(a,b,f.y);
}
vec3 plane(vec2 p){
  float x = p.x*2.-1., tail = p.y, ax = abs(x), s = sign(x)+step(x,0.)*step(0.,x);
  float w = tail*.60, keel = .22;
  vec3 q = ax < keel ? vec3(.012*s, 0., -(1.-ax/keel)*.24*tail) : vec3(s*(ax-keel)/(1.-keel)*w, 0., .16*(ax-keel)*tail);
  return vec3(q.x, .5-p.y, q.z)*uSize.y*1.05;
}
vec3 sheet(vec2 p){
  vec4 a = path(p.x,0), b = path(p.y,1);
  vec3 side = vec3(-a.w,0.,a.z);
  float w = uPin.x*p.x + uPin.y*p.y + uPin.z;
  float h = uWave.x*w*( sin(6.2832*(p.x*uWave.y+p.y*uWave.z)-uWave.w)*.62 + sin(6.2832*(p.x*uWave.y*1.7-p.y*uWave.z*1.3)+uWave.w*1.31+1.7)*.38 );
  vec3 P = vec3(a.x,0.,a.y)*uSize.x + side*b.y*uSize.y + vec3(0.,b.x*uSize.y,0.) + (side*b.z + vec3(0.,b.w,0.))*h;
  // les rabats latéraux passent sous les deux autres
  if (uFlap > 0.) { float lat = step(.5, mod(floor(p.x*4.)+1.,2.)); P.y += uFlap*lat*uSize.y*.009*(step(5./6.,p.y)*smoothstep(5./6.,.87,p.y) - step(p.y,1./6.)*smoothstep(1./6.,.13,p.y)); }
  if (uDrape > 0.) P = mix(P, drape(p)*uSize.y + vec3(0.,0.,h*(1.-p.y)*.5), uDrape);
  return uPlane > 0. ? mix(P, plane(p), uPlane) : P;
}
mat3 rot(vec3 a, float t){ float c=cos(t), s=sin(t), o=1.-c; return mat3(a.x*a.x*o+c, a.y*a.x*o+a.z*s, a.z*a.x*o-a.y*s, a.x*a.y*o-a.z*s, a.y*a.y*o+c, a.z*a.y*o+a.x*s, a.x*a.z*o+a.y*s, a.y*a.z*o-a.x*s, a.z*a.z*o+c); }
vec3 put(vec2 p, vec3 tile){
  if (uCut <= 0.) return sheet(p);
  float id = tile.z, r = hash(id), r2 = hash(id+7.);
  // chaque pièce s’envole en gardant la courbure qu’elle avait
  vec3 C = sheet(tile.xy), d = sheet(p) - C;
  float k = clamp(uCut*1.6 - (tile.x*.35+tile.y*.25), 0., 1.); k = k*k*(3.-2.*k);
  vec3 ax = normalize(vec3(r-.5, r2-.5, .35));
  vec3 Q = C + rot(ax, k*(1.1+r*1.3))*d + (vec3((tile.x-.5)*.6, (.5-tile.y)*.4+.02, (r-.3)*.7))*uSize.x*k;
  if (uTable <= 0.) return Q;
  float t = clamp(uTable*1.55 - r*.55, 0., 1.); t = t*t*(3.-2.*t);
  vec4 T = uTiles[int(id)];
  vec2 l = (p-tile.xy)*vec2(6.,-4.)*uTile*T.w;
  float f = 6.2832*t, c = cos(T.z), s = sin(T.z);
  vec3 L = vec3(l.x*cos(f), l.y, l.x*sin(f));
  // une épreuve posée au mur garde un léger galbe
  float lift = .030*uTile.x*(pow(abs(p.x-tile.x)*12.,3.)*.5 + .6);
  return mix(Q, vec3(T.x + L.x*c - L.y*s, T.y + L.x*s + L.y*c, L.z + lift), t) + vec3(0.,0.,sin(t*3.14159)*uSize.x*.35);
}`;

const SHEET_IN = `layout(location=0) in vec2 uv; layout(location=1) in vec3 tile; uniform mat4 uModel;`;
const PROP_IN = `layout(location=0) in vec3 position; layout(location=1) in vec3 normal; layout(location=2) in float ao; layout(location=3) in float kind; uniform mat4 uModel; uniform vec4 uBox;`;

/* ─────────────  Lumière commune  ───────────── */
const LIGHT = `
uniform vec3 uCam, uL, uLu, uLv, uSun, uSky, uGround;
uniform mat4 uShadowM; uniform sampler2D tShadow, tGobo;
uniform vec4 uGobo;      // force, échelle, décalage x, y
uniform float uTime, uGrain;
/** Hautes lumières adoucies, puis passage à l’écran. */
vec3 toScreen(vec3 c){ c = max(c,0.); vec3 h = max(c-.78,0.); c = min(c,.78) + .22*(1.-exp(-h/.22)); return mix(12.92*c, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
float dither(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; }
/** Part de soleil qui arrive en P. Plus lod est grand, plus le bord de l’ombre est doux. */
float shade(vec3 P, float lod, float bias){
  vec3 s = (uShadowM*vec4(P,1.)).xyz; vec2 e = abs(s.xy);
  if (max(e.x,e.y) > 1.) return 1.;
  vec2 m = textureLod(tShadow, s.xy*.5+.5, lod).xy;
  float d = min(s.z,.985) - m.x - bias, v = max(m.y - m.x*m.x, 1.5e-5);
  float p = d <= 0. ? 1. : smoothstep(.12, 1., v/(v+d*d));
  return mix(p, 1., smoothstep(.82,1.,max(e.x,e.y)));
}
/** Ombre d’un rameau d’olivier hors champ, à peine agitée par l’air. */
float olive(vec3 P){
  if (uGobo.x <= 0.) return 1.;
  vec2 g = vec2(dot(P,uLu),-dot(P,uLv))*uGobo.y + uGobo.zw;
  vec2 w = vec2(sin(uTime*.42+g.y*3.1), cos(uTime*.33+g.x*2.3))*.010;
  float a = textureLod(tGobo, g+w, 3.3).r, b = textureLod(tGobo, g*.71+vec2(.22,.05)+w*1.7, 4.6).r;
  return 1. - uGobo.x*(1.-a*mix(1.,b,.75));
}`;

/* ─────────────  Décor : un sol et un mur reliés par une courbe  ───────────── */
const ROOM_VERT = `out vec2 v; void main(){ v = vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.); gl_Position = vec4(v,.99999,1.); }`;
const ROOM_FRAG = `${LIGHT}
in vec2 v; out vec4 o;
uniform vec3 uBg, uShade, uGlow, uRight, uUp, uFront; uniform vec2 uLens; uniform vec3 uRoom; uniform vec4 uPool;
void main(){
  vec3 d = normalize(uRight*v.x*uLens.x + uUp*v.y*uLens.y + uFront), P, n;
  float F = uRoom.x, Z = uRoom.y, R = uRoom.z;
  float tf = d.y < -1e-4 ? (F-uCam.y)/d.y : 1e9, tw = (Z-uCam.z)/d.z;
  vec3 pf = uCam+d*min(tf,1e6), pw = uCam+d*tw;
  if (tf < 1e6 && pf.z > Z+R) { P = pf; n = vec3(0.,1.,0.); }
  else if (pw.y > F+R) { P = pw; n = vec3(0.,0.,1.); }
  else {
    vec2 c = vec2(F+R,Z+R), a = vec2(uCam.y,uCam.z)-c, b = vec2(d.y,d.z); float A = dot(b,b), B = dot(a,b), C = dot(a,a)-R*R;
    P = uCam + d*(-B+sqrt(max(B*B-A*C,0.)))/A; n = vec3(0., -(vec2(P.y,P.z)-c)/R);
  }
  float far = length(P-uPool.xyz)/uPool.w;
  float sun = shade(P, clamp(.5+far*2.5,.5,4.2), .004);  // plus le mur est loin de l’objet, plus l’ombre est douce
  float near = shade(P, 5.4, 0.);                        // pénombre large, comme un ciel caché par l’objet
  float lit = sun*olive(P);
  float turn = clamp(dot(n,uL)*1.35,0.,1.);
  vec3 c = uBg*mix(uShade, vec3(1.), lit*mix(.82,1.,turn));
  c *= mix(.86,1.,near)*mix(1.025,.95,smoothstep(.4,3.4,far));
  c *= mix(vec3(1.), (vec3(.72)+uGlow*1.15*exp(-far*far*.62))/(vec3(.72)+uGlow*.35), step(.001,uGlow.r));
  o = vec4(toScreen(c)+dither()*(1.4/255.),1.);
}`;

/* ─────────────  Feuille  ───────────── */
const SHEET_VERT = `${SHEET_IN}
uniform mat4 uView;
${PLACE}
out vec2 vUv, vLoc; out vec3 vN, vP; flat out float vId;
void main(){
  vec2 e = vec2(.005,0.);
  vec3 P = put(uv,tile);
  vec3 du = put(uv+e.xy,tile)-put(uv-e.xy,tile), dv = put(uv-e.yx,tile)-put(uv+e.yx,tile);
  vUv = uv; vId = tile.z; vLoc = (uv-tile.xy)*vec2(6.,4.)+.5;
  vN = mat3(uModel)*cross(du,dv);
  vec4 w = uModel*vec4(P,1.); vP = w.xyz; gl_Position = uView*w;
}`;

const SURFACE = `
uniform vec3 uGold;
/** Ce que reflète un métal ou un émail : une grande fenêtre, un plafond clair, un sol sombre. */
vec3 room(vec3 r, float rough){
  float up = r.y*.5+.5, s = dot(r,uL);
  vec3 c = mix(uGround*.55, uSky*1.5, smoothstep(.22-rough*.2,.72+rough*.2,up));
  c += uSun*(smoothstep(.62-rough*.5,.95,s)*1.9 + smoothstep(-.1,.9,s)*.22);
  float band = sin(r.x*4.2 + r.y*3.1 + 1.1);
  return c*mix(.72,1.3,smoothstep(-.55-rough,.55+rough,band));
}
float glint(vec3 n, vec3 v, float rough){
  vec3 h = normalize(uL+v); float a = rough*rough, d = dot(n,h); d = d*d*(a*a-1.)+1.;
  return a*a/(3.1416*d*d)*.25*max(dot(n,uL),0.);
}`;

const SHEET_FRAG = `${LIGHT}${SURFACE}
in vec2 vUv, vLoc; in vec3 vN, vP; flat in float vId; out vec4 o;
uniform sampler2D tA, tB, tAtlas, tNoise;
uniform vec3 uPaperA, uInkA, uTintA, uBackA, uPaperB, uInkB, uTintB, uBackB;
uniform vec2 uDie;        // découpe à la forme : maquette A, maquette B
uniform vec4 uMat;        // rugosité, reflet, transparence du papier, trame textile
uniform float uWipe, uPrint, uPhotos, uGhost, uPeel, uClip;
/** Hauteur de la surface imprimée : la dorure est bombée, l’encre à peine creusée. */
float press(vec2 u, float w, float lod){
  float h = 0.; const vec2 k = vec2(-.15,.9);
  if (w < 1.) h += (1.-w)*dot(textureLod(tA,u,lod).rg, k);
  if (w > 0.) h += w*dot(textureLod(tB,u,lod).rg, k);
  return h;
}
void main(){
  if (vUv.x < uPeel*1.004 || vUv.y > uClip) discard;
  vec2 uv = gl_FrontFacing ? vUv : vec2(1.-vUv.x,vUv.y);
  vec4 a = texture(tA,vUv), b = texture(tB,vUv);
  vec4 grain = texture(tNoise, vUv*vec2(5.2,5.2));
  // d’une maquette à l’autre : l’encre passe comme une vague douce
  float edge = vUv.y*.75 + vUv.x*.25 + (grain.g-.5)*.05;
  float w = smoothstep(edge-.10, edge+.10, uWipe*1.24-.12);
  vec4 art = mix(a,b,w);
  float cover = mix(mix(1.,a.a,uDie.x), mix(1.,b.a,uDie.y), step(.5,uWipe));
  float wet = uPrint > 0. ? smoothstep(uPrint-.012, uPrint+.012, vUv.y) : 1.;
  if (uPrint < 0.) wet = smoothstep(0., .16, -uPrint*1.2 - (1.-vUv.x)*.6 - vUv.y*.4 + (grain.r-.5)*.05);
  float ink = art.r*wet, tint = art.b*wet, foil = art.g*wet;
  vec3 paper = mix(uPaperA,uPaperB,w), back = mix(uBackA,uBackB,w);
  vec3 c = mix(paper, mix(uTintA,uTintB,w), tint); c = mix(c, mix(uInkA,uInkB,w), ink);
  if (uPhotos > 0.) {
    vec2 q = (vec2(mod(vId,6.), floor(vId/6.+.001)) + clamp((vLoc-.5)*1.0+.5,.004,.996))/vec2(6.,4.);
    vec3 ph = texture(tAtlas,q).rgb; ph = pow(ph,vec3(2.2));
    c = mix(c, ph, uPhotos); foil *= 1.-uPhotos;
  }
  if (!gl_FrontFacing) { c = back; foil = 0.; ink = 0.; }
  float solid = cover*(1.-uGhost*(1.-clamp(ink+tint+foil,0.,1.)));
  solid = clamp((solid-.5)/max(fwidth(solid),1e-3)+.5,0.,1.);
  if (solid < .02) discard;

  vec3 n = normalize(gl_FrontFacing ? vN : -vN);
  // grain du papier, trame du tissu et léger creux de l’encre et de la dorure
  vec3 px = dFdx(vP), py = dFdy(vP); float det = max(dot(px,px),1e-6);
  float relief = (grain.b-.5)*.30 + uMat.w*(texture(tNoise,vUv*vec2(34.,34.)).r-.5)*.5;
  vec2 g = vec2(dFdx(relief),dFdy(relief)), ux = dFdx(vUv), uy = dFdy(vUv);
  if (gl_FrontFacing && uPhotos < 1.) {
    vec2 tx = ux*vec2(textureSize(tA,0)), ty = uy*vec2(textureSize(tA,0)); float lod = .5*log2(max(dot(tx,tx),dot(ty,ty)));
    ux *= .6; uy *= .6;
    g += vec2(press(vUv+ux,w,lod)-press(vUv-ux,w,lod), press(vUv+uy,w,lod)-press(vUv-uy,w,lod))*wet*(1.-uPhotos)*.8;
  }
  n = normalize(n - (px*g.x + py*g.y)*.55/sqrt(det)*clamp(1.6/sqrt(det)+.25,.25,1.));
  vec3 v = normalize(uCam-vP); float nl = dot(n,uL);
  float sun = shade(vP + n*2., 1.6, .012)*mix(1.,olive(vP),.85);
  float d = clamp((nl+.22)/1.22,0.,1.); 
  vec3 L = mix(uGround,uSky,n.y*.5+.5) + uSun*d*sun;
  L += uSun*vec3(1.,.93,.82)*uMat.z*clamp(-nl,0.,1.)*.55;             // la lumière traverse le papier
  c *= L*(1.+(grain.r-.5)*.028*uGrain);
  c += uSun*glint(n,v,uMat.x)*uMat.y*sun;
  if (foil > .01) {
    vec3 gn = normalize(n + (grain.rgb-.5)*.10);
    vec3 m = uGold*(room(reflect(-v,gn),.24)*(.45+.4*sun) + L*.32) + uGold*uSun*glint(gn,v,.34)*sun*1.2;
    c = mix(c,m,foil);
  }
  o = vec4(toScreen(c)+dither()*(1.2/255.), solid);
}`;

/* ─────────────  Objets  ───────────── */
const PROP_VERT = `${PROP_IN}
uniform mat4 uView; out vec3 vN, vP, vO; out float vAo; flat out int vK;
void main(){ vec3 p = position*uBox.w+uBox.xyz; vO = p; vAo = ao; vK = int(kind+.5); vec4 w = uModel*vec4(p,1.); vP = w.xyz; vN = mat3(uModel)*normal; gl_Position = uView*w; }`;
const PROP_FRAG = `${LIGHT}${SURFACE}
in vec3 vN, vP, vO; in float vAo; flat in int vK; out vec4 o;
uniform vec4 uSkin[18];   // couleur, rugosité
uniform vec4 uGloss;      // libre, émail, éclairage intérieur, enseigne allumée
uniform float uSee;       // 1 : vitre de magasin, on voit à travers
uniform sampler2D tSign, tDecal, tNoise; uniform vec4 uDecal; uniform vec3 uDecalInk, uDecalTint, uSignInk, uSignBg;
void main(){
  if (vK==3 && uSee > .5) discard;
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 c = uSkin[vK].rgb, v = normalize(uCam-vP); float rough = uSkin[vK].a, foil = 0., glow = 0.;
  bool metal = vK==2 || vK==5 || vK==9, glaze = vK==4 || vK==10 || vK==3 || vK==13;
  if (vK==11 && abs(n.z) > .5) { vec4 s = texture(tSign, vec2((vO.x+2.15)/4.3, (3.53-vO.y)/.5)); c = mix(uSignBg, uSignInk, s.r); glow = s.r*uGloss.w; }
  if (vK==10 && uDecal.x > 0. && abs(normalize(vN).z) > .35) {
    vec2 q = vec2(vO.x/5.1, 1.-(vO.y-.02)/2.35);
    if (q.x < uDecal.x) { vec4 s = texture(tDecal,q); c = mix(c,uDecalTint,s.b); c = mix(c,uDecalInk,s.r); foil = s.g; }
  }
  float nl = dot(n,uL), sun = shade(vP+n*2., 1.5, .014)*mix(1.,olive(vP),.8);
  vec3 L = mix(uGround,uSky,n.y*.5+.5)*mix(.35,1.,vAo) + uSun*clamp((nl+.08)/1.08,0.,1.)*sun*mix(.7,1.,vAo);
  vec3 k = c*L + uSun*glint(n,v,max(rough,.2))*.35*sun;
  vec3 r = reflect(-v,n);
  if (metal) k = c*room(r,rough)*mix(.4,1.,vAo)*(.6+.4*sun);
  if (glaze) { float f = .04+.96*pow(1.-max(dot(n,v),0.),5.); k += room(r,.12)*f*uGloss.y*mix(.3,1.,vAo); }
  if (foil > 0.) k = mix(k, uGold*(room(r,.25)*.35 + L*.75), foil);
  if (vK==12 || vK==15 || (vK==7 && vO.z < -.3)) k = mix(k, c*mix(vec3(.96,.88,.62),vec3(1.2,1.14,.88),vAo)*1.1, uGloss.z);
  k = mix(k, uSignInk*1.05, glow);
  o = vec4(toScreen(k)+dither()*(1.2/255.),1.);
}`;

/* ─────────────  Carte d’ombre : distance au soleil et son carré  ───────────── */
const SHEET_DEPTH_VERT = `${SHEET_IN}${PLACE} uniform mat4 uShadowM; out vec2 vUv; out float d;
void main(){ vec4 s = uShadowM*(uModel*vec4(put(uv,tile),1.)); d = s.z; vUv = uv; gl_Position = vec4(s.xy, s.z, 1.); }`;
const SHEET_DEPTH_FRAG = `in vec2 vUv; in float d; out vec4 o; uniform sampler2D tA, tB; uniform vec2 uDie; uniform float uWipe, uPeel, uClip, uGhost;
void main(){ float a = mix(mix(1.,texture(tA,vUv).a,uDie.x), mix(1.,texture(tB,vUv).a,uDie.y), step(.5,uWipe)); if (a<.5 || vUv.x<uPeel*1.004 || vUv.y>uClip || uGhost>.5) discard; float x = dFdx(d), y = dFdy(d); o = vec4(d, d*d+min(.25*(x*x+y*y),2e-4), 0., 1.); }`;
const PROP_DEPTH_VERT = `${PROP_IN} uniform mat4 uShadowM; out float d; void main(){ vec4 s = uShadowM*(uModel*vec4(position*uBox.w+uBox.xyz,1.)); d = s.z; gl_Position = vec4(s.xy,s.z,1.); }`;
const PROP_DEPTH_FRAG = `in float d; out vec4 o; void main(){ float x = dFdx(d), y = dFdy(d); o = vec4(d, d*d+min(.25*(x*x+y*y),2e-4), 0., 1.); }`;
const BLUR_FRAG = `in vec2 v; out vec4 o; uniform sampler2D tMap; uniform vec2 uDir; uniform float uLevel;
vec2 at(float k){ return textureLod(tMap, v*.5+.5+uDir*k, uLevel).xy; }
void main(){ o = vec4(at(0.)*.2270270270 + (at(1.3846153846)+at(-1.3846153846))*.3162162162 + (at(3.2307692308)+at(-3.2307692308))*.0702702703, 0., 1.); }`;
return { ROOM_VERT, ROOM_FRAG, SHEET_VERT, SHEET_FRAG, PROP_VERT, PROP_FRAG, SHEET_DEPTH_VERT, SHEET_DEPTH_FRAG, PROP_DEPTH_VERT, PROP_DEPTH_FRAG, BLUR_FRAG };
},
'ui/bubble': (use) => {
// L’icône de contact flotte en apesanteur, le logo à l’intérieur.
//   1. La dérive, très lente, est en CSS (trois mouvements de durées différentes).
//   2. Elle suit à peine le pointeur et garde un soupçon de l’élan du défilement (ressorts mous).
//   3. Une courte phrase apparaît à côté d’elle, une ou deux fois par page, si la place est libre.
//   4. Si elle s’arrête sur un texte ou une commande, elle se range dans la marge.
// Rien ne bouge si le système demande moins de mouvement.
const { coarse, loop, still } = use('core/loop');
const { clamp, Spring } = use('core/math');
const { dir, site } = use('core/site');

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

function bubble(root) {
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
return { bubble };
},
'home': async (use) => {
// Le récit de l’accueil. Le défilement choisit la scène, la scène commande la feuille, le soleil et les textes.
// La page est mesurée au chargement et au redimensionnement seulement, jamais pendant le mouvement.
const { coarse, loop, still } = use('core/loop');
const { clamp, damp, light, mix, smooth } = use('core/math');
const { $, $$, dir, fontsFor, memo, openStudio, root, rtl, site } = use('core/site');
const { scenes } = use('paper/scenes');
const { Wall } = use('ui/wall');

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
},
'ui/wall': (use) => {
// Les vingt-quatre épreuves accrochées au mur. En paysage, quatre colonnes ; en portrait, deux rangées.
// Voisines, elles glissent en sens contraire au fil du défilement. On peut aussi pousser les rangées du doigt.
const { clamp, damp } = use('core/math');
const { rtl } = use('core/site');

const RATIO = 1.25; // hauteur sur largeur d’une épreuve
const COUNT = 24;

class Wall {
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
return { Wall };
},
'service': async (use) => {
// Page d’un service : l’objet se fabrique sous les yeux du visiteur, qui peut ensuite le faire tourner.
const { loop, still } = use('core/loop');
const { clamp, mix, smooth } = use('core/math');
const { $, $$, dir, openStudio, root, rtl, site } = use('core/site');
const { sceneIndex, scenes } = use('paper/scenes');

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
},
'services': async (use) => {
// Page des services : une pile de tirages qui suit la lecture, et une recherche qui comprend ce qu’on tape.
const { coarse, still } = use('core/loop');
const { hash } = use('core/math');
const { $, $$, dir } = use('core/site');
const { distance, norm, phon, words } = use('ui/text');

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
},
'ui/text': (use) => {
// Comparer des mots comme on les tape : accents, hamza, pluriels, derja et fautes courantes.
/** Même forme pour « Étiquettes » et « etiquettes », « أظرف » et « اظرف ». */
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ڤ/g, 'ف')
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9\u0621-\u064a]+/g, ' ')
    .trim();
/** Sans article arabe ni pluriel simple. */
const stem = (w) => (/[\u0621-\u064a]/.test(w) ? w.replace(/^(وال|بال|لل|ال)(?=.{3})/, '') : w.length > 3 ? w.replace(/(s|x)$/, '') : w);
const words = (s) => norm(s).split(' ').filter(Boolean).map(stem);
/** Forme sonore approchée : « etikete » rejoint « étiquettes ». */
const phon = (s) =>
  norm(s)
    .replace(/qu/g, 'k')
    .replace(/c(?=[aou])/g, 'k')
    .replace(/ph/g, 'f')
    .replace(/y/g, 'i')
    .replace(/eau|au/g, 'o')
    .replace(/(.)\1+/g, '$1')
    .split(' ')
    .map(stem)
    .join(' ');
function distance(a, b) {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
}
return { norm, words, phon, distance };
},
'gallery': async (use) => {
// Galerie : filtrer sans coupure, regarder de près, passer d’une image à l’autre.
const { coarse, still } = use('core/loop');
const { clamp } = use('core/math');
const { $, $$, address, dir } = use('core/site');

const items = $$('[data-hang] li');
const buttons = $$('[data-show]');
/** Applique un changement avec une transition native quand le navigateur en est capable. Se termine toujours. */
function smoothly(change) {
  if (!document.startViewTransition || still.matches) {
    change();
    return Promise.resolve();
  }
  const move = document.startViewTransition(change);
  move.ready.catch(() => null); // une transition de page déjà en cours l’emporte : le changement a lieu quand même
  return move.finished.catch(() => null);
}

/* ───── Filtre ───── */
const families = new Set(buttons.map((b) => b.dataset.show));
function show(family, push = true) {
  const change = () => {
    items.forEach((li) => (li.hidden = !!family && li.dataset.family !== family));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.show === family)));
  };
  const seen = items.filter((li) => li.getBoundingClientRect().top < innerHeight * 1.5);
  seen.forEach((li) => (li.style.viewTransitionName = `print-${li.id}`)); // chaque image garde son identité pendant le mouvement
  smoothly(change).then(() => items.forEach((li) => (li.style.viewTransitionName = '')));
  if (push) {
    const url = new URL(location.href);
    family ? url.searchParams.set('f', family) : url.searchParams.delete('f');
    url.hash = '';
    address(url);
  }
  $(`[data-show="${family}"]`).scrollIntoView({ block: 'nearest', inline: 'center', behavior: still.matches ? 'instant' : 'smooth' });
}
buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.show)));
const first = new URLSearchParams(location.search).get('f');
if (first && families.has(first)) show(first, false);

/* ───── Vue rapprochée ───── */
const viewer = $('[data-viewer]');
const big = $('[data-big]');
const plate = $('[data-plate]');
const loupe = $('[data-loupe]');
let at = 0;
const visible = () => items.filter((li) => !li.hidden);
const link = (li) => $('a', li);

function fill(li) {
  const a = link(li);
  const im = $('img', a);
  at = items.indexOf(li);
  big.width = im.getAttribute('width');
  big.height = im.getAttribute('height');
  big.src = im.currentSrc || im.src; // déjà en mémoire : l’image nette la remplace dès qu’elle arrive
  big.alt = im.alt;
  const sharp = new Image();
  sharp.src = a.href;
  sharp.decode().then(() => at === items.indexOf(li) && (big.src = a.href), () => null);
  loupe.style.backgroundImage = '';
  $('[data-title]').textContent = im.alt;
  const more = $('[data-family]', viewer);
  more.href = a.dataset.more;
  more.textContent = a.dataset.name;
  $('.btn', viewer).href = a.dataset.ask;
}
function open(li) {
  const im = $('img', li);
  im.style.viewTransitionName = 'print';
  smoothly(() => {
    im.style.viewTransitionName = '';
    fill(li);
    big.style.viewTransitionName = 'print';
    viewer.showModal();
    document.documentElement.classList.add('locked');
  });
  address(`#${li.id}`);
}
function shut() {
  const im = $('img', items[at]);
  smoothly(() => {
    viewer.close();
    big.style.viewTransitionName = '';
    im.style.viewTransitionName = 'print';
  }).then(() => (im.style.viewTransitionName = ''));
}
viewer.addEventListener('close', () => {
  document.documentElement.classList.remove('locked');
  address(location.pathname + location.search);
  link(items[at]).focus({ preventScroll: false });
});
viewer.addEventListener('cancel', (e) => {
  e.preventDefault();
  shut();
});
$('[data-shut-view]').addEventListener('click', shut);
items.forEach((li) =>
  link(li).addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    open(li);
  }),
);
/** `step` : 1 pour la suivante, -1 pour la précédente. */
function turn(step) {
  const list = visible();
  const next = list[(list.indexOf(items[at]) + step + list.length) % list.length];
  fill(next);
  address(`#${next.id}`);
  if (still.matches) return;
  big.style.viewTransitionName = '';
  big.animate([{ opacity: 0, transform: `translateX(${step * 46 * dir}px) rotate(${step * 0.8 * dir}deg)` }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' });
}
$('[data-next]').addEventListener('click', () => turn(1));
$('[data-prev]').addEventListener('click', () => turn(-1));
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') turn((e.key === 'ArrowRight' ? 1 : -1) * dir);
});

/* ───── Le compte-fils : la loupe de l’imprimeur ───── */
const ZOOM = 1.9;
plate.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || coarse.matches) return;
  const r = big.getBoundingClientRect();
  const [x, y] = [e.clientX - r.left, e.clientY - r.top];
  const inside = x > 0 && y > 0 && x < r.width && y < r.height;
  loupe.classList.toggle('on', inside);
  plate.style.cursor = inside ? '' : 'default';
  if (!inside) return;
  if (!loupe.style.backgroundImage) loupe.style.backgroundImage = `url("${link(items[at]).href.replace('-1200.', '-full.')}")`;
  const p = plate.getBoundingClientRect();
  loupe.style.transform = `translate3d(${e.clientX - p.left}px,${e.clientY - p.top}px,0)`;
  loupe.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
  loupe.style.backgroundPosition = `${104 - x * ZOOM}px ${104 - y * ZOOM}px`;
});
plate.addEventListener('pointerleave', () => loupe.classList.remove('on'));

/* ───── Du doigt : on fait glisser ───── */
let swipe = null;
plate.addEventListener('pointerdown', (e) => e.pointerType !== 'mouse' && (swipe = swipe ? null : { id: e.pointerId, x: e.clientX, y: e.clientY }));
plate.addEventListener('pointermove', (e) => {
  if (swipe?.id !== e.pointerId) return;
  const dx = e.clientX - swipe.x;
  if (Math.abs(dx) > Math.abs(e.clientY - swipe.y)) big.style.transform = `translateX(${dx * 0.6}px) rotate(${clamp(dx / 90, -3, 3)}deg)`;
});
const end = (e) => {
  if (swipe?.id !== e.pointerId) return;
  const [dx, dy] = [e.clientX - swipe.x, e.clientY - swipe.y];
  swipe = null;
  big.style.transform = '';
  if (e.type === 'pointerup' && Math.abs(dx) > Math.max(48, Math.abs(dy))) turn(-Math.sign(dx) * dir);
};
plate.addEventListener('pointerup', end);
plate.addEventListener('pointercancel', end);

/* ───── Lien direct vers une image ───── */
const wanted = items.find((li) => li.id === decodeURIComponent(location.hash.slice(1)));
if (wanted) {
  if (wanted.hidden) show('', false);
  wanted.scrollIntoView({ block: 'center' });
  open(wanted);
}
},
'quote': async (use) => {
// La demande de devis : cinq questions, une feuille qui se remplit à chaque réponse, puis s’envole vers l’icône de messages.
const { loop, still } = use('core/loop');
const { clamp, damp, mix, smooth } = use('core/math');
const { $, $$, dir, memo, name: brand, openStudio, root, rtl, site } = use('core/site');
const { inputsOf, problem, read, today } = use('ui/brief');

const { t, colon, families, common, works } = site;
const form = $('[data-form]');
const panes = $$('[data-step]', form);
const marks = [...$('[data-road]').children];
const say = $('[data-say]');
const REVIEW = 4;
const DONE = 5;

/* ───── État, gardé le temps de la visite, d’une langue à l’autre ───── */
const kept = memo.get('devis') ?? {};
let answers = kept.answers ?? { _name: memo.get('name') ?? '' };
let [family, service, ref, step, reached, receipt] = [kept.family ?? '', kept.service ?? null, '', 0, 0, ''];
const save = () => memo.set('devis', { family, service, answers });
const current = () => families.find((f) => f.id === family);
const chosen = () => current()?.services.find((s) => s.id === service);
const details = () => [...(current()?.overrides[service] ?? current()?.fields ?? []), ...common];
const value = (q) => read(q, answers, rtl, t.tbd);
const place = () => $('#q-place').selectedOptions[0]?.textContent ?? '';

/* ───── Petites fabriques ───── */
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...kids);
  return e;
}
function field(q) {
  const error = el('p', { className: 'err', id: `e-${q.id}` });
  const wire = (i, key) => {
    i.name = key;
    i.value = answers[key] ?? '';
    i.setAttribute('aria-describedby', [q.hint && `h-${q.id}`, error.id].filter(Boolean).join(' '));
    i.addEventListener('input', () => {
      answers[key] = i.value;
      i.removeAttribute('aria-invalid');
      error.textContent = '';
      changed();
    });
    return i;
  };
  if (q.type === 'dims')
    return el('fieldset', { className: 'field full' }, el('legend', {}, `${q.label} `, el('span', { className: 'maybe' }, q.unit)),
      el('div', { className: 'dims' }, ...q.parts.map((p) => el('label', {}, p.label, wire(el('input', { inputMode: 'decimal', autocomplete: 'off', maxLength: 12 }), `${q.id}.${p.id}`)))), error);
  if (q.type === 'checks') {
    const on = new Set((answers[q.id] ?? '').split('|').filter(Boolean));
    return el('fieldset', { className: 'field full' }, el('legend', {}, q.label), el('div', { className: 'chips' }, ...q.options.map((o) => {
      const box = el('input', { type: 'checkbox', value: o.v, checked: on.has(o.v) });
      box.addEventListener('change', () => {
        box.checked ? on.add(o.v) : on.delete(o.v);
        answers[q.id] = q.options.map((x) => x.v).filter((v) => on.has(v)).join('|');
        changed();
      });
      return el('label', {}, box, el('span', {}, o.l));
    })));
  }
  const id = `q-${q.id}`;
  const box = el('div', { className: 'field' }, el('label', { htmlFor: id }, q.label));
  if (q.type === 'select') box.append(wire(el('select', { id }, el('option', { value: '' }, t.tbd), ...q.options.map((o) => el('option', { value: o.v }, o.l))), q.id));
  else {
    const i = el('input', { id, type: q.type === 'date' ? 'date' : 'text', placeholder: q.ph ?? '', autocomplete: 'off', maxLength: 160 });
    if (q.type === 'number') i.inputMode = 'numeric';
    if (q.type === 'date') i.min = today();
    box.append(wire(i, q.id));
  }
  if (q.hint) box.append(el('p', { className: 'hint', id: `h-${q.id}` }, q.hint));
  box.append(error);
  return box;
}

/* ───── La feuille suit les réponses ───── */
let stage = null;
let timer = 0;
let lines = 0;
/** Tout ce qui est connu : [libellé, valeur, étape où le modifier]. */
const known = () =>
  [
    [t.project, chosen() ? chosen().name : (current()?.name ?? ''), chosen() ? 1 : 0],
    ...details().map((q) => [q.short ?? q.label, value(q), 2]),
    [t.name, answers._name?.trim(), 3], [t.phone, answers._phone?.trim(), 3], [t.email, answers._email?.trim(), 3],
    [t.place, answers._place ? place() : '', 3], [t.note, answers._note?.trim(), 3],
  ].filter(([, v]) => v);
function write(sweep = false) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const rows = family ? known().filter(([k]) => ![t.email, t.note, t.place].includes(k)) : [];
    lines = rows.length;
    if (!stage) return;
    stage.setRows(rows);
    if (sweep && !still.matches) stage.reprint();
  }, sweep ? 0 : 170);
}
const changed = () => {
  save();
  write();
};

/* ───── Les étapes ───── */
function picks() {
  $$('[data-family]', form).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.family === family)));
  const list = [...(current()?.services ?? []), { id: '', name: t.unsure }];
  $('[data-services]').replaceChildren(...list.map((s) => {
    const b = el('button', { type: 'button' }, el('span', {}, s.name));
    b.setAttribute('aria-pressed', String(s.id === service));
    b.addEventListener('click', () => {
      service = s.id;
      picks();
      save();
      write(true);
      go(2);
    });
    return el('li', {}, b);
  }));
}
$$('[data-family]', form).forEach((b) =>
  b.addEventListener('click', () => {
    if (family !== b.dataset.family) service = null;
    family = b.dataset.family;
    picks();
    save();
    write(true);
    go(1);
  }),
);
function flag(input, message) {
  input.setAttribute('aria-invalid', 'true');
  const id = input.getAttribute('aria-describedby').split(' ').pop();
  document.getElementById(id).textContent = message;
  return input;
}
const phoneOk = (s) => /^\+?\d{8,15}$/.test((s ?? '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s().-]/g, ''));
/** Vérifie l’étape affichée, et place le curseur sur la première erreur. */
function check() {
  const bad = [];
  if (step === 2)
    for (const q of details())
      for (const key of inputsOf(q)) {
        const why = problem(q, key, answers);
        if (why) bad.push(flag(form.elements.namedItem(key), t[why]));
      }
  if (step === 3) {
    const e = form.elements;
    if (!answers._name?.trim()) bad.push(flag(e._name, t.e_required));
    if (!phoneOk(answers._phone)) bad.push(flag(e._phone, answers._phone?.trim() ? t.e_phone : t.e_required));
    if (answers._email?.trim() && !/^\S+@\S+\.\S{2,}$/.test(answers._email.trim())) bad.push(flag(e._email, t.e_email));
    if (file && (file.size > site.max * 1048576 || !/\.(pdf|jpe?g|png|webp)$/i.test(file.name))) bad.push(flag(e.file, t.e_file.replace('{n}', site.max)));
  }
  bad[0]?.focus();
  return !bad.length;
}
function message() {
  const open = details().filter((q) => !value(q)).map((q) => q.short ?? q.label);
  const work = works.find((w) => w.id === ref);
  return [
    t.hello, '',
    ...known().map(([k, v]) => `${k}${colon}${v}`),
    ...(work ? [`${t.like}${colon}${work.name}`] : []),
    ...(receipt ? [t.done_text.split('.')[0].split('،')[0].replace('{r}', receipt)] : []),
    ...(open.length ? ['', `${t.tbd}${colon}${open.join(rtl ? '، ' : ', ')}`] : []),
  ].join('\n').replace(/[\u2066-\u2069]/g, ''); // les marques de sens d’écriture ne servent qu’à l’écran
}
function review() {
  const list = known();
  $('[data-sum]').replaceChildren(...list.map(([k, v, at]) => {
    const edit = el('button', { type: 'button', className: 'link' }, t.edit, el('span', { className: 'sr' }, ` ${k}`));
    edit.addEventListener('click', () => go(at));
    return el('div', {}, el('dt', {}, k), el('dd', {}, [t.name, t.phone, t.email, t.note].includes(k) ? el('bdi', {}, v) : v), edit);
  }));
  const open = details().filter((q) => !value(q)).map((q) => q.short ?? q.label);
  $('[data-open]').textContent = open.length ? `${t.tbd}${colon}${open.join(rtl ? '، ' : ', ')}.` : '';
  $$('[data-wa]').forEach((a) => (a.href = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message())}`));
}
function show(n, focus = true) {
  const way = n >= step ? 1 : -1;
  step = n;
  if (n < DONE) reached = Math.max(reached, n);
  panes.forEach((p, i) => (p.hidden = i !== n));
  root.dataset.at = n;
  marks.forEach((m, i) => (m.className = i <= n ? 'on' : ''));
  if (n === 2) $('[data-details]').replaceChildren(...details().map(field));
  if (n >= REVIEW) review();
  $('[data-where]').textContent = n < DONE ? t.step.replace('{a}', n + 1).replace('{b}', DONE) : '';
  $('[data-next]').hidden = n < 2 || n >= REVIEW;
  $('[data-back]').hidden = n === 0 || n === DONE;
  $('[data-fail]').textContent = '';
  if (!still.matches) panes[n].animate([{ opacity: 0, transform: `translateX(${way * 34 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' });
  measure();
  if (!focus) return;
  $('legend', panes[n]).focus({ preventScroll: true });
  loop.go(0, true);
}
function go(n, push = true) {
  if (n === step || (n > 0 && !family)) return;
  if (n > step && n < DONE && !check()) return;
  show(n);
  if (!push) return;
  try {
    history.pushState({ step: n }, '');
  } catch {
    /* aperçu isolé : le bouton « retour » de la page suffit */
  }
}
addEventListener('popstate', (e) => step !== DONE && go(Math.min(e.state?.step ?? 0, family ? REVIEW : 0), false));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (step > 1 && step < REVIEW) go(step + 1);
});
$('[data-back]').addEventListener('click', () => go(step - 1));

/* ───── Coordonnées et fichier ───── */
let file = null;
['_name', '_phone', '_email', '_note', '_place'].forEach((key) => {
  const i = form.elements[key];
  i.value = answers[key] ?? '';
  i.addEventListener('input', () => {
    answers[key] = i.value;
    i.removeAttribute('aria-invalid');
    const e = document.getElementById(`e-${key.slice(1)}`);
    if (e) e.textContent = '';
    changed();
  });
});
form.elements.file?.addEventListener('change', (e) => {
  file = e.target.files[0] ?? null;
  e.target.removeAttribute('aria-invalid');
  $('#e-file').textContent = '';
  $('[data-file]').textContent = file?.name ?? t.file_hint.replace('{n}', site.max);
});

/* ───── Image de référence, choisie dans la galerie ───── */
const card = $('[data-ref]');
function refer(id) {
  const w = works.find((x) => x.id === id);
  ref = w?.id ?? '';
  card.hidden = !w;
  if (!w) return;
  $('img', card).src = w.src;
  $('strong', card).textContent = w.name;
}
$('button', card).addEventListener('click', () => refer(''));

/* ───── Envoyer ───── */
const post = async (token) => {
  const body = new FormData();
  const all = { lang: root.lang.slice(0, 2), token, family, service: service ?? '', ref, website: form.elements.website.value, answers: JSON.stringify(answers) };
  for (const [k, v] of Object.entries(all)) body.append(k, v);
  if (file) body.append('file', file);
  const r = await fetch(site.api, { method: 'POST', body, headers: { Accept: 'application/json' } });
  return r.json();
};
const send = $('[data-send]');
send?.addEventListener('click', async () => {
  const fail = $('[data-fail]');
  send.disabled = true;
  send.textContent = say.textContent = t.sending;
  fail.textContent = '';
  try {
    let reply = await post(site.token);
    if (reply.token) reply = await post((site.token = reply.token)); // page restée longtemps ouverte
    if (!reply.ok) throw new Error(reply.error);
    receipt = reply.ref;
    finish(t.done, t.done_text.replace('{r}', receipt));
  } catch (e) {
    fail.textContent = (t[e.message] ?? t.e_server).replace('{n}', site.max);
  }
  send.disabled = false;
  send.textContent = t.send;
  say.textContent = '';
});
$$('[data-wa]').forEach((a) => a.addEventListener('click', () => step === REVIEW && setTimeout(() => finish(t.ready, t.ready_text), 60)));
function finish(title, text) {
  $('[data-done]').textContent = title;
  $('[data-done-text]').textContent = text;
  memo.set('devis', null);
  flight.depart();
  show(DONE);
}
$('[data-copy]').addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText(message());
  } catch {
    const box = el('textarea', { value: message(), className: 'sr' });
    form.append(box);
    box.select();
    document.execCommand('copy');
    box.remove();
  }
  e.target.textContent = say.textContent = t.copied;
  setTimeout(() => (e.target.textContent = t.copy), 2600);
});
$('[data-again]').addEventListener('click', () => {
  answers = { _name: answers._name, _phone: answers._phone, _email: answers._email };
  [family, service, receipt, reached] = ['', null, '', 0];
  $('#q-note').value = $('#q-place').value = '';
  file = null;
  if (form.elements.file) form.elements.file.value = '';
  refer('');
  picks();
  save();
  write(true);
  flight.land();
  show(0);
});

/* ───── L’avion en papier : un léger recul, puis une courbe jusqu’à l’icône ───── */
const flight = {
  state: 'docked',
  clock: 0,
  depart() {
    if (still.matches || !stage) return;
    this.state = 'folding';
    this.clock = 0;
    dispatchEvent(new Event('raef:sent'));
  },
  land() {
    this.state = 'docked';
    if (stage) Object.assign(stage.offset, { x: 0, y: stage.H * 0.9, roll: 0.4, yaw: 0, scale: 1 });
  },
  step(dt) {
    const o = stage.offset;
    this.clock += dt;
    stage.fly.target = this.state === 'docked' ? 0 : 1;
    if (this.state === 'docked') {
      for (const k of ['x', 'y', 'roll', 'yaw']) o[k] = damp(o[k], 0, 4, dt);
      o.scale = damp(o.scale, 1, 5, dt);
      return;
    }
    if (this.state === 'gone') return;
    const pose = stage.poseOf(stage.sceneOf('order'));
    const icon = $('[data-bubble]');
    const from = [pose.x * dir * stage.W, pose.y * stage.H];
    const to = [icon.offsetLeft + icon.offsetWidth / 2 - stage.W / 2, stage.H / 2 - icon.offsetTop - icon.offsetHeight / 2];
    const bend = [(from[0] + to[0]) / 2 - dir * stage.W * 0.1, Math.max(from[1], to[1]) + stage.H * 0.22];
    const k = smooth(0.75, 2.15, this.clock);
    const at = (i) => (1 - k) ** 2 * from[i] + 2 * (1 - k) * k * bend[i] + k * k * to[i];
    const slope = (i) => 2 * (1 - k) * (bend[i] - from[i]) + 2 * k * (to[i] - bend[i]);
    const recoil = Math.sin(clamp((this.clock - 0.4) / 0.4) * Math.PI) * -24;
    o.x = at(0) - from[0];
    o.y = at(1) - from[1] + recoil;
    o.scale = mix(mix(1, 0.62, smooth(0, 0.7, this.clock)), 0.09, k);
    const heading = Math.atan2(-slope(0), slope(1)); // la pointe de l’avion regarde vers le haut de la feuille
    o.roll = damp(o.roll, heading, k > 0 ? 12 : 5, dt);
    o.yaw = damp(o.yaw, 0, 4, dt);
    if (k < 1) return;
    this.state = 'gone';
    o.scale = 0.0001;
    dispatchEvent(new Event('raef:landed'));
  },
};

/* ───── Cadre ───── */
let shift = 0;
function measure() {
  if (!stage) return;
  const box = form.getBoundingClientRect();
  const tall = stage.W / stage.safe < 0.95;
  root.classList.toggle('tall', tall);
  if (!tall) return stage.arrange('order', rtl ? box.left : stage.W - box.right);
  // téléphone : la feuille glisse derrière le formulaire, seul le haut dépasse
  const s = Math.min(1.12, (stage.W * 0.84) / (0.82 * stage.base));
  stage.fit('order', { x: 0, yaw: -0.12, roll: 0.02, pitch: 0, s, y: 0.5 - (78 + 0.57 * s * stage.base) / stage.H });
}
loop.onResize(() => {
  if (stage) stage.resize();
  measure();
});
loop.add((f) => {
  if (!stage || stage.lost) return;
  const tall = root.classList.contains('tall');
  if (flight.state !== 'folding' && (f.y > f.vh * (tall ? 0.9 : 1.6) || loop.resting())) return;
  flight.step(f.dt);
  // sur téléphone, la feuille remonte à mesure que les lignes se remplissent
  shift = damp(shift, tall && flight.state === 'docked' ? Math.max(0, lines - 1) * 0.084 * stage.poseOf(stage.sceneOf('order')).s * stage.base : 0, 3, f.dt);
  const y = stage.offset.y;
  stage.offset.y = y + shift;
  stage.render({ g: stage.indexOf('order'), dwell: stage.rest, time: still.matches ? 1.2 : f.t, dt: f.dt, wind: 0, pointer });
  stage.offset.y = y;
}, 10);
const pointer = [0, 0];
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  pointer[0] = (e.clientX / innerWidth) * 2 - 1;
  pointer[1] = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

/* ───── Départ : l’adresse passe avant la visite précédente ───── */
const url = new URLSearchParams(location.search);
if (families.some((f) => f.id === url.get('f'))) {
  if (family !== url.get('f')) service = null;
  family = url.get('f');
}
if (current()?.services.some((s) => s.id === url.get('s'))) service = url.get('s');
refer(url.get('ref') ?? '');
picks();
show(url.get('f') && family ? (url.get('s') && service ? 2 : 1) : 0, false);

stage = await openStudio($('[data-studio]'));
if (stage) {
  stage.setName(brand());
  measure();
  write();
  stage.offset.y = stage.H * 0.7;
  stage.offset.roll = 0.4 * dir;
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('staged')));
}
},
'ui/brief': (use) => {
// Lire une réponse, la vérifier, écrire le message : la demande de devis, sans interface.
// app/lib/quote.php applique les mêmes règles côté serveur.
const ARABIC = '٠١٢٣٤٥٦٧٨٩';
/** Chiffres arabes en chiffres latins, seuls utilisés dans les messages. */
const latin = (s) => s.replace(/[٠-٩]/g, (c) => String(ARABIC.indexOf(c))).replace('٫', ',');
/** « ١٢٫٥ » et « 12,5 » deviennent 12.5. */
const toNumber = (s) => Number(latin(s).replace(/[\s\u202f]/g, '').replace(',', '.'));
const today = () => {
  const n = new Date();
  return [n.getFullYear(), n.getMonth() + 1, n.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
};
/** Noms des champs d’une question : un seul, ou un par dimension. */
const inputsOf = (q) => (q.type === 'dims' ? q.parts.map((p) => `${q.id}.${p.id}`) : [q.id]);

/** Ce qui ne va pas dans une réponse. Un champ vide est toujours accepté : il reste « à définir ». */
function problem(q, input, a) {
  const v = (a[input] ?? '').trim();
  if (!v) return null;
  if (q.type === 'dims' || q.type === 'number') {
    const n = toNumber(v);
    if (!(n > 0) || (q.type === 'number' && n % 1)) return 'e_number';
  }
  return q.type === 'date' && v < today() ? 'e_date' : null;
}
/** Réponse lisible, ou chaîne vide si elle manque. */
function read(q, a, ar, tbd) {
  const sep = ar ? '، ' : ', ';
  if (q.type === 'dims') {
    const parts = q.parts.map((p) => ({ l: p.label, v: latin((a[`${q.id}.${p.id}`] ?? '').trim()) }));
    return parts.some((p) => p.v) ? parts.map((p) => `${p.l} ${p.v ? `${p.v} ${q.unit}` : tbd}`).join(sep) : '';
  }
  const v = (a[q.id] ?? '').trim();
  if (!v) return '';
  if (q.type === 'checks') return v.split('|').map((x) => q.options.find((o) => o.v === x)?.l).filter(Boolean).join(sep);
  if (q.type === 'select') return q.options.find((o) => o.v === v)?.l ?? '';
  if (q.type === 'date') {
    const d = new Date(`${v}T12:00`);
    return Number.isNaN(+d) ? '' : d.toLocaleDateString(ar ? 'ar-TN-u-nu-latn' : 'fr-TN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  return q.type === 'number' ? latin(v) : v;
}
return { latin, today, inputsOf, problem, read };
},
};
const done = {};
const use = (name) => (done[name] ??= files[name](use));
document.currentScript.dataset.run.split(' ').forEach(use);
})();
