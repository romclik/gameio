const list = document.getElementById('list');
const boxes = [...document.querySelectorAll('#filters input')];

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function card(game) {
  const li = el('li');
  const a = el(game.url ? 'a' : 'div', 'card');
  if (game.url) a.href = game.url;
  const tags = el('span', 'tags');
  (game.players || []).forEach(p => {
    const i = el('img');
    i.src = `assets/${p}.png`;
    i.alt = `${p} players`;
    tags.append(i);
  });
  const pic = el('span', 'pic', game.img ? '' : 'img');
  if (game.img) {
    const i = el('img');
    i.src = game.img;
    i.alt = '';
    pic.append(i);
  }
  a.append(el('span', 'name', game.name), tags, pic);
  li.append(a);
  return li;
}

function render() {
  if (!GAMES.length) {
    list.replaceChildren(...[1, 2, 3].map(() => card({ name: 'Name' })));
    return;
  }
  const wanted = boxes.filter(b => b.checked).map(b => b.value);
  const shown = GAMES.filter(g => !wanted.length || wanted.some(n =>
    g.players.includes(n) || g.players.includes('1-4')));
  list.replaceChildren(...shown.map(card));
  if (!shown.length) list.append(el('li', 'empty', 'No games match these filters.'));
}

const panels = { funnel: 'filters', gear: 'settings' };

function open(id) {
  for (const [btn, panel] of Object.entries(panels)) {
    const on = btn === id;
    document.getElementById(panel).hidden = !on;
    document.getElementById(btn).setAttribute('aria-expanded', on);
  }
}

for (const id of Object.keys(panels)) {
  const b = document.getElementById(id);
  b.onclick = () => open(b.getAttribute('aria-expanded') === 'true' ? null : id);
}
document.querySelectorAll('.close').forEach(b => b.onclick = () => open(null));
document.addEventListener('keydown', e => { if (e.key === 'Escape') open(null); });
boxes.forEach(b => b.onchange = render);
render();
