'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s);
const store={get(k){try{return localStorage.getItem('esof301:'+k)}catch{return null}},set(k,v){try{localStorage.setItem('esof301:'+k,v)}catch{}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');
const fold=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastL='',openCh=-1,lastCh=-1,C=[],cur=0,step=0,frame=0,timer=null,stage=null,present=false;
const seen=new Set((store.get('seen')||'').split(',').filter(Boolean));
const key=(l,i)=>l.id+'.'+i;
/* Pi labları: tamamlananları lab sayfası 'pilab-v1' altında tutar */
const labDone=()=>{try{return JSON.parse(localStorage.getItem('pilab-v1')).done||{}}catch{return{}}};
/* Simülatör ve lab sayfaları: #/dil/sim/<k> ve #/dil/lab/<1-10>; ortak kabukta, iframe içinde açılır */
const LABPAGE='pi.html',L01=()=>LANG==='tr'?0:1;let ext=null;
const EXT={sim:SIMS.map((x,i)=>({...x,i,y:'sim',h:x.k,src:()=>`sim.html?k=${x.k}&lang=${LANG}`})),lab:PILABS.map((x,i)=>({...x,i,y:'lab',h:i+1,src:()=>`${LABPAGE}?lang=${LANG}&lab=${i+1}&lock=${reqDone()?0:1}`}))};
const LABCH=COURSE.length-1,xCh=x=>x.y==='lab'?LABCH:C[cur].ch,ALLX=[...EXT.sim,...EXT.lab],xUrl=(x,l=LANG)=>`#/${l}/${x.y}/${x.h}`,xName=x=>x.y==='lab'?`Lab ${x.i+1}`:_('Simülatör','Simulator');
const xDone=x=>x.y==='lab'?!!labDone()[x.i]:seen.has('sim.'+x.k);
const count=l=>l.steps.filter((s,i)=>seen.has(key(l,i))).length;
/* Proje yolu: projeyi almak için zorunlu derslerin her adımı sesli anlatımla sonuna kadar dinlenir, sonra Pi rehberli turu bitirilir.
   Zorunlu dersler = Pi lablarının bağlı olduğu dersler (labs.js, PILABS[].l). Durum localStorage 'esof301:gate' anahtarına JSON olarak yazılır:
   {lessons:[biten,toplam],tour:bool,done:bool,at:ISO|null}. Aynı alan adındaki ders portalı (giriş, yoklama, proje seçimi) bunu okur.
   Sunucu yok: tarayıcıdaki kayıt değiştirilebilir, bu bir caydırıcıdır. */
const REQ=new Set(PILABS.map(x=>x.l)),heard=new Set((store.get('heard')||'').split(',').filter(Boolean));
const reqL=()=>C.filter(l=>REQ.has(l.id)),hl=l=>l.steps.every((s,i)=>heard.has(key(l,i))),reqDone=()=>reqL().every(hl);
const tourDone=()=>{try{return localStorage.getItem('esof301:tour-done')}catch{return null}};
const locked=()=>!ext&&REQ.has(C[cur].id)&&!heard.has(key(C[cur],step));
function gate(){const R=reqL(),n=R.filter(hl).length,all=n===R.length,td=!!tourDone(),nx=R.find(l=>!hl(l));
  try{localStorage.setItem('esof301:gate',JSON.stringify({lessons:[n,R.length],tour:td,done:all&&td,at:all&&td?tourDone():null}))}catch{}
  return`<div class="gate"><b>${_('Proje yolu','Project path')}</b><span class="${all?'ok':''}">${all?'✓':'○'} ${_('Zorunlu dersleri dinle','Listen to the required lessons')} <i class="mono">${n}/${R.length}</i></span><span class="${td?'ok':''}">${td?'✓':'○'} ${_('Pi rehberli turunu bitir','Finish the Pi guided tour')}</span>`+
    (nx?`<a href="#/${LANG}/${nx.id}/${nx.steps.findIndex((s,i)=>!heard.has(key(nx,i)))+1}">${_('Sıradaki','Next')}: ${esc(nx.title)} →</a><small>${_('Sarı noktalı dersler zorunludur. Adım, sesli anlatım sonuna kadar dinlenince tamamlanır.','Lessons with a dot are required. A step counts once its narration has played to the end.')}</small>`
     :!td?`<a href="${xUrl(EXT.lab[0])}">${_('Pi turuna git','Go to the Pi tour')} →</a>`
     :`<strong>${_('Tamamlandı. Projeni almak için ders portalına dön.','All done. Go back to the course portal to get your project.')}</strong>`)+'</div>'}
/* Sesli anlatım: tarayıcının kendi sesi (Web Speech), ses dosyası yok. Sayfa dilinde okur: adım başlığı, paragraflar,
   sonra kareler altyazılarıyla birlikte ilerler; adım bitince sonrakine geçer, dersin sonunda soruyu okuyup durur. */
const SY=window.speechSynthesis;let narr=false,talk=false,nid=0,utt=null;
const voices=()=>!SY?[]:SY.getVoices().filter(v=>v.lang.toLowerCase().startsWith(LANG));
const voice=()=>{const v=voices(),f=r=>v.find(x=>r.test(x.name+' '+x.lang));return f(/natural|neural/i)||f(/google|online|premium|enhanced/i)||f(/en[-_]US|tr[-_]TR/i)||v[0]};
const plain=s=>s.replace(/\*\*|`/g,'').replace(/\s*→\s*/g,', ').replace(/\s*·\s*/g,', ').replace(/\s*×\s*/g,_(' çarpı ',' times ')).replace(/[≈~]\s*/g,_('yaklaşık ','about ')).replace(/\s*≤\s*/g,_(' en çok ',' at most ')).replace(/\n/g,' ');
/* cümle cümle okunur: Chrome uzun tek parçayı yarıda keser */
const sent=s=>plain(s).split(/(?<=[.!?])\s+/).filter(x=>/[\p{L}\p{N}]/u.test(x));
const mute=()=>!SY||(SY.getVoices().length>0&&!voices().length);
function say(list,then,id=nid){
  if(id!==nid||!narr)return;if(!list.length)return then();
  if(mute()){utt=null;return void setTimeout(()=>say(list.slice(1),then,id),500+list[0].length*62)}
  const u=utt=new SpeechSynthesisUtterance(list[0]),v=voice();if(v)u.voice=v;u.lang=v?v.lang:LANG==='tr'?'tr-TR':'en-US';
  u.onend=()=>say(list.slice(1),then,id);
  u.onerror=e=>{if(id!==nid)return;if(e.error==='interrupted'||e.error==='canceled')return;setNarr(false);$('.cap p').textContent=_('Bu tarayıcı sesli anlatımı başlatamadı.','This browser could not start the narration.')};
  SY.speak(u);
}
function hush(){nid++;talk=false;utt=null;if(SY)SY.cancel()}
function narrate(){
  hush();const id=nid,l=C[cur],s=l.steps[step],last=step===l.steps.length-1;talk=true;show(0);
  const end=()=>{if(id!==nid)return;talk=false;if(REQ.has(l.id)&&!heard.has(key(l,step))){heard.add(key(l,step));store.set('heard',[...heard].join(','));side()}icon();if(!last)setTimeout(()=>{if(id===nid&&narr)move(1)},600)};
  const fr=i=>{if(id!==nid)return;if(i===s.frames.length)return last?say([_('Kendini dene.','Check yourself.'),...sent(l.quiz.q)],end,id):end();show(i);say(sent(s.frames[i].c),()=>fr(i+1),id)};
  say([s.t,...s.body].flatMap(sent),()=>fr(0),id);
}
function setNarr(v){
  narr=v;const b=$('.voice');if(b){b.setAttribute('aria-pressed',v);b.classList.toggle('on',v)}
  stop();if(v&&!ext){narrate();if(mute())$('.hint').textContent=_('Bu cihazda bu dilde ses yok: altyazılar aynı sürede kendiliğinden ilerler.','This device has no voice for this language: the captions advance by themselves at the same pace.')}
}
if(SY){SY.getVoices();addEventListener('pagehide',()=>SY.cancel())}

function load(lang){LANG=lang;store.set('lang',lang);document.documentElement.lang=lang;const got=new Map(LESSONS.map(f=>{const l=f();return[l.id,l]})),i=lang==='tr'?1:2;
  C=COURSE.flatMap((c,n)=>c.l.map((x,k)=>got.has(x[0])&&{...got.get(x[0]),title:x[i],ch:n,no:`${n}.${k+1}`}).filter(Boolean))}
const week=c=>c.w?`${_('Hafta','Week')} ${c.w}`:_('Derslerden önce','Before the lectures');
const chap=n=>COURSE[n].t[LANG==='tr'?0:1];
function route(){
  const x=location.hash.match(/^#\/(tr|en)\/(sim|lab)\/(\w+)$/),hit=x&&EXT[x[2]].find(e=>String(e.h)===x[3]);
  if(hit){const f=x[1]!==LANG||!C.length;if(f)load(x[1]);ext=hit;cur=Math.max(0,C.findIndex(l=>l.id===hit.l));step=0;if(f||!$('.shell'))shell();return renderExt()}
  ext=null;
  const m=location.hash.match(/^#\/(tr|en)(?:\/([\w-]+)(?:\/(\d+))?)?/);
  const lang=m?m[1]:(store.get('lang')||((navigator.language||'tr').startsWith('tr')?'tr':'en'));
  const fresh=lang!==LANG||!C.length;if(fresh)load(lang);
  let id=m&&m[2],st=m&&m[3]?+m[3]-1:0;
  if(!id){const last=(store.get('last')||'').split('/');id=last[0];st=+last[1]||0}
  cur=Math.max(0,C.findIndex(l=>l.id===id));step=Math.min(Math.max(0,st),C[cur].steps.length-1);
  if(fresh||!$('.shell'))shell();
  render();
}
const go=(l,s,lang=LANG)=>{const h=`#/${lang}/${C[l].id}/${s+1}`;if(h===location.hash)render();else location.hash=h};
function move(d){
  if(d>0&&!ext&&locked())return;
  if(ext){const n=EXT[ext.y][ext.i+d];if(ext.y==='lab'&&d<0){if(n)location.hash=xUrl(n);else go(C.length-1,C[C.length-1].steps.length-1)}else if(d<0)go(cur,C[cur].steps.length-1);else if(n)location.hash=xUrl(n);return}
  if(step+d>=0&&step+d<C[cur].steps.length)return go(cur,step+d);
  const n=cur+d;if(n===C.length)location.hash=xUrl(EXT.lab[0]);else if(n>=0)go(n,d>0?0:C[n].steps.length-1);
}
const isDark=()=>(document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark';

function shell(){
  if(stage){stage.dead=true;stage.ro.disconnect();stage.r.dispose();stage.r.forceContextLoss();stage=null}
  $('#app').innerHTML=`<div class="shell">
  <header class="top"><button class="ic menu" aria-label="${_('Ders listesi','Lesson list')}" aria-expanded="false">☰</button>
    <a class="brand" href="#/${LANG}/${C[0].id}/1"><span class="code">ESOF301</span><span class="nm">${_('İşletim Sistemleri','Operating Systems')}</span></a>
    <button class="find" aria-label="${_('Konu ara','Search topics')}"><span>${_('Konu ara','Search topics')}</span><kbd>Ctrl K</kbd></button>
    <a class="lnk" href="${xUrl(EXT.sim[0])}">${_('Simülatörler','Simulators')}</a>
    <a class="lnk" href="${xUrl(EXT.lab[0])}">Pi Lab</a>
    <div class="lang" role="group" aria-label="${_('Dil','Language')}">${['tr','en'].map(x=>`<button data-l="${x}" lang="${x}" aria-pressed="${x===LANG}">${x.toUpperCase()}</button>`).join('')}</div>
    ${`<button class="ic voice${narr?' on':''}" aria-pressed="${narr}" title="${_('Sesli anlatım','Narration')}" aria-label="${_('Sesli anlatım','Narration')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg></button>`}
    <button class="ic theme" aria-label="${_('Açık / koyu tema','Light / dark theme')}">◐</button>
    <details class="pdf"><summary class="btn">${_('PDF<span> indir</span>','<span>Download </span>PDF')}</summary><div></div></details>
    <button class="btn pres">${_('Sunum','Present')}</button></header>
  <nav class="side" aria-label="${_('Haftalar','Weeks')}"></nav>
  <main><div class="head"><p class="eyebrow"></p><h1></h1><p class="goal"></p></div>
    <section class="stagebox" aria-label="${_('3B sahne','3D scene')}"><div class="view"><canvas role="img"></canvas><span class="hint">${_('Döndürmek için sürükle, sıfırlamak için çift tıkla','Drag to rotate, double-click to reset')}</span></div>
      <div class="cap"><button class="ic play"></button><button class="ic fprev" aria-label="${_('Önceki kare','Previous frame')}">‹</button><p aria-live="polite"></p><button class="ic fnext" aria-label="${_('Sonraki kare','Next frame')}">›</button><span class="count mono"></span></div></section>
    <aside class="panel" aria-label="${_('Konu anlatımı','Explanation')}"><div class="text"></div><nav class="learn" aria-label="${_('Bu derste','In this lesson')}"></nav></aside>
    <section class="ext" hidden></section>
    <div class="bar"><p class="where"></p><ol class="dots"></ol><div class="pn"><button class="btn prev">← ${_('Geri','Back')}</button><button class="btn primary next"></button></div></div></main>
  <dialog class="search"><input type="search" placeholder="${_('Örn. kilitlenme, TLB, fork','e.g. deadlock, TLB, fork')}" aria-label="${_('Konu ara','Search topics')}"><ul></ul></dialog></div>`;
  try{stage=new Stage($('.view canvas'))}catch(e){console.warn(e);$('.view').innerHTML=`<p class="nogl">${_('Bu tarayıcıda WebGL kapalı olduğu için 3B sahne gösterilemiyor. Açıklamaları yine de adım adım izleyebilirsin.','WebGL is off in this browser, so the 3D scene cannot be shown. You can still follow the captions step by step.')}</p>`}
  document.body.classList.toggle('present',present);
  $('.menu').onclick=()=>{const o=document.body.classList.toggle('nav');$('.menu').setAttribute('aria-expanded',o)};
  $('.lang').onclick=e=>{const l=e.target.dataset.l;if(l&&l!==LANG){if(ext)location.hash=xUrl(ext,l);else go(cur,step,l)}};
  $('.theme').onclick=()=>{const t=isDark()?'light':'dark';document.documentElement.dataset.theme=t;store.set('theme',t);stage&&stage.theme();$('.ext iframe')?.contentWindow.postMessage({esof:'theme',v:t},'*')};
  $('.pres').onclick=()=>setPresent(!present);if($('.voice'))$('.voice').onclick=()=>setNarr(!narr);
  $('.prev').onclick=()=>move(-1);$('.next').onclick=()=>!ext&&locked()?(narr?narrate():setNarr(true)):move(1);
  $('.play').onclick=()=>timer||talk?stop():narr?narrate():play(true);
  $('.fprev').onclick=()=>{stop();show(frame-1)};$('.fnext').onclick=()=>{stop();show(frame+1)};
  $('.find').onclick=openSearch;
  const inp=$('.search input');inp.oninput=results;
  inp.onkeydown=e=>{if(e.key==='Enter'){const a=$('.search a');if(a){a.click();e.preventDefault()}}};
  $('.search').onclick=e=>{if(e.target===$('.search')||e.target.closest('a'))$('.search').close()};
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>stage&&stage.theme());
function pdfLinks(){const f=x=>`pdf/ESOF301-final-notu-${LANG}${x}.pdf`,c=C[cur].ch;
  $('.pdf').open=false;$('.pdf div').innerHTML=`<a download href="${f('')}"><b>${_('Final ders notu, tamamı','Final exam notes, complete')}</b><span>${_(`${COURSE.length} bölüm, ${C.length} ders, görselli`,`${COURSE.length} chapters, ${C.length} lessons, illustrated`)}</span></a><a download href="${f('-bolum-'+c)}"><b>${_('Yalnız bu bölüm','This chapter only')}</b><span>${c}. ${esc(chap(c))}</span></a>`}
document.addEventListener('click',e=>{const d=$('.pdf');if(d&&d.open&&(!d.contains(e.target)||e.target.closest('a')))d.open=false});
function setPresent(v){present=v;document.body.classList.toggle('present',v);
  if(v)document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen()}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&present)setPresent(false)});

function openSearch(){const d=$('.search');if(d.open)return;d.showModal();$('input',d).value='';results();$('input',d).focus()}
function results(){
  const q=fold($('.search input').value.trim()),hit=[];
  C.forEach(l=>l.steps.forEach((s,i)=>{const t=fold(l.title+' '+s.t),b=fold(s.body.join(' ')+s.frames.map(f=>f.c).join(' '));const sc=!q?(i?0:1):t.includes(q)?2:b.includes(q)?1:0;if(sc)hit.push([sc,l,i,s])}));
  hit.sort((a,b)=>b[0]-a[0]);const labs=q?ALLX.filter(x=>fold(xName(x)+' '+x.t[L01()]+' '+(x.g?x.g[L01()]:LANG==='tr'?x.p.replace(/<[^>]+>/g,''):'')).includes(q)):[];
  $('.search ul').innerHTML=labs.map(x=>`<li><a href="${xUrl(x)}"><b>${esc(x.t[L01()])}</b><span>${x.y==='lab'?'Raspberry Pi · ':''}${xName(x)}</span></a></li>`).join('')+(hit.slice(0,14).map(([,l,i,s])=>`<li><a href="#/${LANG}/${l.id}/${i+1}"><b>${esc(q?s.t:l.title)}</b><span>${l.no} ${esc(q?l.title:chap(l.ch))}</span></a></li>`).join('')||(labs.length?'':`<li class="none">${_('Sonuç yok.','No results.')}</li>`));
}
const SRC=()=>_('Nişantaşı Üniversitesi · Yazılım Mühendisliği. Ana kaynak: Silberschatz, Galvin, Gagne, <i>Operating System Concepts</i>. Ders biçimi, Dilum Sanjaya’nın <a href="https://os-visualized.vercel.app/" rel="noopener" target="_blank">OS Visualized</a> sitesinden esinlenmiştir.','Nişantaşı University · Software Engineering. Main text: Silberschatz, Galvin, Gagne, <i>Operating System Concepts</i>. The lesson format is inspired by <a href="https://os-visualized.vercel.app/" rel="noopener" target="_blank">OS Visualized</a> by Dilum Sanjaya.');
const grp=(h,xs)=>xs.length?`<li class="grp">${h}</li>`+xs.map(x=>`<li><a class="lab${ext===x?' on':''}"${ext===x?' aria-current="page"':''} href="${xUrl(x)}"><i>${xDone(x)?'✓':x.y==='lab'?'&gt;_':'◆'}</i><span>${x.y==='lab'?`${x.i+1}. `:''}${esc(x.t[L01()])}</span></a></li>`).join(''):'';
function side(){
  const tot=C.reduce((a,l)=>a+l.steps.length,0),dn=C.reduce((a,l)=>a+count(l),0),full=l=>count(l)===l.steps.length,pc=Math.round(dn/tot*100),ld=labDone();
  $('.side').innerHTML=`<div class="prog"><span>${C.length} ${_('ders','lessons')} · ${PILABS.filter((x,i)=>ld[i]).length}/${PILABS.length} lab</span><b class="mono">${_('%'+pc,pc+'%')}</b><i><u style="width:${pc}%"></u></i></div>`+gate()+COURSE.map((c,n)=>{
    const ls=C.map((l,i)=>[l,i]).filter(([l])=>l.ch===n);if(!ls.length)return'';
    return(n===5?`<p class="mid">${_('Hafta 8 · Ara sınav','Week 8 · Midterm')}</p>`:'')+`<section><button class="ch" data-c="${n}" aria-expanded="${n===openCh}"><span class="wk mono">${String(n).padStart(2,'0')}</span><span>${esc(chap(n))}<small>${week(c)}</small></span><span class="pg mono">${ls.filter(([l])=>full(l)).length+(n===LABCH?EXT.lab.filter(xDone).length:0)}/${ls.length+(n===LABCH?EXT.lab.length:0)}</span></button>`+
     (n===openCh?`<ul>${ls.map(([l,i])=>`<li><a href="#/${LANG}/${l.id}/1" class="${i===cur&&!ext?'on':''}${REQ.has(l.id)?hl(l)?' req hd':' req':''}"${i===cur&&!ext?' aria-current="page"':''}><i class="st ${full(l)?'full':count(l)?'half':''}"></i>${esc(l.title)}</a></li>`).join('')}${grp(_('Simülatörler','Simulators'),EXT.sim.filter(x=>ls.some(([l])=>l.id===x.l)))}${n===LABCH?grp(_('Raspberry Pi labları','Raspberry Pi labs'),EXT.lab):''}</ul>`:'')+'</section>'}).join('')+`<p class="src">${SRC()}</p>`;
  $('.side [aria-current]')?.scrollIntoView({block:'nearest'});
  $('.side').onclick=e=>{const b=e.target.closest('.ch');if(b){const n=+b.dataset.c;openCh=openCh===n?-1:n;side();$(`.ch[data-c="${n}"]`).focus()}};
}
function setExt(on){for(const q of['.stagebox','.panel'])$(q).hidden=on;$('.ext').hidden=!on;if(!on)$('.ext').innerHTML='';if(stage)stage.pause=on;$('main').classList.toggle('isext',on)}
function renderExt(){
  const x=ext,l=C[cur],t=x.t[L01()],G=EXT[x.y],ch=xCh(x);stop();if(lastCh!==ch)openCh=lastCh=ch;setExt(true);
  if(x.y==='sim'){seen.add('sim.'+x.k);store.set('seen',[...seen].join(','))}
  document.body.classList.remove('nav');$('.menu').setAttribute('aria-expanded','false');document.title=`${t} · ESOF301`;
  $('.head .eyebrow').textContent=`${_('Bölüm','Chapter')} ${ch} · ${chap(ch)} · ${x.y==='lab'?'Raspberry Pi · ':''}${xName(x)}`;$('.head h1').textContent=t;pdfLinks();
  $('.goal').innerHTML=x.g?esc(x.g[L01()]):_('Simüle edilmiş bir Raspberry Pi 4. Föydeki komutları terminalde çalıştır; tamamlanan lab kendiliğinden işaretlenir.','A simulated Raspberry Pi 4. Run the commands on the sheet in the terminal; a finished lab is ticked off by itself.')+` <a href="#/${LANG}/${l.id}/1">${_('İlgili ders','Related lesson')}: ${esc(l.title)}</a>`;
  $('.ext').innerHTML=`<iframe title="${esc(t)}" src="${x.src()}"></iframe>`;
  $('.where').innerHTML=`<span>${xName(x)} · ${x.i+1} / ${G.length}</span><b>${esc(t)}</b>`;
  $('.dots').innerHTML=G.map(o=>`<li><a href="${xUrl(o)}" class="${o===x?'on':xDone(o)?'was':''}"${o===x?' aria-current="page"':''} title="${esc(o.t[L01()])}" aria-label="${esc(o.t[L01()])}">${o.i+1}</a></li>`).join('');
  $('.next').classList.remove('lock');$('.prev').disabled=false;$('.prev').textContent='← '+(x.y==='lab'?_('Geri','Back'):_('Derse dön','Back to the lesson'));$('.next').disabled=x.i===G.length-1;$('.next').textContent=x.y==='lab'?_('Sonraki lab →','Next lab →'):_('Sonraki simülatör →','Next simulator →');
  side();$('main').scrollTop=0;
}
addEventListener('message',e=>{const f=$('.ext iframe'),d=e.data;if(!f||e.source!==f.contentWindow||!d)return;if(d.esof==='h'&&d.v>0)f.style.height=Math.min(6000,Math.ceil(d.v))+'px';else if(d.esof==='done'||d.esof==='tour-done')side()});
function render(){
  setExt(false);$('.prev').textContent='← '+_('Geri','Back');
  const l=C[cur],s=l.steps[step];stop();if(lastCh!==l.ch)openCh=lastCh=l.ch;
  seen.add(key(l,step));store.set('seen',[...seen].join(','));store.set('last',l.id+'/'+step);
  document.body.classList.remove('nav');$('.menu').setAttribute('aria-expanded','false');
  document.title=`${s.t} · ESOF301`;
  $('.head .eyebrow').textContent=`${_('Bölüm','Chapter')} ${l.ch} · ${chap(l.ch)} · ${week(COURSE[l.ch])}`;$('.head h1').textContent=l.title;pdfLinks();$('.goal').innerHTML=rich(l.goal);
  const last=step===l.steps.length-1;
  $('.text').innerHTML=`<p class="eyebrow">${_('Konu anlatımı','Explanation')} · ${_('Adım','Step')} ${step+1} / ${l.steps.length}</p><h2>${esc(s.t)}</h2>${s.body.map(p=>`<p>${rich(p)}</p>`).join('')}`+
    (last?`<div class="quiz"><h3>${_('Kendini dene','Check yourself')}</h3><p>${rich(l.quiz.q)}</p>${l.quiz.a.map((a,i)=>`<button data-i="${i}">${rich(a)}</button>`).join('')}<p class="why" role="status"></p></div>`+ALLX.filter(x=>x.l===l.id).map(x=>`<a class="trylab" href="${xUrl(x)}"><b>${x.y==='lab'?_('Raspberry Pi’de dene','Try it on the Raspberry Pi'):_('Simülatörde dene','Try it in the simulator')}${xDone(x)?' ✓':''}</b><span>${x.y==='lab'?xName(x)+': ':''}${esc(x.t[L01()])}</span></a>`).join(''):'');
  $('.text').scrollTop=0;
  $('.learn').innerHTML=`<h3>${_('Bu derste','In this lesson')}<span class="mono">${count(l)}/${l.steps.length}</span></h3><ol>${l.steps.map((x,i)=>`<li><a href="#/${LANG}/${l.id}/${i+1}" class="${i===step?'on':''}"><i class="st ${seen.has(key(l,i))?'full':''}"></i>${esc(x.t)}</a></li>`).join('')}</ol>`;
  $('.where').innerHTML=`<span>${_('Ders','Lesson')} ${cur+1} / ${C.length}</span><b>${esc(l.title)}</b>`;
  if(last)$('.quiz').onclick=e=>{const i=e.target.closest('button')?.dataset.i;if(i===undefined)return;const ok=+i===l.quiz.ok;
    document.querySelectorAll('.quiz button').forEach(b=>b.className='');e.target.closest('button').className=ok?'ok':'no';
    $('.why').innerHTML=ok?_('Doğru. ','Correct. ')+rich(l.quiz.why):_('Bu değil, bir daha düşün.','Not this one, think again.')};
  $('.dots').innerHTML=l.steps.map((x,i)=>`<li><a href="#/${LANG}/${l.id}/${i+1}" class="${i===step?'on':seen.has(key(l,i))?'was':''}"${i===step?' aria-current="step"':''} title="${esc(x.t)}" aria-label="${i+1}. ${esc(x.t)}">${i+1}${i===step?`<span>${esc(x.t)}</span>`:''}</a></li>`).join('');
  $('.prev').disabled=!cur&&!step;
  side();if(stage){stage.instant=still;stage.fit(s,lastL!==l.id)}lastL=l.id;show(0);if(narr)narrate();else if(!still)play();
}
function show(i){
  const s=C[cur].steps[step],n=s.frames.length;frame=Math.max(0,Math.min(n-1,i));const f=s.frames[frame];
  if(stage){stage.show(f);stage.cv.setAttribute('aria-label',s.t+': '+f.c)}
  $('.cap p').innerHTML=rich(f.c);$('.count').textContent=`${frame+1}/${n}`;$('.fprev').disabled=!frame;$('.fnext').disabled=frame===n-1;icon();
}
function nextBtn(){if(ext)return;const l=C[cur],last=step===l.steps.length-1,b=$('.next'),k=locked();b.disabled=k&&talk;b.classList.toggle('lock',k);
  b.textContent=k?talk?_('Dinleniyor…','Listening…'):_('▶ Dinle','▶ Listen'):last?cur<C.length-1?_('Sonraki ders →','Next lesson →'):_('Pi labları →','Pi labs →'):_('İleri →','Next →')}
function icon(){nextBtn();const on=timer||talk,e=frame===C[cur].steps[step].frames.length-1&&!on,b=$('.play');b.textContent=on?'❚❚':e?'↻':'▶';b.setAttribute('aria-label',on?_('Duraklat','Pause'):e?_('Baştan oynat','Replay'):_('Oynat','Play'))}
function play(user){
  const fr=C[cur].steps[step].frames;if(frame===fr.length-1){if(!user||fr.length<2)return icon();show(0)}
  const tick=()=>{timer=setTimeout(()=>{show(frame+1);if(frame<fr.length-1)tick();else{timer=null;icon()}},1800+fr[frame].c.length*24)};tick();icon();
}
function stop(){clearTimeout(timer);timer=null;if(talk||utt)hush();if($('.play')&&C.length)icon()}
addEventListener('hashchange',route);
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();return openSearch()}
  if($('.search')?.open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();move(1)}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();move(-1)}
  else if(ext)return;
  else if(e.key===' '&&!/BUTTON|^A$/.test(e.target.tagName)){e.preventDefault();$('.play').click()}
  else if(e.key==='Escape'){if(present)setPresent(false);document.body.classList.remove('nav')}
});
/* yazı tipleri canvas dokularına girmeden önce yüklensin; ağ yoksa 1,5 sn sonra yine de başla */
Promise.race([Promise.all(['600 20px "Bricolage Grotesque"','700 20px "Bricolage Grotesque"','500 20px "JetBrains Mono"','600 20px "JetBrains Mono"'].map(f=>document.fonts.load(f,'ığşİ'))),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(route);
})();
