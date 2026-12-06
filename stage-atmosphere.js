(()=>{
 const doc=document.documentElement;
 const hero=document.querySelector('.hero');
 const archive=document.querySelector('.archive-banner');
 const replay=document.querySelector('.replay-stage');
 const toggle=document.querySelector('.effects-switch');
 if(!hero||!archive||!replay||!toggle)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const fine=matchMedia('(pointer: fine) and (hover: hover)');
 const key='nyurba-stage-effects';
 let off=false,openingUntil=0,openingTimer=0,tick=0;
 try{off=localStorage.getItem(key)==='off'}catch{}
 const enabled=()=>!off&&!media.matches;
 function meter(){
   tick=0;
   if(!enabled())return;
   const length=doc.scrollHeight-window.innerHeight;
   doc.style.setProperty('--show-progress',length>0?Math.min(1,Math.max(0,window.scrollY/length)):0);
 }
 function schedule(){if(!tick&&enabled())tick=requestAnimationFrame(meter)}
 function sync(){
   const on=enabled();
   doc.classList.toggle('effects-off',!on);
   toggle.hidden=media.matches;
   replay.hidden=!on;
   toggle.setAttribute('aria-pressed',String(on));
   if(!on){hero.classList.remove('is-opening');clearTimeout(openingTimer);openingUntil=0;hero.style.setProperty('--tracking',0)}
   schedule();
 }
 function opening(){
   if(!enabled()||performance.now()<openingUntil)return;
   hero.classList.remove('is-opening');void hero.offsetWidth;
   hero.classList.add('is-opening');openingUntil=performance.now()+3300;
   clearTimeout(openingTimer);openingTimer=setTimeout(()=>{hero.classList.remove('is-opening');openingUntil=0},3300);
 }
 toggle.addEventListener('click',()=>{off=!off;try{localStorage.setItem(key,off?'off':'on')}catch{};sync()});
 replay.addEventListener('click',opening);
 media.addEventListener('change',sync);
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 if(typeof ResizeObserver==='function')new ResizeObserver(schedule).observe(document.querySelector('main'));
 let pointerFrame=0,x=0,y=0;
 hero.addEventListener('pointermove',ev=>{
   if(!enabled()||!fine.matches||ev.pointerType!=='mouse')return;
   x=ev.clientX;y=ev.clientY;
   if(pointerFrame)return;
   pointerFrame=requestAnimationFrame(()=>{
    pointerFrame=0;const r=hero.getBoundingClientRect();
    hero.style.setProperty('--light-x',((x-r.left)/r.width*100).toFixed(1)+'%');
    hero.style.setProperty('--light-y',((y-r.top)/r.height*100).toFixed(1)+'%');
    hero.style.setProperty('--tracking',1);
   });
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{if(pointerFrame)cancelAnimationFrame(pointerFrame);pointerFrame=0;hero.style.setProperty('--tracking',0)},{passive:true});
 if('IntersectionObserver' in window){
   const ambient=new IntersectionObserver(entries=>{
     for(const e of entries)doc.classList.toggle(e.target===hero?'stage-in-view':'archive-in-view',e.isIntersecting);
   });
   ambient.observe(hero);ambient.observe(archive);
   const reveal=new IntersectionObserver(entries=>{
     for(const e of entries)if(e.isIntersecting){e.target.classList.remove('pending');reveal.unobserve(e.target);}
   },{threshold:.13,rootMargin:'0px 0px -2% 0px'});
   const add=(el,i)=>{if(!el||!enabled()||el.dataset.entrance)return;
     el.dataset.entrance='1';el.classList.add('pending');
     if(!el.matches('.act-transition'))el.classList.add('lux-reveal');
     el.style.setProperty('--entrance-delay',Math.min(i%3,2)*75+'ms');reveal.observe(el);
   };
   const watchOnce=(element,fn)=>{
     if(!element)return;
     const test=()=>{if(element.children.length){fn();return true}return false};
     if(test())return;
     const obs=new MutationObserver(()=>{if(test())obs.disconnect()});obs.observe(element,{childList:true});
   };
   add(document.querySelector('.act-transition'),0);
   archive.querySelectorAll('figure,.archive-banner-grid>div').forEach(add);
   watchOnce(document.querySelector('#video-list'),()=>[...document.querySelectorAll('#video-list .card')].forEach(add));
   watchOnce(document.querySelector('#chron'),()=>[...document.querySelectorAll('#chron .chapter-head')].forEach(add));
   // Archive panels stay instantly usable after changing tabs or filters.
 }else{doc.classList.add('stage-in-view','archive-in-view')}
 sync();
 if(!location.hash||location.hash==='#main'){
   const image=hero.querySelector('.facade');
   if(image?.complete&&image.naturalWidth)opening();
   else image?.addEventListener('load',()=>{if(window.scrollY<50)opening()},{once:true});
 }
})();
