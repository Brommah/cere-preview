const form = document.getElementById('signup');
const done = document.getElementById('lpdone');
const error = document.getElementById('lperr');
const query = new URLSearchParams(location.search);


// Preserve campaign attribution on return visits to the homepage.
const campaign = new URLSearchParams();
for (const name of ['utm_source','utm_medium','utm_campaign','utm_content']) {
  const value = query.get(name);
  if (value && /^[\w:.-]{1,80}$/.test(value)) campaign.set(name,value);
}
if (campaign.size) document.querySelectorAll('a[href^="../home/"]').forEach(a=>a.search=campaign);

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
form.addEventListener('submit',event=>{
  event.preventDefault();
  if (!form.email.value || !form.email.checkValidity()) return invalidEmail();
  complete('This is a design preview. No details were sent or saved.');
});
