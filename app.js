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
  const a = el('a', 'card');
  a.href = '#game/' + game.id;
  theme(a, game);
  const tags = el('span', 'tags');
  game.players.forEach(p => {
    const i = el('img');
    i.src = `assets/${p}.webp`;
    i.alt = `${p} players`;
    tags.append(i);
  });
  const pic = el('span', 'pic');
  const i = el('img');
  i.src = game.img;
  i.alt = '';
  pic.append(i);
  a.append(el('span', 'name', game.name), tags, pic);
  li.append(a);
  return li;
}

function theme(e, game) {
  for (const [k, v] of Object.entries(game.colors)) e.style.setProperty('--' + k, v);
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

let current, run, ended;
const chosen = {};

function showGame(g) {
  theme($('game'), g);
  $('cover').src = g.img;
  $('title').textContent = g.name;
  const set = chosen[g.id] = chosen[g.id] || Object.fromEntries((g.options || []).map(o => [o.key, o.default]));
  $('options').replaceChildren(...(g.options || []).map(o => {
    const box = el('div', 'slider');
    const range = el('input');
    Object.assign(range, { type: 'range', min: 0, max: (o.values.length - 1) * 100, value: o.values.indexOf(set[o.key]) * 100 });
    range.setAttribute('aria-label', o.label);
    const value = el('b');
    const stops = el('div', 'stops');
    const show = () => {
      const i = Math.round(range.value / 100);
      box.style.setProperty('--p', range.value / range.max);
      if (value.textContent !== o.values[i]) {
        value.textContent = o.values[i];
        value.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], 220);
      }
      set[o.key] = o.values[i];
      range.setAttribute('aria-valuetext', o.values[i]);
      [...stops.children].forEach((s, k) => s.classList.toggle('on', k === i));
    };
    let frame;
    const glide = to => {
      cancelAnimationFrame(frame);
      const from = +range.value, t0 = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - t0) / 220);
        range.value = from + (to - from) * (1 - (1 - k) ** 3);
        show();
        if (k < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    o.values.forEach((v, i) => {
      const s = el('button', '', v);
      s.onclick = () => glide(i * 100);
      stops.append(s);
    });
    range.oninput = () => { cancelAnimationFrame(frame); show(); };
    range.onchange = () => glide(Math.round(range.value / 100) * 100);
    range.onkeydown = e => {
      const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      glide(Math.max(0, Math.min(+range.max, (Math.round(range.value / 100) + d) * 100)));
    };
    box.append(el('span', '', o.label), value, range, stops);
    show();
    return box;
  }));
}

function quit() {
  if (run) run.stop();
  run = null;
}

function play() {
  quit();
  ended = false;
  $('menu').hidden = true;
  $('score').textContent = 0;
  $('score').hidden = current.type !== 'solo';
  theme($('play'), current);
  run = CODE[current.id]({
    canvas: $('board'),
    settings: chosen[current.id],
    score: n => { $('score').textContent = n; $('score').animate([{ scale: 1.6 }, { scale: 1 }], 250); },
    over: title => { ended = true; menu(title + ' · ' + $('score').textContent, 'Play again'); }
  });
}

function menu(title, label) {
  $('menu').querySelector('h2').textContent = title;
  $('resume').textContent = label;
  $('menu').hidden = false;
}

function pause() {
  if (!run || ended) return;
  run.pause();
  menu('Paused', 'Resume');
}

function route() {
  const [page, id] = location.hash.slice(1).split('/');
  current = GAMES.find(g => g.id === id);
  let screen = ['settings', 'game', 'play'].includes(page) ? page : 'home';
  if (['game', 'play'].includes(screen) && !current) screen = 'home';
  quit();
  ['home', 'settings', 'game', 'play'].forEach(s => { $(s).hidden = s !== screen; });
  setFilters(false);
  $(screen).scrollTop = 0;
  closeHelp();
  if (screen === 'game') showGame(current);
  if (screen === 'play') {
    // opened directly (for example after a reload): show the game's page first
    if (!chosen[id]) return location.replace('#game/' + id);
    play();
  }
}

$('start').onclick = () => { location.hash = 'play/' + current.id; };
let step = 0;
function showStep(i) {
  const steps = current.howto, s = steps[i];
  step = i;
  $('clip').src = s.video;
  $('clip').play().catch(() => {});
  $('step').textContent = `${i + 1}. ${s.title}`;
  $('text').textContent = s.text;
  $('dots').replaceChildren(...steps.map((_, k) => el('i', k === i ? 'on' : '')));
  $('prev').disabled = i === 0;
  $('next').textContent = i === steps.length - 1 ? 'Got it!' : 'Next';
}
function closeHelp() {
  $('help').hidden = true;
  $('clip').pause();
}
$('how').onclick = () => { theme($('help'), current); $('help').hidden = false; showStep(0); };
$('x').onclick = closeHelp;
$('prev').onclick = () => showStep(step - 1);
$('next').onclick = () => step < current.howto.length - 1 ? showStep(step + 1) : closeHelp();
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeHelp(); });
$('pause').onclick = pause;

// Fullscreen has to start from a tap. iPhone Safari lacks it: use Add to Home Screen there.
document.addEventListener('click', () => {
  const root = document.documentElement;
  if (matchMedia('(pointer: coarse)').matches && !document.fullscreenElement && root.requestFullscreen) {
    root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  }
});

// Stop pull-to-refresh, rubber-banding and pinch zoom.
document.addEventListener('touchmove', e => {
  if (e.target.matches('input[type=range]')) return;
  const s = e.target.closest('.screen');
  if (e.touches.length > 1 || !s || s.scrollHeight <= s.clientHeight) e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());
$('resume').onclick = () => {
  if (ended) return play();
  $('menu').hidden = true;
  run.resume();
};
document.querySelector('.quit').onclick = () => history.back();
document.querySelectorAll('.back').forEach(b => b.onclick = () => history.back());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
funnel.onclick = () => setFilters(funnel.getAttribute('aria-expanded') !== 'true');
panel.querySelector('.close').onclick = () => setFilters(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape') setFilters(false); });
$('gear').onclick = () => { location.hash = 'settings'; };
addEventListener('hashchange', route);
boxes.forEach(b => b.onchange = render);
render();
route();
