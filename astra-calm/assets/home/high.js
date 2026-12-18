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
// A second sweep of the contour lines closes the page.
const foot=one('.network-footer');
if(foot){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.className='horizon';canvas.setAttribute('aria-hidden','true');foot.prepend(canvas);
 let frame=0,stamp=0,t=0,w,h,visible=false;
 function draw(){
   const {sin,cos}=Math;
   ctx.clearRect(0,0,w,h);
   for(let i=0;i<58;i++){
     const depth=i/57;
     const crest=i===27||i===28;
     ctx.lineWidth=crest?1.45:.86;
     ctx.strokeStyle=crest?'rgba(181,120,255,.92)':'rgba(189,148,255,'+(.09+.26*(1-depth))+')';
     ctx.beginPath();
     for(let x=0;x<w+9;x+=8){
       const u=x/w;
       const y=h*(.34+depth*.55+.136*sin(6.5*u+t*.56+depth*4)+.109*cos(11*u-2.7*depth-t*.42)+.038*sin(18*u+t*.2+depth*4));
       ctx.lineTo(x,y);
     }
     ctx.stroke();
   }
 }
 function measure(){
   w=canvas.clientWidth;h=canvas.clientHeight;
   const scale=Math.min(2,devicePixelRatio);canvas.width=w*scale;canvas.height=h*scale;
   ctx.setTransform(scale,0,0,scale,0,0);draw();
 }
 function tick(now){
   if(now-stamp>38){t+=Math.min(now-stamp,72)/1000;stamp=now;draw()}
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(frame);
   if(!document.hidden&&!reduced.matches&&visible)frame=requestAnimationFrame(tick);
 }
 new ResizeObserver(measure).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(foot);
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 measure();
}

})();