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
    i.src = `assets/${p}.webp`;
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

const $ = id => document.getElementById(id);
const panel = $('filters'), funnel = $('funnel');

function render() {
  const wanted = boxes.filter(b => b.checked).map(b => b.value);
  const shown = GAMES.filter(g => !wanted.length || wanted.some(n =>
    g.players.includes(n) || g.players.includes('1-4')));
  list.replaceChildren(...shown.map((g, i) => {
    const li = card(g);
    li.style.setProperty('--i', Math.min(i, 8));
    return li;
  }));
  $('empty').hidden = shown.length > 0;
  $('empty').querySelector('p').textContent =
    GAMES.length ? 'No games match these filters.' : 'Games are coming soon.';
}

let timer;
function setFilters(on) {
  clearTimeout(timer);
  funnel.setAttribute('aria-expanded', on);
  if (on) {
    panel.classList.remove('closing');
    panel.hidden = false;
  } else if (!panel.hidden) {
    panel.classList.add('closing');
    timer = setTimeout(() => { panel.hidden = true; }, 200);
  }
}

function route() {
  const settings = location.hash === '#settings';
  $('home').hidden = settings;
  $('settings').hidden = !settings;
  setFilters(false);
  scrollTo(0, 0);
}

funnel.onclick = () => setFilters(funnel.getAttribute('aria-expanded') !== 'true');
panel.querySelector('.close').onclick = () => setFilters(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape') setFilters(false); });
$('gear').onclick = () => { location.hash = 'settings'; };
$('back').onclick = () => { location.hash = ''; };
addEventListener('hashchange', route);
boxes.forEach(b => b.onchange = render);
render();
route();
