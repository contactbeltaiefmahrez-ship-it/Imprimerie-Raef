// Petits conforts de l’administration. Sans JavaScript, tout reste utilisable.
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-sure]');
  if (button && !confirm(button.dataset.sure)) e.preventDefault();
});
document.querySelectorAll('.add').forEach((form) => form.addEventListener('submit', () => (form.querySelector('.main').disabled = true)));

/* ───── Ranger les images ───── */
const works = document.querySelector('[data-works]');
if (works) {
  const list = works.querySelector('.works');
  const number = () => [...list.children].forEach((li, i) => (li.querySelector('.pos input').value = i));
  let dirty = false;
  const touched = () => (dirty = true);
  works.querySelectorAll('.pos').forEach((p) => (p.hidden = true));
  works.querySelectorAll('.move').forEach((m) => (m.hidden = false));
  works.addEventListener('input', touched);
  works.addEventListener('change', (e) => e.target.type === 'checkbox' && e.target.closest('li').classList.toggle('off', !e.target.checked));
  works.addEventListener('submit', () => (dirty = false));
  addEventListener('beforeunload', (e) => dirty && e.preventDefault());

  list.addEventListener('click', (e) => {
    const move = e.target.closest('[data-move]');
    if (!move) return;
    const li = move.closest('li');
    if (move.dataset.move === '1') li.nextElementSibling?.after(li);
    else li.previousElementSibling?.before(li);
    move.focus();
    number();
    touched();
  });
  let held = null;
  list.addEventListener('dragstart', (e) => {
    if (e.target.closest('input,select,button')) return e.preventDefault();
    held = e.target.closest('li');
    held.classList.add('lift');
    e.dataTransfer.effectAllowed = 'move';
  });
  list.addEventListener('dragover', (e) => {
    const over = e.target.closest('li');
    if (!held || !over) return;
    e.preventDefault();
    if (over === held) return;
    const all = [...list.children];
    all.indexOf(held) < all.indexOf(over) ? over.after(held) : over.before(held);
  });
  list.addEventListener('dragend', () => {
    held?.classList.remove('lift');
    held = null;
    number();
    touched();
  });
}
