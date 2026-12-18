const find = (selector, root = document) => root.querySelector(selector);
const review = find('.review');
const menu = find('#menu');
const header = find('.top');
const check = find('#check');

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
check?.addEventListener('click', () => {
  const active = document.body.classList.toggle('checking');
  check.setAttribute('aria-pressed', active);
  check.textContent = active ? 'Hide unconfirmed claims' : 'Show unconfirmed claims';
  review.open = false;
  find('summary', review).focus();
});

// The waitlist page reads the tags from the query. The demo sign-up reads them after #signup.
const incoming = new URLSearchParams(location.search);
const tags = new URLSearchParams();
for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
  const value = incoming.get(key);
  if (value && /^[\w:.-]{1,80}$/.test(value)) tags.set(key, value);
}
if (tags.size) document.querySelectorAll('[data-signup]').forEach(a => a.search = tags);

const pictures = { 2:'assets/home/first.webp?v=p26', 1:'assets/home/object.webp?v=p26' };
const assembly = find('.assembly');
const images = assembly.querySelectorAll(':scope > img');
const dialog = find('#specs');
const reel = find('.reel');
const cards = [...reel.querySelectorAll('article')];
const pips = [...document.querySelectorAll('.pips button')];
// One browser animation is both the visible progress bar and the carousel clock.
// All slides share one grid cell. No dragging, scroll snap or frame loop.
const interval = 8000;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = find('.freeze');
const hotspot = find('.hotspot');
const heroConsole = find('.console');
const progress = document.createElement('span');
progress.className = 'elapsed';
progress.setAttribute('aria-hidden','true');
// Cards change only when someone uses the dots or arrows (design review, 18 Dec).
let selected, clock, inView = false, paused = true;
toggle.hidden = true;

function syncClock() {
  const reading = reel.contains(document.activeElement) || hotspot.matches(':focus-visible');
  const running = inView && !document.hidden && !paused && !dialog.open && !reading;
  toggle.setAttribute('aria-label', paused ? 'Play carousel' : 'Pause carousel');
  reel.setAttribute('aria-live',running ? 'off' : 'polite');
  heroConsole.classList.toggle('running',running);
  if (!clock) return;
  if (clock.playState === 'finished') {
    if (running) choose(selected);
    return;
  }
  if (running) clock.play();
  else clock.pause();
}
function choose(index) {
  const next = (index + cards.length) % cards.length;
  const previous = selected;
  selected = next + 1;
  assembly.dataset.slide = String(selected);
  pips.forEach((button,i)=>{
    button.setAttribute('aria-current', i === next ? 'true' : 'false');
    cards[i].inert = i !== next;
  });
  hotspot.inert = selected === 3;
  if (!hotspot.inert) {
    hotspot.setAttribute('aria-label','View Dragon '+selected+' details');
    const name = find('.active-name',hotspot);
    name.textContent = 'Dragon '+selected;
    if (previous && previous !== 3 && previous !== selected && !reduce.matches)
      name.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-in'});
  }
  images.forEach((img,i)=>img.setAttribute('aria-hidden',i !== next));
  find('.own-art').classList.toggle('visible',selected === 3);
  if (clock) {
    clock.onfinish = null;
    clock.cancel();
  }
  pips[next].append(progress);
  clock = progress.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
    {duration:interval,fill:'both'});
  clock.onfinish = () => {
    if (heroConsole.classList.contains('running')) choose(selected);
  };
  syncClock();
  if (paused) clock.finish();
}
toggle.addEventListener('click',()=>{paused = !paused;syncClock()});

document.addEventListener('visibilitychange',syncClock);
heroConsole.addEventListener('focusin',syncClock);
heroConsole.addEventListener('focusout',()=>queueMicrotask(syncClock));
new MutationObserver(syncClock).observe(dialog,{attributes:true,attributeFilter:['open']});
new IntersectionObserver(([entry])=>{
  inView = entry.isIntersecting;
  syncClock();
}).observe(find('.deck'));
pips.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i)));
find('.deck').addEventListener('keydown',e=>{
  const i = ({ArrowRight:selected,ArrowLeft:selected-2,Home:0,End:cards.length-1})[e.key];
  if(i===undefined) return;
  e.preventDefault();
  if(e.target.closest('.pips')) pips[(i+cards.length)%cards.length].focus({preventScroll:true});
  else reel.focus({preventScroll:true});
  choose(i);
});
dialog.addEventListener('click', e => { if(e.target.closest('a[href^="#"]')) dialog.close(); });
const initial = ['dragon-1','dragon-2','own'].indexOf(incoming.get('cluster'));
choose(Math.max(0,initial));
requestAnimationFrame(()=>requestAnimationFrame(()=>heroConsole.classList.add('ready')));
function openCluster(id) {
  const slide = find('#d' + id);
  const status = find('.state',slide);
  find('.state',dialog).className = status.className;
  find('.state',dialog).textContent = status.textContent;
  find('.active-name',dialog).textContent = find('h2',slide).textContent;
  find('.detail-art',dialog).src = pictures[id];
  find('.summary',dialog).textContent = find('.blurb .desc',slide).textContent;
  const facts = find('dl',dialog);
  facts.replaceChildren();
  for (const [label,value] of [['Run by',slide.dataset.runBy],['What runs there',slide.dataset.runs]]) {
    const pair = document.createElement('div');
    const term = document.createElement('dt');
    const value_ = document.createElement('dd');
    term.textContent = label;
    value_.textContent = value;
    pair.append(term,value_);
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

// Illustrate the sequence once. All content stays visible without JavaScript.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.18 });
  document.querySelectorAll('.ticks,.showcase-soon').forEach(element => observer.observe(element));
}

// Hero background is a still image (assets/home/terrain.jpg); the video loop was removed.

find('.prev-card').addEventListener('click',()=>choose((selected+1)%3));
find('.next-card').addEventListener('click',()=>choose(selected%3));
(() => {
  const bar=document.querySelector('header.top');
  const anchors=[...bar.querySelectorAll('nav a')];
  const sections=anchors.filter(a=>a.hash && a.pathname===location.pathname)
    .map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(([,el])=>el);
  // Personal agents belong to Developers; the latest posts to Blog.
  const extra={developers:'personal-agents'};
  for(const entry of sections){const more=document.getElementById(extra[entry[1].id]);if(more)entry.push(more);}
  const blogLink=anchors.find(a=>a.pathname==='/blog/'), latest=document.getElementById('latest');
  if(blogLink && latest) sections.push([blogLink,latest]);
  const dark=[...document.querySelectorAll('main > section, .network-footer')].filter(el=>{
    const m=getComputedStyle(el).backgroundColor.match(/\d+(\.\d+)?/g);
    if(el.classList.contains('ownership')) return true;
    if(!m || (m[3]!==undefined && +m[3]<0.5)) return false;
    return (0.299*m[0]+0.587*m[1]+0.114*m[2])<90;
  });
  const marker=document.body.querySelector('main');
  if(!marker) return;
  let queued=false;
  function refresh(){
    queued=false;
    bar.classList.toggle('is-scrolled',window.scrollY>5);
    const line=bar.offsetHeight+65;
    for(const [a,...els] of sections){
      const on=els.some(section=>{const rect=section.getBoundingClientRect();return rect.top<=line && rect.bottom>line});
      if(on)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    // A dark header over dark sections (design review, 18 Dec).
    const mid=bar.offsetHeight/2;
    bar.classList.toggle('on-dark',dark.some(el=>{const r=el.getBoundingClientRect();return r.top<=mid && r.bottom>mid}));
  }
  for(const a of anchors){
    if(!a.hash && a.pathname===location.pathname) a.setAttribute('aria-current','page');
  }
  function update(){if(!queued){queued=true;requestAnimationFrame(refresh);}}
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  refresh();
})();


// Let the four illustrations enter once, without affecting reading or scrolling.
(() => {
  const row = document.querySelector('#settlement .job');
  if (!row || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    row.classList.add('in-view');
    observer.disconnect();
  }, {threshold: .12});
  observer.observe(row);
})();
// The hardware inspection works by keyboard, mouse or touch.
const lens = dialog.querySelector('.lens');
function magnify(enabled) {
  lens.setAttribute('aria-pressed',String(enabled));
  lens.setAttribute('aria-label',enabled?'Show full cluster artwork':'Magnify cluster artwork');
}
function locate(event) {
  const box=lens.getBoundingClientRect();
  const x = Math.max(.22, Math.min(.78,(event.clientX-box.left)/box.width));
  const y = Math.max(.12, Math.min(.88,(event.clientY-box.top)/box.height));
  lens.style.setProperty('--aim',event.detail===0 && event.type==='click'?'50% 50%':x*100+'% '+y*100+'%');
}
lens.addEventListener('pointermove', locate);
lens.addEventListener('click',e=>{ locate(e); magnify(lens.getAttribute('aria-pressed')!=='true') });
dialog.addEventListener('close',()=>magnify(false));
