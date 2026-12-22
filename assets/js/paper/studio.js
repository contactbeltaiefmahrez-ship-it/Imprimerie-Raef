// Le studio : une feuille, un décor, un soleil. Tout ce qui est en 3D sur le site passe par ici.
import { clamp, damp, easeOut, hash, light, mix, mix3, smooth, Spring } from '../core/math.js';
import { geometry, mul, perspective, place, Program, sunView, target, texture, upload } from '../core/gl.js';
import { ART, Plate, quality } from './art.js';
import { AWNING, FORMS, MUG, nip, ROLLER, STAND, VAN } from './forms.js';
import { SAMPLES, trace } from './profile.js';
import { inks, scenes } from './scenes.js';
import * as S from './shaders.js';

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

export class Studio {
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
