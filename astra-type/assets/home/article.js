// Menu, and the tags that tell the waitlist which post brought the reader.
const menu = document.getElementById('menu'), header = menu.closest('header');
const setMenu = open => { header.classList.toggle('expanded', open); menu.setAttribute('aria-expanded', open); if(open) header.querySelector('nav a').focus({preventScroll:true}); };
menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
document.addEventListener('click', e => { if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('expanded')) { setMenu(false); menu.focus(); } });

const query = new URLSearchParams(location.search), tags = new URLSearchParams();
for (const name of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
  const value = query.get(name);
  if (value && /^[\w:.-]{1,80}$/.test(value)) tags.set(name, value);
}
// A reader who came from a post keeps that post's tags. Without any, the article gets the credit.
const id = document.body.dataset.content || 'blog';
const own = new URLSearchParams({utm_source:'blog', utm_medium:'article', utm_campaign:id, utm_content:id === 'blog' ? 'blog-index' : id + '-blog'});
document.querySelectorAll('a[href^="../"]').forEach(a => {
  if (tags.size) a.search = tags; else if (document.body.dataset.content && a.matches('.btn')) a.search = own;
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

(() => {
  const article=document.querySelector('article.post');
  if(!article) return;
  const faq=article.querySelector('dl.faq');
  if(faq){
    const group=document.createElement('div');
    group.className='faq reading-faq';
    for(const term of faq.querySelectorAll('dt')){
      const row=document.createElement('details'), summary=document.createElement('summary'),answer=document.createElement('div');
      summary.append(...term.childNodes);
      answer.append(...term.nextElementSibling.childNodes);
      row.append(summary,answer);
      group.append(row);
    }
    faq.replaceWith(group);
  }
  const line=document.createElement('div');
  line.className='reading-progress';
  line.setAttribute('aria-hidden','true');
  document.querySelector('.top').append(line);
  let frame=0;
  function paint(){
    frame=0;
    const rect=article.getBoundingClientRect();
    const progress=Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-innerHeight)));
    line.style.transform='scaleX('+progress+')';
  }
  function tick(){ if(!frame) frame=requestAnimationFrame(paint); }
  addEventListener('scroll',tick,{passive:true});
  addEventListener('resize',tick);
  new ResizeObserver(tick).observe(article);
  paint();
})();
(() => {
  const chapters=[...document.querySelectorAll('.toc a[href^="#"]')].map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(([,h])=>h);
  if(!chapters.length)return;
  let queued=false;
  function paint(){
    queued=false;
    const active=chapters.filter(([,h])=>h.getBoundingClientRect().top<=innerHeight*.38).at(-1)?.[0];
    for(const [a] of chapters){
      if(a===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',()=>{ if(!queued){queued=true;requestAnimationFrame(paint)} },{passive:true});
  paint();
})();
