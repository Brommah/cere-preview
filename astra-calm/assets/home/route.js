// Agent to agent: a workflow races three paths, the best one wins, the work
// moves onto it, and each finished run settles as a small payment in CERE.
(() => {
  const fig = document.querySelector('.route-race');
  if (!fig) return;
  const lanes = [...fig.querySelectorAll('.lane')];
  const runs = [...fig.querySelectorAll('.run')];
  const chips = [...fig.querySelectorAll('.chip')];
  const ledger = fig.querySelector('.ledger');
  const count = fig.querySelector('.count');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const LIMIT = 0.05;
  let settled = 1240, id = 4182, seed = 11, visible = false, timer = 0, frame = 0;

  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const fmt = n => n.toLocaleString('en-US');

  // Three candidate paths with different speed and price; one is clearly best.
  function draw() {
    const best = Math.floor(rand() * 3);
    return [0, 1, 2].map(i => {
      const win = i === best;
      const secs = win ? 1.1 + rand() * 0.5 : 1.8 + rand() * 1.4;
      const cost = win ? 0.012 + rand() * 0.008 : 0.022 + rand() * 0.02;
      return { secs, cost, win };
    });
  }

  function reset() {
    fig.classList.remove('decided');
    lanes.forEach(l => l.classList.remove('win', 'lose'));
    runs.forEach(r => { r.classList.remove('win', 'lose', 'held'); r.setAttribute('stroke-dashoffset', '14'); });
    chips.forEach(c => { c.classList.remove('win', 'lose', 'done'); c.querySelector('span').textContent = ' '; });
  }

  function chip(i, p) {
    const c = chips[i];
    c.classList.add('done');
    c.querySelector('span').textContent = `${p.secs.toFixed(2)} s · ${p.cost.toFixed(3)} CERE`;
  }

  function addRow(p, lane) {
    const li = document.createElement('li');
    const fill = document.createElement('i');
    fill.style.setProperty('--fill', (p.cost / LIMIT).toFixed(3));
    li.append(
      Object.assign(document.createElement('span'), { textContent: `Run ${fmt(++id)}` }),
      Object.assign(document.createElement('span'), { textContent: `Path ${lane + 1}` }),
      Object.assign(document.createElement('b'), { textContent: `${p.cost.toFixed(3)} CERE` }),
      fill,
      Object.assign(document.createElement('em'), { textContent: 'Settled' })
    );
    ledger.prepend(li);
    requestAnimationFrame(() => li.classList.add('in'));
    while (ledger.children.length > 3) ledger.lastElementChild.remove();
    count.textContent = fmt(++settled);
  }

  // Move a light from the start of a path to its end (pathLength 100).
  function travel(path, ms, done, len = 14) {
    const start = performance.now();
    const step = now => {
      const k = Math.min(1, (now - start) / ms);
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      path.setAttribute('stroke-dashoffset', String(len - e * (len + 100)));
      if (k < 1) frame = requestAnimationFrame(step); else done && done();
    };
    frame = requestAnimationFrame(step);
  }

  function later(fn, ms) { timer = setTimeout(fn, ms); }
  const ends = [...fig.querySelectorAll('.ring')];
  function pulse(which = 1) { const r = ends[which]; r.classList.remove('go'); void r.getBBox(); r.classList.add('go'); }

  function cycle() {
    if (!visible || document.hidden) return;
    reset();
    const plan = draw();
    const lane = plan.findIndex(p => p.win);
    let arrived = 0;
    pulse(0);
    // Race: every path gets a trial run; its time sets how long the light takes.
    plan.forEach((p, i) => {
      const r = runs[i];
      r.classList.add('racing');
      const startOne = () => travel(r, p.secs * 900, () => {
        chip(i, p);
        if (++arrived === 3) later(decide, 450);
      });
      setTimeout(startOne, i * 90);
    });
    function decide() {
      fig.classList.add('decided');
      plan.forEach((p, i) => {
        lanes[i].classList.add(p.win ? 'win' : 'lose');
        runs[i].classList.add(p.win ? 'win' : 'lose');
        chips[i].classList.add(p.win ? 'win' : 'lose');
      });
      // The work now moves to the winning path and settles.
      const r = runs[lane];
      r.setAttribute('stroke-dashoffset', '30');
      later(() => travel(r, 1100, () => { pulse(); addRow(plan[lane], lane); later(cycle, 2000); }, 30), 250);
    }
  }

  function staticState() {
    reset();
    const plan = draw();
    plan.forEach((p, i) => chip(i, p));
    fig.classList.add('decided');
    plan.forEach((p, i) => {
      lanes[i].classList.add(p.win ? 'win' : 'lose');
      chips[i].classList.add(p.win ? 'win' : 'lose');
      runs[i].setAttribute('stroke-dashoffset', '14');
      runs[i].classList.add(p.win ? 'win' : 'lose');
    });
    for (let n = 0; n < 3; n++) { const q = draw().find(p => p.win); addRow(q, plan.findIndex(p => p.win)); }
    ledger.querySelectorAll('li').forEach(li => li.classList.add('in'));
  }

  function stop() { clearTimeout(timer); cancelAnimationFrame(frame); }
  function sync() {
    stop();
    if (reduce.matches) { staticState(); return; }
    if (visible && !document.hidden) cycle();
  }

  // Seed the ledger so the card is never empty.
  for (let n = 0; n < 2; n++) { const plan = draw(); addRow(plan.find(p => p.win), plan.findIndex(p => p.win)); }
  ledger.querySelectorAll('li').forEach(li => li.classList.add('in'));

  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible !== was) sync(); }, { threshold: 0.25 }).observe(fig);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
  if (reduce.matches) staticState();
})();
