(()=>{
 const root=document.querySelector('.hero');
 const replay=root?.querySelector('.replay-stage');
 if(!root||!replay)return;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let deadline=0,timer;
 const opening=()=>{
  if(media.matches||performance.now()<deadline)return;
  root.classList.remove('is-opening');void root.offsetWidth;
  root.classList.add('is-opening');deadline=performance.now()+3300;
  clearTimeout(timer);timer=setTimeout(()=>{root.classList.remove('is-opening');deadline=0},3300);
 };
 const sync=()=>{replay.hidden=media.matches;if(media.matches){root.classList.remove('is-opening');deadline=0;clearTimeout(timer)}};
 replay.addEventListener('click',opening);media.addEventListener('change',sync);sync();
 if(!location.hash||location.hash==='#main'){
  const image=root.querySelector('.facade');
  if(image?.complete&&image.naturalWidth)opening();
  else image?.addEventListener('load',()=>{if(window.scrollY<50)opening()},{once:true});
 }
})();
