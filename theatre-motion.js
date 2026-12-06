'use strict';
for(const button of document.querySelectorAll('.motion-switch')){
 const hero=button.closest('.hero');
 const apply=value=>{
  hero.dataset.motion=value;'off'===value?(button.textContent='▷'):(button.textContent='Ⅱ');
  button.setAttribute('aria-label',value==='off'?'Включить фоновую анимацию':'Приостановить фоновую анимацию');
  button.title=button.getAttribute('aria-label');
 };
 let start='on';try{start=sessionStorage.getItem('nt-motion')==='off'?'off':'on'}catch{}
 apply(start);button.hidden=false;
 button.addEventListener('click',()=>{const next=hero.dataset.motion==='off'?'on':'off';apply(next);try{sessionStorage.setItem('nt-motion',next)}catch{}});
}
