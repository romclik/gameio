window.CODE = window.CODE || {};
CODE.snake = ({ canvas, settings, score, over }) => {
  const n = { Easy: 17, Medium: 13, Hard: 9 }[settings.difficulty];
  const size = Math.min(canvas.parentElement.clientWidth - 48, innerHeight - 200, 480);
  const dpr = devicePixelRatio || 1, c = size / n, x = canvas.getContext('2d');
  canvas.style.width = canvas.style.height = size + 'px';
  canvas.width = canvas.height = size * dpr;
  x.scale(dpr, dpr);

  const m = n >> 1;
  let snake = [[3, m], [2, m], [1, m]], dir = [1, 0], turns = [], points = 0, moving = false, timer, start;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const place = () => {
    const free = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      if (!snake.some(s => same(s, [i, j]))) free.push([i, j]);
    return free[Math.random() * free.length | 0];
  };
  let apple = place();

  function cell(p, color, r) {
    x.fillStyle = color;
    x.beginPath();
    x.roundRect(p[0] * c + 1, p[1] * c + 1, c - 2, c - 2, r);
    x.fill();
  }
  function draw() {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      x.fillStyle = (i + j) % 2 ? '#1f2a24' : '#233029';
      x.fillRect(i * c, j * c, c, c);
    }
    if (apple) cell(apple, '#ff5757', c / 2);
    snake.forEach((s, i) => cell(s, i ? '#22c55e' : '#86efac', c / 4));
  }
  function step() {
    if (!moving) return;
    dir = turns.shift() || dir;
    const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    const eats = apple && same(head, apple);
    const body = eats ? snake : snake.slice(0, -1);
    if (head.some(v => v < 0 || v >= n) || body.some(s => same(s, head))) return end('Game over');
    snake = [head, ...body];
    if (eats) {
      score(++points);
      apple = place();
      if (!apple) { draw(); return end('You win!'); }
    }
    draw();
  }
  function turn(d) {
    moving = true;
    const last = turns[turns.length - 1] || dir;
    if (turns.length < 2 && d[0] !== -last[0] && d[1] !== -last[1] && !same(d, last)) turns.push(d);
  }

  const area = canvas.parentElement;
  const down = e => { start = [e.clientX, e.clientY]; };
  const move = e => {
    if (!start || !timer) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    start = [e.clientX, e.clientY];
  };
  const up = () => { start = null; };
  const key = e => {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d && timer) { e.preventDefault(); turn(d); }
  };
  const events = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  events.forEach(([t, f]) => area.addEventListener(t, f));
  addEventListener('keydown', key);

  const pause = () => { clearInterval(timer); timer = 0; start = null; };
  const resume = () => { pause(); timer = setInterval(step, 160); };
  function end(title) { pause(); over(title); }

  draw();
  resume();
  return {
    pause, resume,
    stop() {
      pause();
      events.forEach(([t, f]) => area.removeEventListener(t, f));
      removeEventListener('keydown', key);
    }
  };
};
