const $=s=>document.querySelector(s),DAY=864e5;
const fresh=()=>({name:'',due:'',tasks:[],cats:[],visit:'',visits:[],memo:[],bdate:'',btime:'',bg:'',bcm:'',photo:''});
let S=fresh(),db,view=null;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function save(){db.transaction('s','readwrite').objectStore('s').put(S,'state')}
const dueDate=()=>new Date(S.due+'T00:00');
function todayDay(){if(!S.due)return 0;const n=new Date();n.setHours(0,0,0,0);return Math.min(280,Math.max(0,280-Math.round((dueDate()-n)/DAY)))}
const IMG=[0,3,5,7,9];
const src=k=>k===9?'baby.webp':`w${k}.webp`;
function art(w){const k=IMG.filter(x=>x<=w).pop();
 return`<div class="glow"></div><div class="grow"><div class="float ${k===9?'photo':''}"><img src="${src(k)}" alt="Darstellung ab Woche ${k}"></div></div><div class="sac"></div>${'<i></i>'.repeat(12)}`}
function baby(){
 const end=(view??todayDay())>=280;document.body.classList.toggle('isborn',end);if(end&&beat)stopHeart();
 $('#hello').textContent=`Willkommen, ${S.name||'kleines Wunder'}! 💙`;
 const q=Math.round((view??todayDay())/2.8);$('#pct').textContent=`${q} % geschafft`;$('#fill').style.width=q+'%';
 const d=view??todayDay(),w=Math.floor(d/7);
 $('#slider').value=d;const k=IMG.filter(x=>x<=w).pop();if($('#orb').dataset.k!=k){$('#orb').dataset.k=k;$('#orb').innerHTML=art(w);if(k===9)alive($('#orb .float'))}
 const gr=$('#orb .grow');gr.style.transform=`scale(${k===9?(.5+.46*Math.min(1,Math.max(0,d/7-9)/27)).toFixed(3):1})`;
 $('#week').textContent=`SSW ${w}+${d%7} (${Math.min(w+1,40)}. Woche)`;}
function tick(){
 if(!S.due){$('#ctitle').textContent='Trag oben den Geburtstermin ein';$('#count').innerHTML='';return}
 const ms=Math.max(0,dueDate()-Date.now()),s=Math.floor(ms/1000);
 $('#ctitle').textContent=ms?'':`Der Termin ist da. Willkommen bald, ${S.name||'Baby'}!`;
 $('#count').innerHTML=[[s/86400,'Tage'],[s/3600%24,'Stunden'],[s/60%60,'Minuten'],[s%60,'Sekunden']].map(([v,n])=>`<p><b>${String(Math.floor(v)).padStart(2,'0')}</b>${n}</p>`).join('');}
const rows=(list,c)=>list.map(i=>`<div class="row ${i.done?'done':''}" data-c="${c}" data-i="${esc(i.id)}"><input type="checkbox" data-a="check" ${i.done?'checked':''}><span>${esc(i.text)}</span><button data-a="edit" aria-label="Bearbeiten">✎</button><button data-a="del" aria-label="Löschen">✕</button></div>`).join('')+`<form data-c="${c}"><input placeholder="Neuer Punkt" required><button aria-label="Hinzufügen">＋</button></form>`;
const listOf=c=>c?S.cats.find(x=>x.id===c).items:S.tasks;
function render(){
 if(S.cats?.length){S.tasks.push(...S.cats.flatMap(c=>c.items.map(i=>({...i,text:c.name+': '+i.text}))));S.cats=[];save()}
 $('#title').textContent=S.name||'Baby';$('#name').value=S.name;$('#date').textContent=S.due?dueDate().toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'}):'📅 Datum wählen';
 $('#due').textContent=S.due?`Geburtstermin ${dueDate().toLocaleDateString('de-DE')}, noch ${Math.max(0,Math.ceil((dueDate()-Date.now())/DAY))} Tage`:'';
 const open=S.tasks.filter(t=>!t.done),done=S.tasks.filter(t=>t.done);
 $('#tasks').innerHTML=`<p class="note">${open.length} offen, ${done.length} erledigt</p>`+rows([...open,...done],'');
 const t=new Date();t.setHours(0,0,0,0);
 $('#visit').textContent=S.visit?new Date(S.visit+'T00:00').toLocaleDateString('de-DE'):'📅 Datum wählen';
 $('#visits').innerHTML=[...S.visits].sort((a,b)=>{const p=v=>new Date(v.date+'T00:00')<t;return p(a)-p(b)||(a.date+a.time).localeCompare(b.date+b.time)}).map(v=>{const n=Math.round((new Date(v.date+'T00:00')-t)/DAY);
  return`<div class="memo ${n<0?'past':''}"><small>${esc(v.cat)} · ${n>1?`in ${n} Tagen`:n===1?'morgen':n===0?'heute':'vorbei'}</small><p><b>${new Date(v.date+'T00:00').toLocaleDateString('de-DE')}${v.time?', '+esc(v.time)+' Uhr':''}</b>${v.who?'\n'+esc(v.who):''}</p><button data-visit="${esc(v.id)}" aria-label="Termin löschen">✕</button></div>`}).join('')||'<p class="note">Noch keine Termine</p>';
 $('#memos').innerHTML=S.memo.map(m=>`<div class="memo"><small>${esc(m.when)}</small><p>${esc(m.text)}</p><button data-memo="${esc(m.id)}" aria-label="Löschen">✕</button></div>`).join('');
 $('#pic').hidden=!S.photo;$('#add').hidden=!!S.photo;if(S.photo)$('#pic').src=S.photo;
 $('#bdate').textContent=S.bdate?new Date(S.bdate+'T00:00').toLocaleDateString('de-DE'):'📅 Datum wählen';
 for(const k of['btime','bg','bcm'])$('#'+k).value=S[k];
 baby();tick();}
const done=()=>{save();render()};
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=f.querySelector('input').value.trim();if(!v)return;
 if(f.querySelector('button'))flash(f.querySelector('button'),'✓');
 if(f.id==='newcat'){S.cats.push({id:uid(),name:v,open:true,items:[]});f.reset()}else listOf(f.dataset.c).push({id:uid(),text:v,done:false});done()});
document.addEventListener('click',async e=>{
 const s=e.target.closest('.cat>summary');if(s){const c=S.cats.find(x=>x.id===s.parentNode.dataset.id);c.open=!s.parentNode.open;save();return}
 const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
 const r=el.closest('[data-c]'),c=r.dataset.c,cat=S.cats.find(x=>x.id===c);
 if(a==='ren'){const n=await ask('Neuer Name',cat.name);if(n?.trim())cat.name=n.trim()}
 else if(a==='delcat'){if(!await ask(`„${cat.name}“ löschen?`))return;S.cats=S.cats.filter(x=>x!==cat)}
 else{const l=listOf(c),i=l.findIndex(x=>x.id===r.dataset.i);
  if(a==='check')l[i].done=el.checked;
  if(a==='edit'){const n=await ask('Bearbeiten',l[i].text);if(n?.trim())l[i].text=n.trim()}
  if(a==='del'){if(!await ask('Löschen?'))return;l.splice(i,1)}}
 done()});
$('#slider').oninput=e=>{view=+e.target.value;baby()};
$('#today').onclick=()=>{view=null;baby()};
$('#name').onchange=e=>{S.name=e.target.value.trim();done()};
$('#reset').onclick=async()=>{if(await ask('Wirklich alle Daten löschen?')){S=fresh();view=null;done()}};
const req=indexedDB.open('luan',1);
req.onupgradeneeded=()=>req.result.createObjectStore('s');
req.onsuccess=()=>{db=req.result;const g=db.transaction('s').objectStore('s').get('state');g.onsuccess=()=>{S={...fresh(),...g.result};render();setInterval(tick,1000)}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)render()});
navigator.serviceWorker?.register('service-worker.js');navigator.storage?.persist?.();
// Herztöne: am Gerät als kurze Tonschleife erzeugt, keine echte Aufnahme
let beat,snd,sndW;
function load(w){sndW=w;snd.src=heartWav(w);$('#orb').style.setProperty('--beat',60/bpmAt(w)+'s');$('#hint').textContent=`🔊 ca. ${bpmAt(w)} Schläge pro Minute · tippen zum Stoppen`}
// typische Durchschnittswerte Schläge pro Minute je Woche
function bpmAt(w){const T=[[6,115],[9,170],[12,160],[20,148],[30,142],[40,135]];
 for(let i=1;i<T.length;i++)if(w<=T[i][0]){const[a,x]=T[i-1],[c,y]=T[i];return Math.round(x+(y-x)*Math.max(0,w-a)/(c-a))}return 135}
// Klassischer Herzschlag "bumm-bapp": zwei kurze, runde Schläge
function heartWav(w){const R=22050,p=60/bpmAt(w),B=8,N=Math.round(R*p*B),d=new Float32Array(N),g=Math.min(1,Math.max(0,(w-6)/30));
 let lp=0,lp2=0;const k=1-Math.exp(-2*Math.PI*420/R);
 for(let n=0;n<B;n++){const vary=.94+Math.random()*.12;
  // [Start, Lautstärke, Tonhöhe Hz, Abklingen, Länge]
  for(const[at,v,f,dec,len]of[[0,1,105-20*g,30,.16],[p*.38,.7,135-20*g,45,.11]]){let ph=0,ph2=0;const s=Math.round((n*p+at)*R),m=Math.round(R*len);
   for(let i=0;i<m&&s+i<N;i++){const t=i/R,env=Math.min(1,t/.012)*Math.exp(-t*dec)*Math.min(1,(len-t)/.02);
    ph+=2*Math.PI*f*(1+.5*Math.exp(-t*60))/R;ph2+=2*Math.PI*f*2.4/R;
    lp+=k*(Math.random()*2-1-lp);lp2+=k*(lp-lp2);
    d[s+i]+=v*vary*env*(Math.tanh(1.8*Math.sin(ph))+.3*Math.sin(ph2)*Math.exp(-t*40)+lp2*1.1)}}}
 let max=0;for(const x of d)max=Math.max(max,Math.abs(x));const vol=(.7+.28*g)/max;for(let i=0;i<N;i++)d[i]*=vol;
 const b=new DataView(new ArrayBuffer(44+N*2)),s=(o,x)=>[...x].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
 s(0,'RIFF');b.setUint32(4,36+N*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,R,true);b.setUint32(28,R*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,N*2,true);
 d.forEach((x,i)=>b.setInt16(44+i*2,Math.max(-1,Math.min(1,x))*32000,true));
 let str='';new Uint8Array(b.buffer).forEach(c=>str+=String.fromCharCode(c));return'data:audio/wav;base64,'+btoa(str)}
function stopHeart(){snd?.pause();beat=null;$('#orb').classList.remove('beat');$('#hint').textContent='Tippe auf das Baby für Herztöne'}
function heart(){if(beat)return stopHeart();
 if((view??todayDay())<42){$('#hint').textContent='Herztöne gibt es hier ab SSW 6';return}
 if(navigator.audioSession)navigator.audioSession.type='playback';
 if(!snd){snd=new Audio();snd.loop=true}
 beat=1;$('#orb').classList.add('beat');load(Math.floor((view??todayDay())/7));
 snd.play().catch(()=>{stopHeart();$('#hint').textContent='Ton ließ sich nicht starten, tippe noch einmal'})}
$('#orb').onclick=heart;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&beat)stopHeart()});
// Kalender für den Geburtstermin
let mon,key='due',pick='';const pad=n=>String(n).padStart(2,'0');
function drawCal(){const y=mon.getFullYear(),m=mon.getMonth(),first=(mon.getDay()+6)%7,days=new Date(y,m+1,0).getDate();
 let g=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<small>${d}</small>`).join('')+'<i></i>'.repeat(first);
 for(let d=1;d<=days;d++){const v=`${y}-${pad(m+1)}-${pad(d)}`;g+=`<button type="button" data-d="${v}" class="${[v===pick?'sel':'',v===new Date().toLocaleDateString('sv')?'now':''].join(' ').trim()}">${d}</button>`}
 $('#cal').innerHTML=`<header><button type="button" data-m="-1" aria-label="Voriger Monat">‹</button><b>${mon.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</b><button type="button" data-m="1" aria-label="Nächster Monat">›</button></header><div>${g}</div><p class="picked">${pick?new Date(pick+'T00:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'Tippe auf einen Tag'}</p><button type="button" data-ok ${pick?'':'disabled'}>Übernehmen</button><button type="button" data-x>Abbrechen</button>`}
function openCal(k){key=k;pick=S[k]||'';const d=S[k]?new Date(S[k]+'T00:00'):new Date();mon=new Date(d.getFullYear(),d.getMonth(),1);drawCal();$('#cal').showModal()}
$('#date').onclick=()=>openCal('due');
$('#cal').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.m){mon.setMonth(mon.getMonth()+ +b.dataset.m);return drawCal()}
 if(b.dataset.d){pick=b.dataset.d;return drawCal()}
 if('ok' in b.dataset){S[key]=pick;if(key==='due')view=null;done()}
 $('#cal').close()};
// Erinnerungen
$('#newmemo').addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();const i=e.target.querySelector('textarea'),v=i.value.trim();if(!v)return;
 const d=todayDay(),w=S.due?` · SSW ${Math.floor(d/7)}+${d%7}`:'';flash(e.target.querySelector('button'),'✓ Gemerkt');S.memo.unshift({id:uid(),text:v,when:new Date().toLocaleDateString('de-DE')+w});i.value='';done()});
$('#memos').onclick=async e=>{const b=e.target.closest('[data-memo]');if(!b||!await ask('Erinnerung löschen?'))return;S.memo=S.memo.filter(m=>m.id!==b.dataset.memo);done()};
const grow=()=>$('.count').classList.toggle('on',scrollY>30);addEventListener('scroll',grow,{passive:true});grow();
// Eigene Abfrage: Knöpfe ohne Formular, schließt immer
function ask(text,value){return new Promise(res=>{const d=document.createElement('dialog');d.className='ask';d.innerHTML='<p></p><button type="button">Abbrechen</button><button type="button">OK</button>';
 const p=d.querySelector('p'),[no,yes]=d.querySelectorAll('button');p.textContent=text;let i;
 if(value!==undefined){i=document.createElement('input');i.value=value;p.after(i)}
 const end=v=>{if(d.open)d.close();d.remove();res(v)};
 no.onclick=()=>end(null);yes.onclick=()=>end(i?i.value:true);d.oncancel=()=>end(null);
 document.body.append(d);d.showModal()})}
// Arzttermine
$('#visit').onclick=()=>openCal('visit');
$('#newvisit').addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();if(!S.visit)return openCal('visit');
 flash(e.target.querySelector('button:not([type])'),'✓ Termin gespeichert');S.visits.push({id:uid(),cat:e.target.querySelector('select').value,who:$('#who').value.trim(),date:S.visit,time:$('#time').value});S.visit='';e.target.reset();done()});
$('#visits').onclick=async e=>{const b=e.target.closest('[data-visit]');if(!b||!await ask('Termin löschen?'))return;S.visits=S.visits.filter(v=>v.id!==b.dataset.visit);done()};
// Geburt
$('#photo').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();
 img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);S.photo=c.toDataURL('image/jpeg',.85);URL.revokeObjectURL(img.src);done()};
 img.src=URL.createObjectURL(f);e.target.value=''};
// Geburtskarte
let cardFile;
const cardMode=v=>{$('#cardview').hidden=!v;$('#cardform').hidden=v};
for(const k of['btime','bg','bcm'])$('#'+k).oninput=e=>{S[k]=e.target.value.trim();save()};
$('#mkcard').onclick=()=>{cardMode(false);$('#cardbox').showModal()};
$('#bdate').onclick=()=>openCal('bdate');
$('#edit').onclick=()=>cardMode(false);$('#cardclose').onclick=()=>$('#cardbox').close();
async function drawCard(){const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),f='ui-rounded,-apple-system,sans-serif';
 const bg=x.createLinearGradient(0,0,0,1350);bg.addColorStop(0,'#cfe6ff');bg.addColorStop(1,'#fff');x.fillStyle=bg;x.fillRect(0,0,1080,1350);
 x.strokeStyle='#1f6fd0';x.lineWidth=4;x.strokeRect(40,40,1000,1270);x.textAlign='center';
 const t=(s,y,px,col='#12365c',w=600)=>{x.font=`${w} ${px}px ${f}`;x.fillStyle=col;x.fillText(s,540,y,920)};
 t('Willkommen auf der Welt',150,58,'#1f6fd0');
 x.save();x.beginPath();x.arc(540,530,300,0,7);x.fillStyle='#fff';x.fill();x.clip();
 if(S.photo){const i=new Image();i.src=S.photo;await i.decode();const s=Math.min(i.width,i.height);x.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,240,230,600,600)}else t('💙',580,150);
 x.restore();x.beginPath();x.arc(540,530,306,0,7);x.lineWidth=14;x.strokeStyle='#fff';x.stroke();
 t(S.name||'Unser Wunder',965,110,'#12365c',800);
 if(S.bdate)t('geboren am '+new Date(S.bdate+'T00:00').toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'}),1050,46);
 if(S.btime)t('um '+S.btime+' Uhr',1110,42,'#5b7a99');
 const m=[S.bg&&S.bg+' g',S.bcm&&S.bcm+' cm'].filter(Boolean).join('   ·   ');if(m)t(m,1195,54,'#1f6fd0',700);
 t('💙',1270,40);return c}
$('#make').onclick=async()=>{const c=await drawCard();$('#cardimg').src=c.toDataURL('image/png');c.toBlob(b=>cardFile=new File([b],'geburtskarte.png',{type:'image/png'}));cardMode(true)};
$('#share').onclick=()=>{if(cardFile&&navigator.canShare?.({files:[cardFile]}))return navigator.share({files:[cardFile]}).catch(()=>{});
 const a=document.createElement('a');a.href=$('#cardimg').src;a.download='geburtskarte.png';a.click()};
// Lebendiges Bild: Atmen, Kopf, Hand, Fuß und Nabelschnur bewegen sich leicht
function alive(box){const img=box.querySelector('img'),c=document.createElement('canvas');c.width=c.height=800;
 const gl=c.getContext('webgl');if(!gl)return;
 const start=()=>{const pr=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0,1);}'],
   [gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 u;uniform sampler2D s;uniform float t,h;
   float g(vec2 c,float r){vec2 d=(u-c)/r;return exp(-dot(d,d));}
   void main(){float br=sin(t*1.5),b=h;vec2 v=u;
   v-=(u-vec2(.40,.58))*g(vec2(.40,.58),.19)*(.035*br+.02*b);
   v+=vec2(.004,.007)*sin(t*1.5-.9)*g(vec2(.40,.26),.19);
   v+=vec2(.009*sin(t*.9),.007*sin(t*1.3))*g(vec2(.49,.47),.08);
   v+=vec2(.008*sin(t*.7),.006*sin(t*1.1+2.))*g(vec2(.86,.74),.09);
   v+=vec2(sin(t*1.2+u.y*11.),cos(t+u.x*9.))*.008*(g(vec2(.83,.38),.16)+g(vec2(.62,.47),.09));
   vec3 col=texture2D(s,v).rgb;col*=1.+.07*sin(t*.8+u.x*5.+u.y*3.)*smoothstep(.25,.6,distance(u,vec2(.45,.55)))+.05*b;
   gl_FragColor=vec4(col,1.);}`]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pr,o)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['MIN_FILTER','LINEAR']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
  const T=gl.getUniformLocation(pr,'t'),H=gl.getUniformLocation(pr,'h');box.append(c);
  const frame=ms=>{if(!c.isConnected)return;gl.uniform1f(T,ms/1000);gl.uniform1f(H,beat?Math.pow(Math.max(0,Math.sin(Math.PI*2*snd.currentTime*bpmAt(sndW)/60+1.2)),6):0);gl.drawArrays(gl.TRIANGLES,0,3);img.style.opacity=0;requestAnimationFrame(frame)};requestAnimationFrame(frame)};
 img.complete&&img.naturalWidth?start():img.addEventListener('load',start,{once:true})}
// Sichtbare Rückmeldung beim Antippen
document.addEventListener('touchstart',()=>{},{passive:true});
function flash(btn,text){if(btn.dataset.busy)return;const old=btn.textContent;btn.dataset.busy=1;btn.textContent=text;btn.classList.add('ok');navigator.vibrate?.(20);
 setTimeout(()=>{btn.textContent=old;btn.classList.remove('ok');delete btn.dataset.busy},1400)}
// Deutliches Aufleuchten bei jedem Antippen (auch per Maus)
document.addEventListener('pointerdown',e=>{const el=e.target.closest('button,.btn,summary,input:not([type=range]),select,textarea,#frame');if(!el||el.disabled)return;
 el.classList.remove('tap');void el.offsetWidth;el.classList.add('tap');clearTimeout(el.tapTimer);el.tapTimer=setTimeout(()=>el.classList.remove('tap'),500)},true);
// Leeres Pflichtfeld: rot wackeln statt scheinbar nichts tun
document.addEventListener('invalid',e=>{const f=e.target;f.classList.remove('miss');void f.offsetWidth;f.classList.add('miss');setTimeout(()=>f.classList.remove('miss'),900)},true);
$('#slider').addEventListener('change',()=>{if(!beat)return;const w=Math.floor((view??todayDay())/7);if(w<6)return stopHeart();if(w!==sndW){load(w);snd.play().catch(stopHeart)}});
