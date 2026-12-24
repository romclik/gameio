window.CODE = window.CODE || {};
CODE.snake = ({ canvas, settings, score, over }) => {
  const n = { Easy: 17, Medium: 13, Hard: 9 }[settings.difficulty];
  const size = Math.min(canvas.parentElement.clientWidth - 32, innerHeight - 190, 480);
  const dpr = devicePixelRatio || 1, c = size / n, x = canvas.getContext('2d'), STEP = 165;
  canvas.style.width = canvas.style.height = size + 'px';
  canvas.width = canvas.height = size * dpr;
  x.scale(dpr, dpr);

  const m = n >> 1;
  let snake = [[3, m], [2, m], [1, m]], tail = snake[2], dir = [1, 0], turns = [], bits = [];
  let points = 0, moving = false, paused = false, dead = false, acc = 0, last = 0, t = 1, frame, start;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const place = () => {
    const free = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      if (!snake.some(s => same(s, [i, j]))) free.push([i, j]);
    return free[Math.random() * free.length | 0];
  };
  let apple = place();
  const mid = p => [(p[0] + .5) * c, (p[1] + .5) * c];
  const lerp = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dot = (px, py, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };

  function line(pts, width, color, dy = 0) {
    x.strokeStyle = color; x.lineWidth = width; x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    pts.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1] + dy));
    x.stroke();
  }
  function draw(now) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      x.fillStyle = (i + j) % 2 ? '#14382b' : '#174032';
      x.fillRect(i * c, j * c, c + 1, c + 1);
    }
    if (apple) {
      const [ax, ay] = mid(apple), r = c * (.36 + Math.sin(now / 220) * .04);
      dot(ax, ay, r * 1.7, '#f43f5e2e');
      dot(ax, ay, r, '#f43f5e');
      dot(ax - r * .35, ay - r * .35, r * .25, '#fecdd3');
      dot(ax + r * .35, ay - r, r * .35, '#a3e635');
    }
    const head = lerp(snake[1], snake[0]);
    const pts = [head, ...snake.slice(1, -1), lerp(tail, snake[snake.length - 1])].map((p, i) => i ? mid(p) : mid(head));
    if (snake.length > 1) pts.splice(pts.length - 1, 0, mid(snake[snake.length - 1]));
    line(pts, c * .76, '#0006', c * .14);
    line(pts, c * .76, dead ? '#fb7185' : '#84cc16');
    line(pts, c * .3, dead ? '#fda4af' : '#bef264');
    const [hx, hy] = pts[0], [dx, dy] = dir;
    dot(hx, hy, c * .48, dead ? '#fda4af' : '#bef264');
    for (const s of [-1, 1]) {
      const ex = hx + dx * c * .14 - dy * s * c * .22, ey = hy + dy * c * .14 + dx * s * c * .22;
      dot(ex, ey, c * .17, '#fff');
      dot(ex + dx * c * .05, ey + dy * c * .05, c * .09, '#052e16');
    }
    bits = bits.filter(b => b.life > 0);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.life -= .035;
      dot(b.x, b.y, Math.max(0, b.life) * c * .16, '#fda4af');
    }
  }
  function step() {
    dir = turns.shift() || dir;
    const head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    const eats = apple && same(head, apple);
    const body = eats ? snake : snake.slice(0, -1);
    if (head.some(v => v < 0 || v >= n) || body.some(s => same(s, head))) return end('Game over', true);
    tail = snake[snake.length - 1];
    snake = [head, ...body];
    if (eats) {
      const [px, py] = mid(head);
      for (let i = 0; i < 14; i++) bits.push({ x: px, y: py, vx: Math.cos(i * .45) * c * .09, vy: Math.sin(i * .45) * c * .09, life: 1 });
      score(++points);
      navigator.vibrate?.(20);
      apple = place();
      if (!apple) end('You win!');
    }
  }
  function loop(now) {
    const dt = Math.min(now - (last || now), 50);
    last = now;
    if (moving && !paused && !dead) {
      acc += dt;
      if (acc >= STEP) { acc -= STEP; step(); }
      if (!dead) t = acc / STEP;
    }
    draw(now);
    frame = requestAnimationFrame(loop);
  }
  function end(title, crash) {
    dead = true; t = 1;
    if (crash) canvas.animate([{ translate: '-9px' }, { translate: '9px' }, { translate: '-5px' }, { translate: '0' }], 300);
    setTimeout(() => { if (frame) over(title); }, 500);
  }
  function turn(d) {
    if (!moving) { moving = true; acc = 0; t = 0; }
    const prev = turns[turns.length - 1] || dir;
    if (turns.length < 2 && d[0] !== -prev[0] && d[1] !== -prev[1] && !same(d, prev)) turns.push(d);
  }

  const area = canvas.parentElement;
  const down = e => { start = [e.clientX, e.clientY]; };
  const move = e => {
    if (!start || paused) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    start = [e.clientX, e.clientY];
  };
  const up = () => { start = null; };
  const key = e => {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d && !paused) { e.preventDefault(); turn(d); }
  };
  const events = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  events.forEach(([e, f]) => area.addEventListener(e, f));
  addEventListener('keydown', key);
  frame = requestAnimationFrame(loop);

  return {
    pause() { paused = true; start = null; },
    resume() { paused = false; },
    stop() {
      cancelAnimationFrame(frame); frame = 0;
      events.forEach(([e, f]) => area.removeEventListener(e, f));
      removeEventListener('keydown', key);
    }
  };
};
