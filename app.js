const $=s=>document.querySelector(s),DAY=864e5;
const fresh=()=>({name:'Luan',due:'',tasks:[],cats:[],img:{}});
let S=fresh(),db,view=null;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// [ab Woche, cm, g, Text]; bis Woche 13 Scheitel-Steiß-Länge, ab 14 Scheitel-Ferse
const W=[[0,0,0,'Die Zählung beginnt am ersten Tag der letzten Periode. Noch ist keine Befruchtung erfolgt.'],
[3,0,0,'Befruchtung und Einnistung. Aus einer Zelle werden viele.'],
[5,.2,0,'Neuralrohr und Herzanlage entstehen.'],[7,1,1,'Arm- und Beinknospen wachsen, das Herz schlägt.'],
[9,2.3,2,'Finger und Zehen bilden sich.'],[11,4.1,7,'Alle Organe sind angelegt.'],[13,7.4,23,'Fingerabdrücke entstehen.'],
[15,16.7,70,'Luan kann am Daumen lutschen.'],[17,20,140,'Das Skelett wird fester.'],[19,24,240,'Bewegungen werden oft spürbar.'],
[21,27,360,'Schlaf- und Wachphasen wechseln sich ab.'],[23,29,500,'Das Gehör nimmt Stimmen wahr.'],[25,35,660,'Die Lunge entwickelt sich weiter.'],
[27,37,875,'Die Augen öffnen sich.'],[29,39,1150,'Das Gehirn wächst schnell.'],[31,41,1500,'Fettpolster entstehen.'],[33,44,1900,'Die Knochen härten weiter aus.'],
[35,46,2380,'Luan dreht sich meist mit dem Kopf nach unten.'],[37,49,2860,'Die Organe sind weitgehend reif.'],[39,51,3290,'Bereit für die Geburt.'],[40,51,3460,'Der errechnete Termin.']];
function save(){db.transaction('s','readwrite').objectStore('s').put(S,'state')}
const dueDate=()=>new Date(S.due+'T00:00');
function todayDay(){if(!S.due)return 0;const n=new Date();n.setHours(0,0,0,0);return Math.min(280,Math.max(0,280-Math.round((dueDate()-n)/DAY)))}
function at(w){let i=W.findIndex(r=>r[0]>w);i=i<0?W.length:i;const a=W[i-1],b=W[i]||a,f=b===a?0:(w-a[0])/(b[0]-a[0]);return{cm:a[1]+(b[1]-a[1])*f,g:a[2]+(b[2]-a[2])*f,t:a[3]}}
function art(w){
 const own=Object.keys(S.img).map(Number).filter(k=>k<=w).sort((a,b)=>b-a)[0];
 if(own!==undefined)return`<img alt="Eigenes Bild" src="${esc(S.img[own])}">`;
 let b;
 if(w<5){const n=w<3?1:9;b=[...Array(n)].map((_,i)=>`<circle cx="${n>1?100+22*Math.cos(i*.8)*(i?1:0):100}" cy="${n>1?100+22*Math.sin(i*.8)*(i?1:0):100}" r="${n>1?15:26}" fill="url(#s)"/>`).join('')}
 else if(w<9){b=`<path d="M120 52C75 35 52 80 66 118C78 152 118 160 128 138C108 140 95 128 98 112C105 92 148 98 146 76C144 64 135 57 120 52Z" fill="url(#s)"/><circle cx="125" cy="72" r="4" fill="#7a4a4a"/>`}
 else{const k=.55+.45*Math.min(1,(w-9)/31),h=42-10*Math.min(1,(w-9)/25),l=(d,s)=>`<path d="${d}" fill="none" stroke="url(#s)" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/>`;
  b=`<g transform="translate(100 100) scale(${k}) translate(-100 -100)">${l('M100 108Q55 150 40 105T25 40',6)}<ellipse cx="90" cy="125" rx="36" ry="48" transform="rotate(35 90 125)" fill="url(#s)"/>${l('M88 152L142 134L132 172',22)}<circle cx="118" cy="72" r="${h}" fill="url(#s)"/>${l('M98 112L130 130L142 104',15)}<path d="M128 70q7 5 14 0M140 88q5 2 9-2" fill="none" stroke="#8a5550" stroke-width="2" stroke-linecap="round"/></g>`}
 return`<svg viewBox="0 0 200 200" role="img" aria-label="Darstellung Woche ${w}"><defs><radialGradient id="s" gradientUnits="userSpaceOnUse" cx="95" cy="70" r="125"><stop stop-color="#ffe3d6"/><stop offset=".6" stop-color="#efb29f"/><stop offset="1" stop-color="#bd7470"/></radialGradient><radialGradient id="f"><stop offset=".55" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#d6efff" stop-opacity=".75"/></radialGradient></defs><ellipse cx="100" cy="101" rx="82" ry="86" fill="url(#f)" stroke="#fff" stroke-width="2.5"/><g transform="translate(100 102) scale(.82) translate(-100 -100)">${b}</g><ellipse cx="100" cy="101" rx="76" ry="80" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5"/><path d="M38 76Q52 38 90 25M164 130Q154 156 132 171" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/><g fill="#fff" opacity=".7"><circle cx="152" cy="55" r="4"/><circle cx="162" cy="72" r="2"/><circle cx="47" cy="147" r="3"/></g></svg>`}
function baby(){
 const d=view??todayDay(),w=Math.floor(d/7),x=at(d/7);
 $('#slider').value=d;$('#orb').innerHTML=art(w);
 $('#week').textContent=`SSW ${w}+${d%7} (${Math.min(w+1,40)}. Woche)`;
 $('#size').textContent=x.cm?`ca. ${x.cm.toFixed(1).replace('.',',')} cm`:'winzig';
 $('#weight').textContent=x.g?`ca. ${Math.round(x.g)} g`:'unter 1 g';
 $('#text').textContent=x.t.replace('Luan',S.name);}
function tick(){
 if(!S.due){$('#ctitle').textContent='Trag unten in den Einstellungen den Geburtstermin ein';$('#count').innerHTML='';return}
 const ms=Math.max(0,dueDate()-Date.now()),s=Math.floor(ms/1000);
 $('#ctitle').textContent=ms?`Noch bis zu ${S.name}`:`Der Termin ist da. Willkommen bald, ${S.name}!`;
 $('#count').innerHTML=[[s/86400,'Tage'],[s/3600%24,'Stunden'],[s/60%60,'Minuten'],[s%60,'Sekunden']].map(([v,n])=>`<p><b>${String(Math.floor(v)).padStart(2,'0')}</b>${n}</p>`).join('');}
const rows=(list,c)=>list.map(i=>`<div class="row ${i.done?'done':''}" data-c="${c}" data-i="${esc(i.id)}"><input type="checkbox" data-a="check" ${i.done?'checked':''}><span>${esc(i.text)}</span><button data-a="edit" aria-label="Bearbeiten">✎</button><button data-a="del" aria-label="Löschen">✕</button></div>`).join('')+`<form data-c="${c}"><input placeholder="Neuer Punkt" required><button aria-label="Hinzufügen">＋</button></form>`;
const listOf=c=>c?S.cats.find(x=>x.id===c).items:S.tasks;
function render(){
 $('#title').textContent='Baby '+S.name;$('#name').value=S.name;$('#date').value=S.due;
 $('#due').textContent=S.due?`Geburtstermin ${dueDate().toLocaleDateString('de-DE')}, noch ${Math.max(0,Math.ceil((dueDate()-Date.now())/DAY))} Tage`:'';
 const open=S.tasks.filter(t=>!t.done),done=S.tasks.filter(t=>t.done);
 $('#tasks').innerHTML=`<p class="note">${open.length} offen, ${done.length} erledigt</p>`+rows([...open,...done],'');
 $('#cats').innerHTML=S.cats.map(c=>`<details class="cat" data-id="${esc(c.id)}" ${c.open?'open':''}><summary>${esc(c.name)} <small>${c.items.filter(i=>i.done).length}/${c.items.length}</small></summary>${rows(c.items,esc(c.id))}<div class="row" data-c="${esc(c.id)}"><button data-a="ren">Umbenennen</button><button data-a="delcat" class="danger">Kategorie löschen</button></div></details>`).join('');
 $('#timeline').innerHTML=W.slice(1).map(r=>`<button class="link" data-a="go" data-w="${r[0]}">Ab SSW ${r[0]}: ${esc(r[3].replace('Luan',S.name))}</button>`).join('');
 baby();tick();}
const done=()=>{save();render()};
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=f.querySelector('input').value.trim();if(!v)return;
 if(f.id==='newcat'){S.cats.push({id:uid(),name:v,open:true,items:[]});f.reset()}else listOf(f.dataset.c).push({id:uid(),text:v,done:false});done()});
document.addEventListener('click',e=>{
 const s=e.target.closest('.cat>summary');if(s){const c=S.cats.find(x=>x.id===s.parentNode.dataset.id);c.open=!s.parentNode.open;save();return}
 const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 if(a==='go'){view=el.dataset.w*7;baby();scrollTo(0,0);return}
 const r=el.closest('[data-c]'),c=r.dataset.c,cat=S.cats.find(x=>x.id===c);
 if(a==='ren'){const n=prompt('Neuer Name',cat.name);if(n?.trim())cat.name=n.trim()}
 else if(a==='delcat'){if(!confirm(`„${cat.name}“ löschen?`))return;S.cats=S.cats.filter(x=>x!==cat)}
 else{const l=listOf(c),i=l.findIndex(x=>x.id===r.dataset.i);
  if(a==='check')l[i].done=el.checked;
  if(a==='edit'){const n=prompt('Bearbeiten',l[i].text);if(n?.trim())l[i].text=n.trim()}
  if(a==='del'){if(!confirm('Löschen?'))return;l.splice(i,1)}}
 done()});
$('#slider').oninput=e=>{view=+e.target.value;baby()};
$('#today').onclick=()=>{view=null;baby()};
$('#date').onchange=e=>{S.due=e.target.value;view=null;done()};
$('#name').onchange=e=>{S.name=e.target.value.trim()||'Luan';done()};
$('#photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const w=Math.floor((view??todayDay())/7),img=new Image();
 img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);S.img[w]=c.toDataURL('image/jpeg',.85);URL.revokeObjectURL(img.src);done()};
 img.src=URL.createObjectURL(f);e.target.value=''};
$('#export').onclick=async()=>{const f=new File([JSON.stringify(S)],'luan-backup.json',{type:'application/json'});
 if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
$('#import').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());
 if(!Array.isArray(d.tasks)||!Array.isArray(d.cats)||!d.cats.every(c=>Array.isArray(c.items)))throw 0;
 if(confirm('Aktuelle Daten durch das Backup ersetzen?')){S={...fresh(),...d};view=null;done()}}catch{alert('Das ist kein gültiges LUAN-Backup.')}e.target.value=''};
$('#reset').onclick=()=>{if(confirm('Wirklich alle Daten löschen?')){S=fresh();view=null;done()}};
const req=indexedDB.open('luan',1);
req.onupgradeneeded=()=>req.result.createObjectStore('s');
req.onsuccess=()=>{db=req.result;const g=db.transaction('s').objectStore('s').get('state');g.onsuccess=()=>{S={...fresh(),...g.result};render();setInterval(tick,1000)}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)render()});
navigator.serviceWorker?.register('service-worker.js');navigator.storage?.persist?.();
