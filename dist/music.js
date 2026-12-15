"use strict";
const $=id=>document.getElementById(id);
const tracks=window.TRACKS,available=tracks.filter(t=>t.src);
const audio=$('audio'),list=$('rows'),rows=new Map();
let current=null,timer;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const icon=id=>'<svg class="i" aria-hidden="true"><use href="#'+id+'"/></svg>';
const label=t=>t.id===12?t.scene:'ซีน '+t.id+' · '+t.scene;
function notify(text){
 clearTimeout(timer);
 $('message').textContent=text;
 $('message').hidden=false;
 timer=setTimeout(()=>$('message').hidden=true,3600);
}
$('count').textContent='พร้อมฟัง '+available.length+' เพลง';
const filters=document.querySelectorAll('[data-view]');
filters[0].querySelector('b').textContent=tracks.length;
filters[1].querySelector('b').textContent=available.length;
filters.forEach(b=>b.onclick=()=>{
 filters.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
 for(const t of tracks)rows.get(t.id).hidden=b.dataset.view==='ready'&&!t.src;
});
tracks.forEach(t=>{
 const row=document.createElement(t.src?'button':'div');
 row.className='row grid'+(t.src?'':' missing')+(t.id===12?' dance':'');
 row.id='scene-'+t.id;
 row.innerHTML='<span class="number"></span><span class="scene"></span><span class="track"></span><time class="planned"></time><time class="actual"></time><span></span>';
 const [n,scene,song,plan,duration,disc]=row.children;
 n.innerHTML=t.id===12?icon('note'):String(t.id).padStart(2,'0');
 scene.textContent=t.scene;
 song.textContent=t.title||'รอเพลง';
 plan.textContent=fmt(t.seconds);
 duration.textContent=t.src?fmt(t.duration):'—';
 if(t.src){
  row.onclick=()=>current===t?toggle():select(t,true);
  disc.className='disc';
  disc.innerHTML=icon('play');
  row.setAttribute('aria-label','เล่น '+label(t)+' · '+t.title+' · '+fmt(t.duration));
 }
 rows.set(t.id,row);list.append(row);
});
function sync(){
 const playing=current&&!audio.paused&&!audio.ended;
 for(const t of available){
  const row=rows.get(t.id),active=t===current,started=playing&&active;
  row.classList.toggle('selected',active);
  row.setAttribute('aria-pressed',String(!!started));
  row.setAttribute('aria-label',(started?'หยุดชั่วคราว ':'เล่น ')+label(t)+' · '+t.title+' · '+fmt(t.duration));
  row.querySelector('.disc').innerHTML=icon(started?'pause':'play');
 }
 $('toggle').innerHTML=icon(playing?'pause':'play');
 $('toggle').setAttribute('aria-label',playing?'หยุดชั่วคราว':'เล่น');
}
function clock(){
 if(!current)return;
 const seconds=Number.isFinite(audio.duration)?audio.duration:current.duration;
 $('elapsed').textContent=fmt(audio.currentTime||0);
 $('length').textContent=fmt(Math.round(seconds));
 $('seek').max=seconds;
 $('seek').value=audio.currentTime||0;
 $('seek').setAttribute('aria-valuetext',$('elapsed').textContent+' จาก '+$('length').textContent);
}
function start(){
 if(audio.error)audio.load();
 audio.play().catch(err=>{
  if(err.name!=='AbortError'&&current)notify('เปิดเพลงไม่ได้ กรุณากดเล่นอีกครั้ง');
  sync();
 });
}
function select(t,play){
 audio.pause();
 current=t;
 $('nowScene').textContent=label(t);
 $('nowTrack').textContent=t.title;
 $('dock').hidden=false;
 document.body.classList.add('playing');
 audio.src=t.src;
 audio.preload='metadata';
 history.replaceState(null,'','#scene-'+t.id);
 clock();sync();
 if(play)start();
}
function toggle(){if(current){if(audio.paused)start();else audio.pause()}}
function step(dir){
 const i=available.indexOf(current);
 if(i>=0)select(available[(i+dir+available.length)%available.length],true);
}
$('toggle').onclick=toggle;
$('previous').onclick=()=>step(-1);
$('nextBtn').onclick=()=>step(1);
$('seek').oninput=()=>{if(current&&audio.readyState>=1)audio.currentTime=Number($('seek').value)};
audio.onloadedmetadata=clock;
audio.ontimeupdate=clock;
audio.onplay=audio.onpause=audio.onended=sync;
audio.onerror=()=>{if(current)notify('โหลดเพลงไม่ได้ ลองเปิดอีกครั้ง')};
$('close').onclick=()=>{
 current=null;audio.pause();audio.removeAttribute('src');audio.load();
 $('dock').hidden=true;document.body.classList.remove('playing');
 history.replaceState(null,'',location.pathname+location.search);
 sync();
};
const requested=available.find(t=>location.hash==='#scene-'+t.id);
if(requested){
 select(requested,false);
 rows.get(requested.id).scrollIntoView({block:'center'});
}
