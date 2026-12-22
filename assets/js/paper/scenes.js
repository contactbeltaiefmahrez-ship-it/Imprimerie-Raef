// ─── La scénographie ───
// Une journée de lumière, du petit matin à la nuit. Une scène = un fond, un soleil, un papier et une pose.
// Pour changer une ambiance, tout se passe ici.

/** Les couleurs viennent du logo : citron #D9FC03, fuchsia #FD027D, noir. Fonds en teintes claires, objets et textes en teintes foncées. */
export const inks = {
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

export const scenes = [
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
export const sceneIndex = (id) => scenes.findIndex((s) => s.id === id);
