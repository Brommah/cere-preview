const find = (selector, root = document) => root.querySelector(selector);
const review = find('.review');
const menu = find('#menu');
const header = find('.top');


function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  header.classList.toggle('expanded', open);
}
menu.addEventListener('click', () => {
  const opening = !header.classList.contains('expanded');
  setMenu(opening);
  if (opening) find('#nav a').focus({preventScroll:true});
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) {
    setMenu(false);
    if (review) review.open = false;
  }
});
document.addEventListener('click', event => {
  if (review && !review.contains(event.target)) review.open = false;
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (review?.open) {
    review.open = false;
    find('summary', review).focus();
  }
  if (header.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});


// The waitlist page reads the tags from the query. The demo sign-up reads them after #signup.
const incoming = new URLSearchParams(location.search);
const tags = new URLSearchParams();
for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
  const value = incoming.get(key);
  if (value && /^[\w:.-]{1,80}$/.test(value)) tags.set(key, value);
}
if (tags.size) document.querySelectorAll('[data-signup]').forEach(a => a.hash ? a.hash += '?' + tags : a.search = tags);

const pictures = { 2:document.querySelector('.assembly img:last-of-type').src, 1:document.querySelector('.assembly img:first-of-type').src };
const assembly = find('.assembly');
const images = assembly.querySelectorAll('img');
const rail = find('.rail');
const dialog = find('#specs');
let selected = 2;

function selectCluster(id) {
  if (id === selected) return;
  selected = id;
  for (const n of [1,2]) find('#d' + n).hidden = n !== id;
  find('.hotspot .active-name').textContent = 'Dragon ' + id;
  images.forEach((image, index) => image.setAttribute('aria-hidden', index + 1 !== id));
}
const toggleCluster = () => selectCluster(selected === 2 ? 1 : 2);
rail.querySelectorAll('button').forEach(button => button.addEventListener('click', toggleCluster));
rail.addEventListener('keydown', event => {
  if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  const onLink = event.target.closest('a');
  toggleCluster();
  if (onLink) find('.slide:not([hidden]) a').focus({preventScroll:true});
});

function openCluster(id) {
  const slide = find('#d' + id);
  const row = find('[data-open="' + id + '"]').closest('tr');
  const status = find('.state',slide);
  find('.state',dialog).className = status.className;
  find('.state',dialog).textContent = status.textContent;
  find('.active-name',dialog).textContent = find('h2',slide).textContent;
  find('.detail-art',dialog).src = pictures[id];
  find('.summary',dialog).textContent = find('.blurb h3',slide).textContent;
  const facts = find('dl',dialog);
  facts.replaceChildren();
  for (const i of [2,3]) {
    const pair = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = find('thead tr').cells[i].textContent;
    value.textContent = row.cells[i].textContent;
    pair.append(term,value);
    facts.append(pair);
  }
  find('.spec-link',dialog).replaceChildren(find('a',slide).cloneNode(true));
  dialog.showModal();
}
find('.hotspot').addEventListener('click', () => openCluster(selected));
document.querySelectorAll('[data-open]').forEach(button =>
  button.addEventListener('click', () => openCluster(Number(button.dataset.open)))
);
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

// A small depth shift follows the pointer without moving the background.
const motion = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
const stage = find('.stage');
stage.addEventListener('pointermove', event => {
  if (!motion.matches || event.target.closest('button')) return;
  const rect = stage.getBoundingClientRect();
  assembly.style.setProperty('--x', ((event.clientX - rect.x) / rect.width - .5) * 17 + 'px');
  assembly.style.setProperty('--y', ((event.clientY - rect.y) / rect.height - .5) * 14 + 'px');
});
stage.addEventListener('pointerleave', () => {
  assembly.style.removeProperty('--x');
  assembly.style.removeProperty('--y');
});

// Illustrate the sequence once. All content stays visible without JavaScript.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });
  document.querySelectorAll('.steps, .ticks').forEach(element => observer.observe(element));
}

// Silent, locally rendered loop. Keep the still when reduced motion or data saving is enabled.
const film = find('#flow');
const player = find('#player');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let enabled = !still.matches && !navigator.connection?.saveData;
let inView = true;
film.muted = true;
function displayState(playing) {
  player.classList.toggle('paused', !playing);
  player.title = playing ? 'Pause background' : 'Play background';
  player.setAttribute('aria-label',player.title);
}
function syncFilm() {
  if (enabled && inView && !document.hidden && !dialog.open) {
    if (!film.getAttribute('src')) film.src = film.dataset.source;
    film.play().catch(() => displayState(false));
  } else film.pause();
}
film.addEventListener('playing', () => displayState(true));
film.addEventListener('pause', () => displayState(false));
film.addEventListener('error', () => player.hidden = true);
player.addEventListener('click', () => {
  enabled = film.paused;
  syncFilm();
});
still.addEventListener('change', () => {
  enabled = !still.matches;
  syncFilm();
});
document.addEventListener('visibilitychange',syncFilm);
new MutationObserver(syncFilm).observe(dialog,{attributes:true,attributeFilter:['open']});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncFilm();
  }).observe(film);
}
displayState(false);
player.hidden = false;
syncFilm();
