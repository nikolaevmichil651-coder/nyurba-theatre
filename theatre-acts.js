
(()=>{
 const doc=document.documentElement;
 const exhibit=document.querySelector('.era-exhibit');
 if(!exhibit)return;
 const $=s=>exhibit.querySelector(s);
 const selector=$('.era-selector'), panel=$('.era-panel'), buttons=[...selector.querySelectorAll('button')];
 const rows={
 '1940':{date:'6 сентября 1940',heading:'У истоков',desc:'В Нюрбе открылся Второй государственный колхозный театр. С этого начинается первая глава местной сценической истории.',photo:'archive-photo-004.webp',caption:'Коллектив Нюрбинского колхозного театра.',target:'#chapter-0',link:'Ранние архивные снимки'},
 '1966':{date:'22 августа 1966',heading:'Первый спектакль',desc:'Выпускники Щепкинского училища сыграли «Поднятую целину». С этого показа театр ведёт свою историю.',photo:'founders.webp',caption:'Выпускники Щепкинского училища, 1966 год.',target:'#chapter-1',link:'Фотографии 1966 года',related:'Первый спектакль'},
 '2022':{date:'3 ноября 2022',heading:'Новый дом театра',desc:'Открылась новая сцена. Белая узорная арка стала частью фасада Нюрбинского театра.',photo:'facade.webp',caption:'Современное здание Нюрбинского театра.',target:'#chapter-7',link:'Как строился театр'}
 };
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const meter={tick:0,y:0};
 function setStage(){
  meter.tick=0;
  if(doc.classList.contains('effects-off')||motion.matches)return;
  // Slow parallax on the pale textile; never moves the layout itself.
  const y=window.scrollY||0;
  if(Math.abs(y-meter.y)>0.1){meter.y=y;doc.style.setProperty('--fabric-offset',(Math.sin(y/780)*31+y/(y+2000)*34).toFixed(2)+'px');}
  const current=exhibit.getBoundingClientRect();
  doc.dataset.act=current.bottom<window.innerHeight*.55?'archive':'screening';
 }
 window.addEventListener('scroll',()=>{if(!meter.tick)meter.tick=requestAnimationFrame(setStage)},{passive:true});
 window.addEventListener('resize',()=>{if(!meter.tick)meter.tick=requestAnimationFrame(setStage)},{passive:true});
 setStage();
 let active='1966',seq=0;
 function select(year){
  if(!rows[year]||year===active)return;
  active=year;
  const r=rows[year],serial=++seq,pic=$('#era-photo');
  exhibit.dataset.era=year;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.year===year)));
  $('.era-watermark').textContent=year;
  $('#era-date').textContent=r.date;$('#era-heading').textContent=r.heading;$('#era-description').textContent=r.desc;
  $('#era-caption').textContent=r.caption;
  const link=$('#era-link');link.href=r.target;link.textContent=r.link;
  const related=$('#era-related');related.hidden=!r.related;
  pic.src=r.photo;pic.alt=r.caption;
  panel.classList.remove('era-rising');void panel.offsetWidth;
  panel.classList.add('era-rising');
  setTimeout(()=>{if(serial===seq)panel.classList.remove('era-rising')},840);
 }
 for(const button of buttons)button.addEventListener('click',()=>select(button.dataset.year));
 selector.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const n=buttons.findIndex(b=>b===document.activeElement);if(n<0)return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(n+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
  buttons[next].focus();select(buttons[next].dataset.year);
 });
})();
