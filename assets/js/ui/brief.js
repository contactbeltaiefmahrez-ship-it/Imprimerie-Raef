// Lire une réponse, la vérifier, écrire le message : la demande de devis, sans interface.
// app/lib/quote.php applique les mêmes règles côté serveur.
const ARABIC = '٠١٢٣٤٥٦٧٨٩';
/** Chiffres arabes en chiffres latins, seuls utilisés dans les messages. */
export const latin = (s) => s.replace(/[٠-٩]/g, (c) => String(ARABIC.indexOf(c))).replace('٫', ',');
/** « ١٢٫٥ » et « 12,5 » deviennent 12.5. */
const toNumber = (s) => Number(latin(s).replace(/[\s\u202f]/g, '').replace(',', '.'));
export const today = () => {
  const n = new Date();
  return [n.getFullYear(), n.getMonth() + 1, n.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
};
/** Noms des champs d’une question : un seul, ou un par dimension. */
export const inputsOf = (q) => (q.type === 'dims' ? q.parts.map((p) => `${q.id}.${p.id}`) : [q.id]);

/** Ce qui ne va pas dans une réponse. Un champ vide est toujours accepté : il reste « à définir ». */
export function problem(q, input, a) {
  const v = (a[input] ?? '').trim();
  if (!v) return null;
  if (q.type === 'dims' || q.type === 'number') {
    const n = toNumber(v);
    if (!(n > 0) || (q.type === 'number' && n % 1)) return 'e_number';
  }
  return q.type === 'date' && v < today() ? 'e_date' : null;
}
/** Réponse lisible, ou chaîne vide si elle manque. */
export function read(q, a, ar, tbd) {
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
