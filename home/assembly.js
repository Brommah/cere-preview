// The protocol is a scrollable sequence of its own. No wheel, touch or page
// keys are intercepted, so the browser handles inertia and releases the pin.
(() => {
  const section = document.querySelector('#protocol');
  const scene = section.querySelector('.sequence');
  const drawing = scene.querySelector('.drawing');
  const list = scene.querySelector('.process');
  const buttons = [...list.querySelectorAll('button')];
  const layers = [...scene.querySelectorAll('.tier')];
  const mark = drawing.querySelector('.index-mark');
  const number = mark.querySelector('text');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = t => Math.max(0, Math.min(1, t));
  const mix = (x,y,t) => x + (y-x)*t;
  function smooth(t) { t=clamp(t); return t*t*(3-2*t); }

  // Each row lists the four plate elevations at one stop in SVG units.
  // Leave room around the current layer while its neighbors recede.
  const stops = [[382,198,144,90],[415,280,103,55],[437,382,202,79],[412,355,298,114]];
  const tint = (a,b,t) => 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')';
  let active=0, track=0, interval=0, raf=0, last=-1, jumping, closedAt=null;
  function explain(i) {
    active=i;
    scene.dataset.step=i;
    buttons.forEach((button,j)=>{
      button.setAttribute('aria-expanded',j===i);
      button.nextElementSibling.inert=j!==i;
    });
  }
  function illustrate(progress) {
    const from=Math.min(Math.floor(progress),2);
    const blend=smooth((progress-from-.13)/.74);
    const position=from+blend;
    let pointer=0;
    layers.forEach((layer,i)=>{
      const center=mix(stops[from][i],stops[from+1][i],blend);
      const focus=clamp(1-Math.abs(i-position));
      const scale=.91+.15*focus;
      const offset=center-(375-85*i);
      layer.style.transform='translateY('+offset+'px) scale('+scale+')';
      layer.style.stroke=tint([120,121,112],[38,39,36],focus);
      layer.style.setProperty('--face',tint([232,231,224],[255,100,44],focus));
      layer.style.setProperty('--edge',tint([187,188,182],[255,77,19],focus));
      layer.style.setProperty('--shadow',tint([121,123,119],[204,57,17],focus));
      pointer+=focus*(center-5);
    });
    mark.style.transform='translateY('+pointer+'px)';
    number.textContent='0'+(Math.round(position)+1);
    drawing.style.backgroundPosition='center calc(50% + '+(position-1.5)*12+'px)';
  }
  function paint() {
    raf=0;
    if(!track) return;
    const px=Math.max(0,Math.min(track,-section.getBoundingClientRect().top));
    if(px===last) return;
    last=px;
    if(closedAt!==null && Math.abs(closedAt-px)<3) return;
    closedAt=null;
    const progress=Math.min(3,px/interval);
    const index=Math.round(progress);
    if(active<0) scene.classList.add('guided');
    if(active!==index) explain(index);
    illustrate(progress);
    buttons.forEach((button,i)=>{
      const start=i===0?0:(i-.5)*interval;
      const end=i===3?track:(i+.5)*interval;
      const read=clamp((px-start)/(end-start));
      button.parentElement.style.setProperty('--read',read);
    });
  }
  function schedule() { if(!raf) raf=requestAnimationFrame(paint); }

  function measure() {
    // Keep the title and drawing in place even across descriptions of
    // different lengths. Fall back to the normal accordion at high zoom.
    list.style.minHeight='';
    const lines=buttons.map(button=>button.nextElementSibling.firstElementChild.scrollHeight);
    const rows=buttons.reduce((size,b)=>size+b.getBoundingClientRect().height+1,1);
    list.style.minHeight=Math.ceil(rows+Math.max(...lines))+'px';
    const available=document.documentElement.clientHeight;
    const pin=!reduced.matches && scene.offsetHeight<=available-16;
    section.classList.toggle('pinned',pin);
    scene.classList.toggle('guided',pin);
    interval=Math.round(Math.min(600,Math.max(260,available*.52)));
    track=pin?Math.round(interval*3.42):0;
    section.style.setProperty('--travel',track+'px');
    last=-1;
    closedAt=null;
    if(pin) paint();
    else {
      for(const layer of layers) layer.removeAttribute('style');
      for(const button of buttons) button.parentElement.style.removeProperty('--read');
      drawing.style.removeProperty('background-position');
      scene.classList.remove('jumping');
    }
  }

  function choose(index) {
    explain(index);
    if(!track) return;
    if(index<0){
      closedAt=last;
      scene.classList.remove('guided');
      for(const layer of layers) layer.removeAttribute('style');
      return;
    }
    closedAt=null;
    scene.classList.add('guided','jumping');
    clearTimeout(jumping);
    jumping=setTimeout(()=>scene.classList.remove('jumping'),400);
    // Seek within the native sticky region, keeping the selected step in
    // sync with the next wheel gesture without scrolling through other steps.
    window.scrollBy({top:section.getBoundingClientRect().top+index*interval,behavior:'instant'});
    last=-1;
    paint();
  }
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>choose(i===active?-1:i));
    button.addEventListener('keydown',event=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?3:(i+(event.key==='ArrowDown'?1:3))%4;
      buttons[next].focus({preventScroll:true});
      choose(next);
    });
  });
  document.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  reduced.addEventListener('change',measure);
  explain(0);
  measure();
  document.fonts.ready.then(measure);

  // The paper feed runs once, independently of scroll speed. Its full text
  // is present from the start, even without animation or JavaScript.
  const printer=document.querySelector('.printer');
  if(!reduced.matches && 'IntersectionObserver' in window){
    printer.classList.add('waiting');
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) return;
      observer.disconnect();
      printer.classList.replace('waiting','printing');
    },{rootMargin:'0px 0px 12px 0px'});
    observer.observe(printer.querySelector('.slot'));
    reduced.addEventListener('change',()=>{
      observer.disconnect();
      printer.classList.remove('waiting','printing');
    },{once:true});
  }
})();
