// La demande de devis : cinq questions, une feuille qui se remplit à chaque réponse, puis s’envole vers l’icône de messages.
import { loop, still } from './core/loop.js';
import { clamp, damp, mix, smooth } from './core/math.js';
import { $, $$, dir, memo, name as brand, openStudio, root, rtl, site } from './core/site.js';
import { inputsOf, problem, read, today } from './ui/brief.js';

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
