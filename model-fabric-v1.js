(()=>{
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');const model=document.getElementById('model');
 if(!model)return;
 let pending=0;
 function scene(){pending=0;
  if(reduced.matches||root.classList.contains('effects-off')){root.style.setProperty('--scenography','0px');return;}
  const y=scrollY;const h=Math.max(1,root.scrollHeight-innerHeight);
  root.style.setProperty('--draft-scroll',String(Math.min(1,Math.max(0,y/h))));
  root.style.setProperty('--scenography',Math.round(Math.sin(y/1000)*49+Math.min(y/57,65))+'px');
 }
 const request=()=>{if(!pending)pending=requestAnimationFrame(scene)};
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});reduced.addEventListener('change',request);
 document.querySelector('.effects-switch')?.addEventListener('click',request);
 if('IntersectionObserver' in window){root.classList.add('model-rise');new IntersectionObserver(es=>{
   const active=es[0].isIntersecting;root.classList.toggle('model-in-view',active);root.dataset.newAct=active?'model':'default';
 },{threshold:.12}).observe(model);}
 request();
})();
