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
const sculpture=one('.sculpture');
if(sculpture){
 // A three-dimensional series of twisted rounded sections follows the open C.
 const ctx=sculpture.getContext('2d'), target=one('.ownership');
 const sin=Math.sin,cos=Math.cos,PI=Math.PI;
 let frame=0,t=0,last=0,visible=false,dx=0,dy=0,mx=0,my=0,position=.5;
 const points=Array.from({length:48},(_,i)=>{
   const a=2*PI*i/48,round=n=>Math.sign(n)*Math.pow(Math.abs(n),.54);
   return [round(cos(a)),round(sin(a))];
 });
 function draw(){
   if(!sculpture.width)return;
   const scale=sculpture.width/600;
   ctx.setTransform(scale,0,0,scale,scale*305,scale*302);
   ctx.clearRect(-306,-303,605,606);
   const roll=-.28+.17*sin(t*.4)+dy-.37*(position-.5),pan=-.38+.19*cos(t*.5)+dx;
   const pitch=.09*sin(t*.4)+.44*(position-.5),sp=sin(pitch),cp=cos(pitch);
   const cr=cos(roll),sr=sin(roll),cy=cos(pan),sy=sin(pan);
   let sheets=[];
   for(let i=0;i<148;i++){
     const a=.65+i*(2*PI-1.30)/147,ca=cos(a),sa=sin(a);
     const z0=28*sin(2*a+t*.44),r=177+7*sin(3*a-t*.25);
     const angle=a*1.35+t*.26+position*.95,cs=cos(angle),sn=sin(angle);
     const size=54+8*sin(a*3+1+t*.52);
     const path=new Path2D();
     for(const [u,v] of points){
       const radius=r+size*(u*cs-v*sn),z=z0+size*(u*sn+v*cs);
       const x=radius*ca,y=radius*sa;
       const xx=cy*x+sy*z,zz=cy*z-sy*x,yy=y*cr-zz*sr;
       const zoom=1050/(1050-(zz*cr+y*sr));
       path.lineTo((xx*cp-yy*sp)*zoom,(yy*cp+xx*sp)*zoom);
     }
     path.closePath();
     const depth=(z0*cy-sy*r*ca)*cr+sr*r*sa;
     sheets.push({depth,path,i,a});
   }
   sheets.sort((a,b)=>a.depth-b.depth);
   for(const {path,depth,i,a} of sheets){
     const glow=.5+.5*sin(a*4+t*.84);
     const shine=Math.pow(.5+.5*sin(2*a-t*1.5),12);
     const light=limit(.53+depth/510+.13*glow+.2*shine,.28,1);
     const cap=i===0||i===147;
     ctx.lineWidth=cap?2.2:1.04+shine*.45;
     ctx.fillStyle=cap?'rgba(147,93,255,.62)':'rgba(62,9,175,.22)';
     ctx.fill(path);
     ctx.strokeStyle='rgba('+Math.round(165+86*light)+','+Math.round(112+140*light)+',255,'+(cap?.98:light)+')';
     ctx.stroke(path);
   }
 }
 function resize(){
   const w=Math.min(1450,Math.round(sculpture.clientWidth*Math.min(devicePixelRatio,2)));
   if(sculpture.width!==w||sculpture.height!==w)sculpture.width=sculpture.height=w;
   draw();
 }
 function tick(now){
   if(now-last>32){
     t+=Math.min(now-last,66)/1000;last=now;
     const bounds=sculpture.getBoundingClientRect();
     position=limit((innerHeight-bounds.top)/(innerHeight+bounds.height),0,1);
     dx+=(mx-dx)*.11;dy+=(my-dy)*.11;
     draw();
   }
   frame=requestAnimationFrame(tick);
 }
 function sync(){
   cancelAnimationFrame(frame);
   if(!document.hidden&&!reduced.matches&&visible)frame=requestAnimationFrame(tick);
   else draw();
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(sculpture);
 target.addEventListener('pointermove',e=>{mx=.55*(e.clientX/innerWidth-.6);my=.48*(e.clientY/innerHeight-.5)});
 target.addEventListener('pointerleave',()=>{mx=my=0});
 new ResizeObserver(resize).observe(sculpture);
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 resize();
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