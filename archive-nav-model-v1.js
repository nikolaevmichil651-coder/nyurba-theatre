(()=>{
'use strict';
const $=s=>document.querySelector(s), mk=(tag,text,cls)=>{const a=document.createElement(tag); if(text)a.textContent=text;if(cls)a.className=cls;return a};
const sets=['history','stage','people'], gens=['','I. Первое поколение · 1940–1949','II. Второе поколение · 1966–1980','III. Третье поколение · 1980–1999','IV. Четвёртое поколение · с 2000 года'];
let data,images=[],imageIndex=0;
const dialog=$('#viewer'), normalize=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/\s+/g,' ').trim();
const current=()=>{const h=location.hash.slice(1);return sets.includes(h)?h:'history'};
function route(scroll=true,scrollTarget=''){
 const id=current(),hash=location.hash.slice(1),isArchive=sets.includes(hash)||hash.startsWith('chapter-');
 for(const s of sets){$('#'+s).hidden=s!==id;const a=$('[data-section="'+s+'"]');if(s===id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
 for(const a of document.querySelectorAll('[data-main-section]')){
  if(a.dataset.mainSection===(isArchive?id:hash==='model'?'model':'films'))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 }
 if(data&&id==='stage')stages();if(data&&id==='people')portraits();
 if(scroll&&isArchive){const target=document.getElementById(scrollTarget||(hash==='history'?'album':sets.includes(hash)?'collection':hash));if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
}
function picture(it,alt=''){const im=mk('img');im.src=it.file;im.alt=alt;im.width=it.w;im.height=it.h;im.loading='lazy';im.decoding='async';return im}
function show(list,i){images=list;imageIndex=i;updatePhoto();dialog.showModal();$('#close').focus()}
function updatePhoto(){const x=images[imageIndex], cap=x.caption||x.name||'Архивная фотография';$('#large').src=x.file;$('#large').alt=cap;$('#caption').textContent=cap;$('#image-count').textContent=(imageIndex+1)+' / '+images.length;$('#back').disabled=imageIndex===0;$('#archive-next').disabled=imageIndex>=images.length-1}
function shift(n){if(images[imageIndex+n]){imageIndex+=n;updatePhoto()}}
$('#back').onclick=()=>shift(-1);$('#archive-next').onclick=()=>shift(1);$('#close').onclick=()=>dialog.close();
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();shift(e.key==='ArrowRight'?1:-1)}});
function gallery(list){const box=mk('div','','photos');list.forEach((it,i)=>{const btn=mk('button','','photo');btn.type='button';btn.setAttribute('aria-label',it.caption||('Открыть архивное фото '+(i+1)));btn.append(picture(it));if(it.caption)btn.append(mk('span',it.caption));btn.onclick=()=>show(list,i);box.append(btn)});return box}
function history(){const nav=$('#timeline'),area=$('#chron');for(const c of data.chron){if(!c.photos.length&&!c.notes.length)continue;const link=mk('a',c.name);link.href='#chapter-'+c.id;nav.append(link);const art=mk('article','','chapter');art.id='chapter-'+c.id;
const h=mk('div','','chapter-head'),r=mk('div');h.append(mk('p',c.era,'era'),r);r.append(mk('h3',c.name));if(c.desc)r.append(mk('p',c.desc,'desc'));art.append(h);if(c.notes.length){const d=mk('details'),ol=mk('ul');d.append(mk('summary','События года'),ol);for(const n of c.notes)ol.append(mk('li',n.replace(/^[-–]\s*/,'')));art.append(d)}if(c.photos.length) art.append(gallery(c.photos));area.append(art)}}
function stages(){const q=normalize($('#stage-query').value),y=$('#stage-year').value;const result=data.plays.filter(p=>(!y||p.year===y)&&normalize(p.credit+' '+p.title+' '+p.role).includes(q));const box=$('#stages');box.replaceChildren();$('#stage-count').textContent='Найдено: '+result.length;for(const p of result){const a=mk('article','','stage-card');a.append(mk('p',p.year,'eyebrow'),mk('h3','«'+p.title+'»'),mk('p',p.credit),mk('p',p.role));if(p.photos.length)a.append(gallery(p.photos));else{const c=data.chron.find(c=>c.name===p.year);if(c){const l=mk('a','Фотохроника года ↗','jump');l.href='#chapter-'+c.id;a.append(l)}}if(p.year==='1966'&&p.n===0){const links=mk('div','','stage-relations');const photo=mk('a','Труппа 1966 года','jump');photo.href='#chapter-1';const actors=mk('a','Артисты поколения','jump');actors.href='#people';actors.dataset.peopleGen='2';links.append(photo,actors);a.append(links)}box.append(a)}}
function portraits(){const q=normalize($('#people-query').value),g=$('#people-gen').value;const result=data.people.filter(p=>(!g||String(p.gen)===g)&&normalize(p.name+' '+p.honours).includes(q));const box=$('#portraits');box.replaceChildren();$('#people-count').textContent='Найдено: '+result.length;for(let i=1;i<=4;i++){const list=result.filter(p=>p.gen===i);if(!list.length)continue;const area=mk('section','','gen'),grid=mk('div','','portrait-grid');area.dataset.gen=i;area.append(mk('h3',gens[i]),grid);list.forEach((it,j)=>{const btn=mk('button','','person');btn.type='button';btn.append(picture(it),mk('span',it.name));if(it.honours)btn.append(mk('small',it.honours));btn.onclick=()=>show(list,j);grid.append(btn)});box.append(area)}}
for(const [id,fn] of [['stage-query',stages],['stage-year',stages],['people-query',portraits],['people-gen',portraits]])$('#'+id).addEventListener('input',()=>{if(data)fn()});
window.addEventListener('hashchange',()=>route());
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-section],a[data-main-section],a[data-stage-year],a[data-people-gen]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!sets.includes(a.hash.slice(1)))return;
 e.preventDefault();
 if(location.hash!==a.hash)window.history.pushState(null,'',a.hash);
 if(a.dataset.stageYear){$('#stage-query').value='';$('#stage-year').value=a.dataset.stageYear;}
 if(a.dataset.peopleGen){$('#people-query').value='';$('#people-gen').value=a.dataset.peopleGen;}
 route(true,a.dataset.section==='history'?'collection':'');
});
window.addEventListener('popstate',()=>route(false));
fetch('theatre-archive.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(x=>{data=x;for(const y of [...new Set(x.plays.map(p=>p.year))])$('#stage-year').append(new Option(y,y));history();route(true)}).catch(()=>{$('#error').hidden=false});
route(false);

})();
