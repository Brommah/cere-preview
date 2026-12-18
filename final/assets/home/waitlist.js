const node = document.body.dataset.form === 'node';
const form = document.getElementById('signup');
const done = document.getElementById('lpdone');
const error = document.getElementById('lperr');
const query = new URLSearchParams(location.search);
const tags = {
  content_id:query.get('utm_campaign') || '',
  derivative_id:query.get('utm_content') || '',
  source:query.get('utm_source') || '',
  link_code:query.get('utm_term') || ''
};

// Preserve campaign attribution on return visits to the homepage.
const campaign = new URLSearchParams();
for (const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
  const value = query.get(name);
  if (value && /^[\w:.-]{1,80}$/.test(value)) campaign.set(name,value);
}
if (campaign.size) document.querySelectorAll('a[href^="/"]').forEach(a=>a.search=campaign);

const menu = document.getElementById('menu');
const header = menu.closest('header');
function setMenu(open) {
  header.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',open);
  if (open) document.querySelector('#nav a').focus({preventScroll:true});
}
menu.addEventListener('click',()=>setMenu(!header.classList.contains('expanded')));
document.addEventListener('click',e=>{ if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && header.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout',e=>{ if(e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false); });

const film = document.getElementById('flow');
const player = document.getElementById('player');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let enabled = !still.matches && !navigator.connection?.saveData;
let visible = true;
function displayState(playing) {
  player.classList.toggle('paused', !playing);
  player.title = playing ? 'Pause background' : 'Play background';
  player.setAttribute('aria-label',player.title);
}
function syncFilm() {
  if (!enabled || !visible || document.hidden) return film.pause();
  if (!film.getAttribute('src')) film.src = film.dataset.source;
  film.play().catch(()=>displayState(false));
}
film.addEventListener('playing',()=>displayState(true));
film.addEventListener('pause',()=>displayState(false));
film.addEventListener('error',()=>player.hidden=true);
player.addEventListener('click',()=>{enabled=film.paused;syncFilm();});
still.addEventListener('change',()=>{enabled=!still.matches;syncFilm();});
document.addEventListener('visibilitychange',syncFilm);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncFilm();}).observe(film);
}
displayState(false);
player.hidden=false;
syncFilm();

// Choosing "Something else" opens a text field. The node form has one text field instead.
const other = document.getElementById('other');
if (other) form.addEventListener('change',e=>{
  if (e.target.name!=='wants') return;
  other.hidden=e.target.value!=='Something else';
  if (!other.hidden) other.focus();
});
const wants = () => (other && !other.hidden && other.value.trim()) || form.wants.value;

function invalidEmail() {
  form.email.setAttribute('aria-invalid','true');
  error.textContent='Enter a valid email address, like you@company.com.';
  form.email.focus();
}
form.email.addEventListener('input',()=>{
  form.email.removeAttribute('aria-invalid');
  error.textContent='';
});
function complete(message) {
  document.getElementById('lpdonetext').textContent=message;
  form.reset();
  form.hidden=true;
  done.hidden=false;
  done.focus({preventScroll:true});
}
form.addEventListener('submit',async event=>{
  event.preventDefault();

  const button=form.querySelector('button');
  if (button.disabled) return;
  if (!form.email.value || !form.email.checkValidity()) return invalidEmail();
  error.textContent='';
  button.disabled=true;
  form.setAttribute('aria-busy','true');
  try {
    const response=await fetch('/api/waitlist',{
      method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({...tags,email:form.email.value,handle:form.handle.value,wants:wants(),website:form.website.value,interest:node?'node':'waitlist'})
    });
    if (response.status===400) invalidEmail();
    else if (response.status===503) error.textContent='We couldn’t save your details. Please try again in a minute.';
    else if (!response.ok || !(await response.json()).ok) error.textContent='We couldn’t save your details. Please try again in a minute.';
    else complete(node ? 'We’ll email you when provider slots open on Dragon 2.' : 'We’ll email you when you can try Dragon 2.');
  } catch {
    error.textContent='We couldn’t reach the waitlist. Your answers are still here. Please try again.';
  } finally {
    button.disabled=false;
    form.removeAttribute('aria-busy');
  }
});
done.querySelector('.retry').addEventListener('click',()=>{
  done.hidden=true;
  form.hidden=false;
  if(other) other.hidden=true;
  form.email.focus();
});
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
