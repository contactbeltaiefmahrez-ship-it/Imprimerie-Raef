// Comparer des mots comme on les tape : accents, hamza, pluriels, derja et fautes courantes.
/** Même forme pour « Étiquettes » et « etiquettes », « أظرف » et « اظرف ». */
export const norm = (s) =>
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
export const words = (s) => norm(s).split(' ').filter(Boolean).map(stem);
/** Forme sonore approchée : « etikete » rejoint « étiquettes ». */
export const phon = (s) =>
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
export function distance(a, b) {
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
