document.querySelectorAll('[data-n],[data-index]').forEach(e=>{if(e.dataset.n)e.style.setProperty('--n',e.dataset.n);if(e.dataset.index)e.style.setProperty('--index',e.dataset.index);});
(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const one=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
// Activate illustrations in view. Text remains available even without motion.
const pieces=all('.coverage,.job,.run-proof,.chapter .showcase-soon,.ownership,.summon,.network-footer,.region-copy,.chapter-copy,.posts,.tool-group,.blog-hero,.intro,.panel');
const inView=new IntersectionObserver(entries=>{
 for(const entry of entries){
   entry.target.classList.toggle('on-stage',entry.isIntersecting);
   if(entry.isIntersecting)entry.target.classList.add('played');
 }
},{threshold:.08});
pieces.forEach(el=>inView.observe(el));
// Load the extra exposures only near the section and when motion is enabled.
const field = one('.module-field');
if (field) {
  const base = field.querySelector('img');
  let near = false, started = false;
  function illuminate(){
    if (started || !near || reduced.matches || navigator.connection?.saveData) return;
    started = true;
    const layers = [1,2].map(n=>{
      const img = new Image();
      img.alt = '';
      img.sizes = base.sizes;
      img.srcset = base.srcset.replaceAll('field-0', 'field-'+n);
      img.src = base.src.replace('field-0', 'field-'+n);
      return img;
    });
    Promise.all(layers.map(img=>img.decode())).then(()=>{
      if (!reduced.matches) field.append(...layers);
      else started = false;
    }).catch(()=>{ /* The static render remains visible. */ });
  }
  new IntersectionObserver(([entry])=>{
    near = entry.isIntersecting;
    illuminate();
  },{rootMargin:'500px 0px'}).observe(field);
  reduced.addEventListener('change',illuminate);
}

const summon=one('.summon');
if(summon){
 let scheduled=false,active=false;
 function update(){
   scheduled=false;
   const r=summon.getBoundingClientRect();
   const v=reduced.matches?0:limit((r.top+r.height/2-innerHeight/2)/(r.height+innerHeight),-.5,.5);
   summon.querySelector('img').style.transform='translateY('+v*19+'%)';
   summon.querySelector('svg').style.transform='rotate('+-v*43+'deg)';
 }
 function next(){if(!active||scheduled)return;scheduled=true;requestAnimationFrame(update)}
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;next()}).observe(summon);
 addEventListener('scroll',next,{passive:true});addEventListener('resize',next);reduced.addEventListener('change',update);
}
})();
