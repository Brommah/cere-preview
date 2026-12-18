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
const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
let selected;
function paint(index) {
  if(selected === index+1) return;
  assembly.dataset.slide=String(index+1);
  selected = index+1;
  pips.forEach((button,i)=>{
    button.setAttribute('aria-current', i===index ? 'true':'false');
    cards[i].inert = i!==index;
  });
  find('.hotspot').hidden = selected===3;
  find('.hotspot').setAttribute('aria-label','View Dragon '+selected+' details');
  find('.hotspot .active-name').textContent = 'Dragon '+selected;
  images.forEach((img,i)=>img.setAttribute('aria-hidden',i!==index));
  find('.own-art').classList.toggle('visible',selected===3);
}
function choose(index) {
  const i = Math.max(0, Math.min(2,index));
  reel.scrollTo({left:i*step(),behavior:Math.abs(selected-1-i)>1||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
pips.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i)));
reel.addEventListener('scroll',()=>paint(Math.max(0,Math.min(2,Math.round(reel.scrollLeft / step())))),{passive:true});
find('.deck').addEventListener('keydown',e=>{
  const i = ({ArrowRight:selected,ArrowLeft:selected-2,Home:0,End:2})[e.key];
  if(i===undefined) return;
  e.preventDefault();
  if(e.target.closest('.pips')) pips[Math.max(0,Math.min(2,i))].focus({preventScroll:true});
  else reel.focus({preventScroll:true});
  choose(i);
});
dialog.addEventListener('click', e => { if(e.target.closest('a[href^="#"]')) dialog.close(); });
const initial=['dragon-1','dragon-2','own'].indexOf(incoming.get('cluster'));
if(initial>0)reel.scrollTo({left:step()*initial,behavior:'instant'});
paint(Math.max(0,initial));
function openCluster(id) {
  const slide = find('#d' + id);
  const status = find('.state',slide);
  find('.state',dialog).className = status.className;
  find('.state',dialog).textContent = status.textContent;
  find('.active-name',dialog).textContent = find('h2',slide).textContent;
  find('.detail-art',dialog).src = pictures[id];
  find('.summary',dialog).textContent = find('.blurb h3',slide).textContent;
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

// Compute positions once per frame without reading layout during the animation.
{
  const field=find('.field'), satellites=[...field.querySelectorAll('img')];
  const still=matchMedia('(prefers-reduced-motion: reduce)'), pause=find('.freeze');
  let phase=.32, last=0, visible=true, stopped=still.matches, frame=0, active, width, height;
  function place(){
    active.forEach((img,i)=>{
      const angle=phase+2*Math.PI*i/active.length;
      const x=Math.cos(angle), y=Math.sin(angle);
      img.style.transform='translate3d('+x*width*.46+'px,'+y*height*.4+'px,0) scale('+(0.86+y*.18)+')';
      img.style.opacity=.84+y*.16;
      img.style.zIndex=y>.15?3:1;
    });
  }
  function resize(){
    width=field.clientWidth;height=field.clientHeight;active=satellites.filter(img=>img.offsetWidth>0);
    place();
  }
  function draw(now){
    if(last)phase+=Math.min(now-last,90)*Math.PI/40000;
    last=now;place();frame=requestAnimationFrame(draw);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    pause.setAttribute('aria-label',stopped?'Play orbit':'Pause orbit');
    assembly.classList.toggle('paused', stopped);
    if(!stopped && visible && !document.hidden && !dialog.open) frame=requestAnimationFrame(draw);
  }
  pause.addEventListener('click',()=>{stopped=!stopped;sync()});
  still.addEventListener('change',()=>{stopped=still.matches;sync()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(assembly);
  new ResizeObserver(resize).observe(field);
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  resize();sync();
}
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
  const marker=document.body.querySelector('main');
  if(!marker) return;
  let queued=false;
  function refresh(){
    queued=false;
    bar.classList.toggle('is-scrolled',window.scrollY>5);
    const line=bar.offsetHeight+65;
    for(const [a,section] of sections){
      const rect=section.getBoundingClientRect();
      if(rect.top<=line && rect.bottom>line)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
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
