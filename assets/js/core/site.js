// Ce que PHP transmet à la page, et la mémoire de la visite.
export const root = document.documentElement;
export const rtl = root.dir === 'rtl';
/** Sens de lecture : 1 vers la droite, -1 vers la gauche. */
export const dir = rtl ? -1 : 1;
export const site = JSON.parse(document.getElementById('site').textContent);
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Mémoire de l’onglet. Sans stockage disponible, le site fonctionne quand même. */
export const memo = {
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
export const address = (to) => {
  try {
    history.replaceState(null, '', to);
  } catch {
    /* l’adresse reste celle d’arrivée */
  }
};
/** Nom écrit par le visiteur, sinon celui de la maison. */
export const name = () => memo.get('name') || site.mark;

const FACES = ['400 60px Ruqaa', 'italic 500 60px Ibarra', '400 30px Alyamama', '300 30px Ysabeau'];
/** Attend les polices utiles à ce texte, sans jamais bloquer plus de deux secondes et demie. */
export const fontsFor = (text) => Promise.race([Promise.all(FACES.map((f) => document.fonts.load(f, text))), wait(2500)]).catch(() => null);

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
export async function openStudio(canvas) {
  try {
    if (new URLSearchParams(location.search).has('sans3d')) throw new Error('3D désactivée');
    if (site.pack && !location.protocol.startsWith('http')) await unpack();
    const [{ Studio }] = await Promise.all([import('../paper/studio.js'), fontsFor(name() + site.words.lead)]);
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
