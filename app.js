(() => {
  const $ = (s) => document.querySelector(s);
  document.documentElement.classList.remove('no-js');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('ready');
    const io = new IntersectionObserver((es) => es.forEach(e => {
      if(e.isIntersecting) {e.target.classList.add('seen');io.unobserve(e.target);}
    }),{threshold:.11});
    document.querySelectorAll('.reveal').forEach(e => io.observe(e));
  }
  const labels={archive:'Архив и кино',stage:'Сцена и чтения',theatre:'Театр сегодня'};
  const list=$("#video-list"), count=$("#count"), player=$("#player"), vid=$("#media"), note=$("#player-note"), copy=$("#copy-film"), light=$("#lightbox");
  const normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').normalize('NFC');
  const duration=(n)=>n>=3600?Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+':'+String(n%60).padStart(2,'0'):Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  const photos=[
    ['У истоков театра','Выпускники Щепкинского училища. 1966 год.','founders.webp'],
    ['«Поднятая целина»','Сценическая фотография из материалов юбилейного журнала.','first-show.webp'],
    ['Современное здание','Здание Нюрбинского театра с узорной аркой.','facade.webp']
  ];
  let videos=[], category='all', film=null, photo=0, filmFocus=null, photoFocus=null, prevHash='', noteTimer;
  function node(tag,className,value){
    const e=document.createElement(tag);if(className)e.className=className;if(value!=null)e.textContent=value;return e;
  }
  function card(v,i){
    const b=node('button','card');b.type='button';b.dataset.film=v.id;
    b.style.setProperty('--n',i);b.setAttribute('aria-label','Смотреть: '+v.title);
    const frame=node('span','card-image');const img=node('img');img.alt='';img.src=v.poster;img.loading='lazy';img.decoding='async';
    const play=node('i','play');play.setAttribute('aria-hidden','true');
    frame.append(img,play,node('span','runtime',duration(v.duration)));
    b.append(frame,node('span','card-category',labels[v.category]),node('span','card-title',v.title));return b;
  }
  function render(){
    const term=normalize($('#query').value.trim());
    const matches=videos.filter(v=>(category==='all'||category===v.category)&&normalize(v.title+' '+v.summary).includes(term));
    list.replaceChildren(...matches.map(card));
    count.textContent=matches.length?'Записей: '+matches.length:'Ничего не нашлось. Попробуй другое название или выбери «Все видео».';
  }
  function deepLink(v){return new URL('#film='+encodeURIComponent(v.id),location.href).href;}
  function openFilm(id,activate,focus){
    const v=videos.find(x=>x.id===id);if(!v)return;
    const wasOpen=player.open;
    if(!wasOpen){filmFocus=focus||null;prevHash=location.hash.startsWith('#film=')?'#films':location.hash;}
    film=v;clearTimeout(noteTimer);note.textContent=v.summary;copy.textContent='Скопировать ссылку на запись';
    $('#player-title').textContent=v.title;$('#player-category').textContent=labels[v.category]+' · '+duration(v.duration);
    $('#open-film').href=v.src;
    vid.poster=v.poster;vid.src=v.src;vid.setAttribute('aria-label',v.title);
    if(!wasOpen)player.showModal();
    history.replaceState(null,'',deepLink(v));
    if(activate)vid.play().catch(()=>{});
  }
  function openPhoto(n,focus){
    photo=(n+photos.length)%photos.length;const [title,desc,src]=photos[photo];
    $('#photo-title').textContent=title;$('#photo').alt=desc;$('#photo').src=src;
    $('#photo-info').textContent=(photo+1)+' из '+photos.length+' · '+desc;
    if(!light.open){photoFocus=focus||null;light.showModal();}
  }
  player.addEventListener('close',()=>{
    vid.pause();vid.removeAttribute('src');vid.load();film=null;
    clearTimeout(noteTimer);
    history.replaceState(null,'',location.pathname+location.search+(prevHash||''));
    filmFocus?.focus();
  });
  light.addEventListener('close',()=>photoFocus?.focus());
  vid.addEventListener('error',()=>{if(player.open&&film)note.textContent='Не удалось запустить плеер. Попробуй «Открыть файл» ниже.';});
  copy.addEventListener('click',async ()=>{
    if(!film)return;
    const url=deepLink(film);
    try{await navigator.clipboard.writeText(url);copy.textContent='Ссылка скопирована';}
    catch {
      const field=node('input');field.value=url;field.readOnly=true;field.setAttribute('aria-label','Ссылка на запись');
      note.replaceChildren(field);field.focus();field.select();
    }
  });
  document.addEventListener('click',e=>{
    if(!(e.target instanceof Element))return;
    const b=e.target.closest('button');
    if(b?.dataset.close)$('#'+b.dataset.close).close();
    if(b?.dataset.film)openFilm(b.dataset.film,true,b);
    if(b?.dataset.photo!=null)openPhoto(Number(b.dataset.photo),b);
    if(b?.dataset.category){
      category=b.dataset.category;
      document.querySelectorAll('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      render();
    }
    if(e.target===player)player.close();
    if(e.target===light)light.close();
  });
  $('#query').addEventListener('input',render);
  $('#prev').addEventListener('click',()=>openPhoto(photo-1));
  $('#next').addEventListener('click',()=>openPhoto(photo+1));
  light.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();openPhoto(photo+(e.key==='ArrowLeft'?-1:1));}
  });
  function maybeDeepLink(){
    const id=new URLSearchParams(location.hash.slice(1)).get('film');
    if(id)openFilm(id,false,null);
  }
  fetch('videos.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(data=>{
    videos=data;
    $("#featured").hidden=!videos.some(v=>v.id==='ysyakh-1987');
    $('.hero-film').hidden=!videos.some(v=>v.id==='theatre-above');
    render();maybeDeepLink();
    window.addEventListener('hashchange',maybeDeepLink);
  }).catch(()=>{count.textContent='Не удалось загрузить список записей. Обнови страницу, чтобы повторить.';});
})();
