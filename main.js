'use strict';
const $=id=>document.getElementById(id), panel=$('panel'), demo=!ENDPOINT;
const homes=['Mama','Papa'], icons=['—','❌','😐','🙂','😍'], labels=['Nog niet ingevuld','Lust hij niet (meer)','Onder voorwaarden','Lust hij','Lust hij heel graag'];
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
const sample=[
 ['Frietjes',4,4],['Macaroni',4,3],['Bloemkool',2,0],['Pizza Margherita',3,4],['Spaghetti',3,3],['Witloof',0,1],['Spaghetti',1,0]
].flatMap(([n,a,b],i)=>homes.map((h,j)=>[String(i)+j,n,new Date(2026,i,10),h,n,j?b:a,
 i===4?(j?'Met gemixte saus en kaas.':'Met extra kaas.'):i===6?'Geen stukjes tomaat meer.':i===2?'Alleen met witte saus.':i===3&&j?'Van de Aldi, in de microgolf.':'']).filter(r=>r[5]));
let rows=[], dishes=[], filter='Alle', busy=false;
function group(){
 const map=new Map();
 for(const [id,gid,date,home,name,score,note] of rows){
   if(!map.has(gid))map.set(gid,{gid,Mama:[],Papa:[]});
   const d=map.get(gid);
   d.name=String(name);
   d[home].unshift({id,date,score:Number(score),note:String(note)});
 }
 dishes=[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'nl'));
}
function current(d,h){return d?.[h][0]?.score||0}
function render(){
 $('filters').innerHTML=['Alle',...homes].map(h=>'<button aria-pressed="'+(filter===h)+'">'+h+'</button>').join('');
 const q=norm($('query').value);
 const visible=dishes.filter(d=>(filter==='Alle'?homes:[filter]).some(h=>current(d,h)&&(norm(d.name).includes(q)||norm(d[h][0].note).includes(q))));
 $('count').textContent=visible.length+(visible.length===1?' gerecht':' gerechten');
 $('list').innerHTML=visible.map(d=>'<button class="grid"><span>'+esc(d.name)+'</span>'+homes.map(h=>{
   const n=current(d,h),was=n===1&&d[h].some(r=>r.score>1);
   return '<span class="score" aria-label="'+h+' '+labels[n]+(was?', vroeger wel':'')+'">'+icons[n]+(was?'<sup>🕓</sup>':'')+'</span>';
 }).join('')+'</button>').join('')||'<div class="empty">'+(q||filter!=='Alle'?'Geen gerechten gevonden.':'<h2>Aan tafel!</h2><p>Wat eet Quintley graag?<br>Voeg hieronder het eerste gerecht toe.</p>')+'</div>';
 [...$('list').children].forEach((el,i)=>{if(visible[i])el.onclick=()=>details(visible[i])});
}
function openPanel(title,body){
 panel.innerHTML='<div class="flex"><h2 id="title">'+esc(title)+'</h2><button class="close" aria-label="Sluiten">×</button></div>'+body+'<p id="error" role="alert"></p>';
 panel.querySelector('.close').onclick=()=>panel.close();
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
function description(r){
 return '<p>'+icons[r.score]+' <strong>'+(r.score?labels[r.score]:'Verwijderd')+'</strong></p><p>'+esc(r.note)+'</p><small>'+new Date(r.date).toLocaleString('nl-BE',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Brussels'})+'</small>';
}
function details(d){
 openPanel(d.name,homes.map(h=>{
   const [r,...past]=d[h];
   return '<article><div class="flex"><span class="tag '+h+'">Bij '+h+'</span><button class="edit" id="'+h+'">'+(r?.score?'Bewerken':'+ Invullen')+'</button></div>'+(r?description(r):'<p>Nog niet ingevuld</p>')+(past.length?'<details><summary>Geschiedenis ('+past.length+')</summary>'+past.map(description).join('')+'</details>':'')+'</article>';
 }).join(''));
 homes.forEach(h=>$(h).onclick=()=>edit(d,h));
}
function edit(d,home=localStorage.qmHome||'Mama'){
 const old=d?.[home][0];
 let score=old?.score||3;
 openPanel(old?.score?'Gerecht bewerken':'Gerecht toevoegen',
 '<form id="form"><h3>Waar?</h3><div class="flex" id="homes"></div><label>Gerecht<input id="name" required maxlength="90" autocomplete="off" placeholder="Bijv. macaroni"></label><div id="suggest"></div>'+
 (d?'<small>De naam geldt voor beide gezinnen.</small>':'')+
 '<h3>Hoe graag lust hij dit?</h3><div id="ratings"></div><label>Opmerkingen (optioneel)<textarea id="note" rows="3" maxlength="1000" placeholder="Bijv. alleen met gemixte saus"></textarea></label><button class="primary">Opslaan</button>'+
 (old?.score?'<button type="button" class="danger" id="remove">Verwijder bij '+home+'</button>':'')+'</form>');
 $('name').value=d?.name||$('query').value.trim().slice(0,90);
 $('note').value=old?.note||'';
 function choices(){
   $('homes').innerHTML=homes.map(h=>'<button type="button" aria-pressed="'+(home===h)+'" '+(d&&home!==h?'disabled':'')+'>'+h+'</button>').join('');
   $('ratings').innerHTML=[4,3,2,1].map(n=>'<button type="button" data-score="'+n+'" aria-pressed="'+(n===score)+'">'+icons[n]+' &nbsp; '+labels[n]+'</button>').join('');
 }
 choices();
 $('homes').onclick=e=>{if(e.target.tagName==='BUTTON'){home=e.target.textContent;choices()}};
 $('ratings').onclick=e=>{if(e.target.dataset.score){score=+e.target.dataset.score;choices()}};
 function suggest(){
   const q=norm($('name').value);
   const matches=q?dishes.filter(x=>x!==d&&norm(x.name).includes(q)).slice(0,4):[];
   $('suggest').innerHTML=matches.map(x=>'<button type="button">Bekijk '+esc(x.name)+'</button>').join('');
   [...$('suggest').children].forEach((b,i)=>b.onclick=()=>details(matches[i]));
 }
 $('name').oninput=suggest;suggest();
 async function submit(remove){
   const name=remove?d.name:$('name').value.trim().replace(/\s+/g,' ');
   if(!name)return $('error').textContent='Vul een gerecht in.';
   const match=dishes.find(x=>x!==d&&norm(x.name)===norm(name));
   if(match)return $('error').textContent='Dit gerecht bestaat al. Kies het onder het naamveld om het aan te passen.';
   const entry={id:crypto.randomUUID(),gid:d?.gid||'',base:old?.id||'',home,name,score:remove?0:score,note:remove?'':$('note').value};
   if(await sync(entry)){
     localStorage.qmHome=home;
     $('query').value='';filter='Alle';render();panel.close();
   }
 }
 $('form').onsubmit=e=>{e.preventDefault();submit(false)};
 if($('remove'))$('remove').onclick=()=>{if(confirm('Verwijderen bij '+home+'? De geschiedenis blijft bewaard.'))submit(true)};
}
async function sync(entry){
 if(busy)return false;
 busy=true;
 $('status').textContent=entry?'Opslaan…':'Menu ophalen…';
 $('add').disabled=$('refresh').disabled=true;
 panel.inert=true;
 if($('error'))$('error').textContent='';
 try{
   if(demo){
     if(entry)rows.push([entry.id,entry.gid||crypto.randomUUID(),new Date(),entry.home,entry.name,entry.score,entry.note]);
     else rows=JSON.parse(localStorage.qmDemo||'null')||sample.slice();
     localStorage.qmDemo=JSON.stringify(rows);
   }else{
     const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({entry}),signal:AbortSignal.timeout(30000)});
     const data=await res.json();
     if(data.error)throw {messageNL:data.error};
     rows=data.rows;
   }
   group();render();
   $('menu').hidden=false;
   $('status').textContent=demo?'Demo · Alleen op dit toestel opgeslagen':'';
   return true;
 }catch(e){
   const msg=e.messageNL||'Geen bevestiging ontvangen. Controleer je verbinding en vernieuw de lijst.';
   $('status').textContent=msg;
   if(panel.open)$('error').textContent=msg;
   return false;
 }finally{busy=false;panel.inert=false;$('add').disabled=$('refresh').disabled=false}
}
$('options').onclick=()=>{
 openPanel('Over het menu','<article>'+[4,3,2,1,0].map(n=>'<p>'+icons[n]+' '+labels[n]+'</p>').join('')+'<p>🕓 Vroeger wel gegeten</p></article><p>Met ↻ haal je de nieuwste wijzigingen op.</p>'+(demo?'<button class="primary" id="reset">Demo herstellen</button>':''));
 if(demo)$('reset').onclick=()=>{panel.close();delete localStorage.qmDemo;sync()};
};
$('filters').onclick=e=>{if(e.target.tagName==='BUTTON'){filter=e.target.textContent;render()}};
$('refresh').onclick=()=>{sync()};
$('add').onclick=()=>edit();
$('query').oninput=render;
panel.oncancel=e=>{if(busy)e.preventDefault()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!panel.open&&!demo)sync()});
sync();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js');