// Developers: replays one real, recorded sandbox run (sb-01ma5d3hgj1qsz8v90r6eeg7hf,
// 18 Dec 2026). Times in the log are the run's own; playback is 4x.
(() => {
  const card = document.querySelector('.run-proof');
  const box = card && card.querySelector('.replay');
  if (!box) return;
  const clock = card.querySelector('.clock');
  const ticks = [...card.querySelectorAll('.meter path[data-n]')];
  const lines = [...box.querySelectorAll('.log li')];
  const again = box.querySelector('.again');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const TOTAL = 87.5, SPEED = 4;
  let frame = 0, start = 0, played = false;

  function show(sec) {
    clock.firstChild.nodeValue = sec >= TOTAL ? TOTAL.toFixed(1) : sec.toFixed(1);
    const lit = Math.round((sec / TOTAL) * (ticks.length - 1));
    ticks.forEach((t, i) => t.classList.toggle('lit', i <= lit));
    for (const li of lines) li.classList.toggle('in', +li.dataset.t <= sec);
    const last = lines.filter(li => li.classList.contains('in')).pop();
    lines.forEach(li => li.classList.toggle('now', li === last && sec < TOTAL));
    // On a phone the log shows four lines; keep the newest one in view.
    const log = lines[0].parentElement;
    if (last && log.scrollHeight > log.clientHeight + 2) {
      const gap = last.getBoundingClientRect().bottom - log.getBoundingClientRect().bottom + 8;
      if (Math.abs(gap) > 1) log.scrollTop += gap;
    }
    card.classList.toggle('settled', sec >= TOTAL);
  }

  function play() {
    cancelAnimationFrame(frame);
    played = true;
    again.hidden = true;
    card.classList.add('replaying');
    start = performance.now();
    const step = now => {
      const sec = ((now - start) / 1000) * SPEED;
      show(Math.min(sec, TOTAL));
      if (sec < TOTAL) frame = requestAnimationFrame(step);
      else { again.hidden = false; }
    };
    frame = requestAnimationFrame(step);
  }

  function finished() { card.classList.add('replaying'); show(TOTAL); again.hidden = false; }

  again.addEventListener('click', play);
  if (reduce.matches || !('IntersectionObserver' in window)) { finished(); return; }
  // Before it plays, the card shows the finished run, so nothing looks empty.
  finished(); again.hidden = true;
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting && !played) { obs.disconnect(); play(); }
  }, { threshold: 0.45 }).observe(card);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(frame); else if (played && !card.classList.contains('settled')) play(); });
})();
