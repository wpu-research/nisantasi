'use strict';
/* ESOF301 simülatörleri: sim.html?k=<anahtar>&lang=tr|en. Tek simülatör gösterir; site iframe içinde açar.
   Algoritmalar eski esof301-operating-systems.html sayfasındakilerle aynıdır. */
const Q=new URLSearchParams(location.search);
const LANG=Q.get('lang')==='en'?'en':'tr';
const _=(tr,en)=>LANG==='tr'?tr:en;
document.documentElement.lang=LANG;
/* sayı biçimi: Türkçede ondalık virgül, yüzde işareti başta */
const num=(v,d)=>_(v.toFixed(d).replace('.',','),v.toFixed(d));
const pct=v=>_('%'+v,v+'%');

/* ================= yardımcılar ================= */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888888';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const themeFns=[];const onTheme=f=>themeFns.push(f);
const fireTheme=()=>themeFns.forEach(f=>{try{f()}catch(e){console.error(e)}});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',fireTheme);
new MutationObserver(fireTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const pcol=i=>`var(--p${(i%6)+1})`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function bars(items,cur,fmt){const mx=Math.max(...items.map(i=>i.v),1e-9);
  return `<div class="bars">${items.map(i=>`<div class="bar-row${i.k===cur?' cur':''}"><span>${i.l}</span><div class="hbar"><i style="width:${(i.v/mx*100).toFixed(1)}%"></i></div><b>${fmt(i.v)}</b></div>`).join('')}</div>`;}

const pad2=n=>String(n).padStart(2,'0');
/* ================= tema ================= */
addEventListener('message',e=>{const d=e.data;if(d&&d.esof==='theme'&&(d.v==='dark'||d.v==='light'))document.documentElement.dataset.theme=d.v;});

/* ================= 3B yardımcıları: ders sahneleriyle (engine.js) aynı görünüm ================= */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
/* düz malzeme; renk bir tema değişkeninden gelir, tint kadar zemin rengine açılır */
const shade=(key,tint=0)=>new THREE.Color(tok(key)).lerp(new THREE.Color(tok('--surface')),tint);
const edgeOf=c=>c.clone().lerp(new THREE.Color(tok('--dark')),.62);
function keyedMat(key,tint=0){const m=new THREE.MeshLambertMaterial({color:shade(key,tint)});m.userData={key,tint};return m;}
function solid(geo,key,tint=0){
  const m=new THREE.Mesh(geo,keyedMat(key,tint));m.castShadow=m.receiveShadow=true;
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo,32),new THREE.LineBasicMaterial({color:edgeOf(m.material.color),transparent:true,opacity:.9}));
  m.add(e);m.userData.edge=e;return m;
}
function paintMesh(m,key,tint=0){m.material.userData={key,tint};m.material.color.copy(shade(key,tint));if(m.userData.edge)m.userData.edge.material.color.copy(edgeOf(m.material.color));}
function recolorTree(obj){obj.traverse(o=>{const u=o.isMesh&&o.material.userData;if(u&&u.key)paintMesh(o,u.key,u.tint);});}
/* az, el: kamera açısı (derece) · hw, hh: görünmesi gereken yarı genişlik ve yükseklik · floor: zemin yüksekliği */
function Stage(host,{az=36,el=36,target=[0,0,0],hw=4,hh=3,floor=0}={}){
  const fail=(tr,en)=>{host.insertAdjacentHTML('beforeend',`<p class="nogl">${_(tr,en)}</p>`);return null;};
  if(typeof THREE==='undefined')return fail('3B kitaplığı yüklenemedi. Sayfayı yenile.','The 3D library did not load. Reload the page.');
  let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){return fail('Bu tarayıcıda WebGL kapalı olduğu için 3B sahne gösterilemiyor.','This 3D view needs WebGL, which is turned off in this browser.');}
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  host.prepend(r.domElement);
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);
  const a=az*Math.PI/180,e=el*Math.PI/180,t=V3(...target);
  cam.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(60).add(t);cam.lookAt(t);
  const sun=new THREE.DirectionalLight(0xffffff,.42);sun.position.set(-7,22,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=5;sun.shadow.bias=-.0012;
  const sc=sun.shadow.camera;sc.left=sc.bottom=-7;sc.right=sc.top=7;sc.far=60;
  scene.add(new THREE.HemisphereLight(0xffffff,0xcfd6df,.72),sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.16}));ground.rotation.x=-Math.PI/2;ground.position.y=floor;ground.receiveShadow=true;scene.add(ground);
  let grid=null;
  const mkGrid=()=>{if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose();}const c=new THREE.Color(tok('--line'));grid=new THREE.GridHelper(60,40,c,c);grid.material.transparent=true;grid.material.opacity=.32;grid.position.y=floor-.01;scene.add(grid);};
  mkGrid();onTheme(mkGrid);
  const st={r,scene,cam,host,vis:false,update:null,lastDrag:-1e9,w:0,h:0};
  const fit=()=>{const cv=r.domElement,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;st.w=w;st.h=h;r.setSize(w,h,false);const asp=w/h,H=Math.max(hh,hw/asp);cam.left=-H*asp;cam.right=H*asp;cam.top=H;cam.bottom=-H;cam.updateProjectionMatrix();};
  new ResizeObserver(fit).observe(r.domElement);fit();
  new IntersectionObserver(es=>{st.vis=es[es.length-1].isIntersecting;}).observe(host);
  let last=performance.now();
  const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!st.vis||!st.w)return;if(st.update)st.update(dt);r.render(scene,cam);};
  requestAnimationFrame(loop);
  return st;
}
function project(st,v){const p=v.clone().project(st.cam);return{x:(p.x+1)/2*st.w,y:(1-p.y)/2*st.h};}
function dragRotate(st,group){
  const c=st.r.domElement;let down=false,lx=0;
  c.addEventListener('pointerdown',e=>{down=true;lx=e.clientX;st.lastDrag=performance.now();});
  addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-lx;lx=e.clientX;group.rotation.y+=dx*.009;st.lastDrag=performance.now();});
  addEventListener('pointerup',()=>{down=false});addEventListener('pointercancel',()=>{down=false});
}

/* ================= PROCESS STATES ================= */
function initProc(el){
  const body=el;
  body.innerHTML=`<div class="controls">
    <button class="btn" data-a="create" type="button">${_('+ Yeni süreç','+ New process')}</button>
    <button class="btn" data-a="admit" type="button">${_('Kabul et','Admit')}</button>
    <button class="btn" data-a="dispatch" type="button">${_('Dağıt','Dispatch')}</button>
    <button class="btn" data-a="timer" type="button">${_('Zamanlayıcı kesmesi','Timer interrupt')}</button>
    <button class="btn" data-a="io" type="button">${_('G/Ç iste','Request I/O')}</button>
    <button class="btn" data-a="iodone" type="button">${_('G/Ç bitti','I/O complete')}</button>
    <button class="btn" data-a="exit" type="button">exit()</button>
    <button class="btn primary" data-a="auto" type="button">${_('Otomatik çalıştır','Auto-run')}</button></div>
  <div class="scroll-x"><svg viewBox="0 0 780 340" style="width:100%;min-width:560px;display:block" role="img" aria-label="${_('Beş durumlu süreç modeli','Five-state process model')}"></svg></div>
  <div class="split"><div class="box"><h4>${_('Süreç denetim blokları (PCB)','Process control blocks')}</h4><div class="scroll-x"><table class="t"><thead><tr><th>PID</th><th>${_('Durum','State')}</th><th>${_('Program sayacı','Program counter')}</th><th>${_('CPU tıkı','CPU ticks')}</th><th>${_('G/Ç isteği','I/O requests')}</th></tr></thead><tbody class="pcb"></tbody></table></div></div>
  <div class="box"><h4>${_('Çekirdek olayları','Kernel events')}</h4><div class="stats" style="margin-bottom:10px"><div class="stat"><b class="ctx">0</b><span>${_('bağlam değiştirme','context switches')}</span></div><div class="stat"><b class="alive">0</b><span>${_('yaşayan süreç','live processes')}</span></div></div><ol class="log"></ol></div></div>`;
  const svg=$('svg',body);
  const N={new:{x:90,y:60,l:_('Yeni','New')},ready:{x:250,y:176,l:_('Hazır','Ready')},run:{x:530,y:176,l:_('Çalışıyor','Running')},wait:{x:390,y:290,l:_('Bekliyor','Waiting')},term:{x:690,y:60,l:_('Sonlandı','Terminated')}};
  const E={admit:{d:'M150 98 L212 138',x:190,y:110,l:_('kabul','admitted'),a:'start'},dispatch:{d:'M335 160 L445 160',x:390,y:151,l:_('dağıtım','scheduler dispatch'),a:'middle'},
    timer:{d:'M445 192 L335 192',x:390,y:209,l:_('kesme','interrupt'),a:'middle'},io:{d:'M482 214 L442 252',x:476,y:242,l:_('G/Ç ya da olay bekle','I/O or event wait'),a:'start'},
    iodone:{d:'M338 252 L298 214',x:304,y:242,l:_('G/Ç ya da olay bitti','I/O or event completion'),a:'end'},exit:{d:'M580 138 L640 98',x:620,y:126,l:_('çıkış','exit'),a:'start'}};
  let s=`<defs><marker id="pm-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ah"/></marker><marker id="pm-ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="ah-on"/></marker></defs>`;
  for(const k in N){const n=N[k];s+=`<g class="pnode"><rect x="${n.x-85}" y="${n.y-38}" width="170" height="76" rx="12"/><text x="${n.x}" y="${n.y-18}">${n.l}</text></g>`;}
  for(const k in E){const e=E[k];s+=`<g class="edge" data-e="${k}"><path d="${e.d}" marker-end="url(#pm-ah)"/><text x="${e.x}" y="${e.y}" text-anchor="${e.a}">${e.l}</text></g>`;}
  s+='<g class="toks"></g>';svg.innerHTML=s;
  const tg=$('.toks',svg),logEl=$('.log',body),pcb=$('.pcb',body);
  let procs=[],nextPid=1,seq=0,ctx=0,clock=0,auto=null;
  const first=st=>procs.filter(p=>p.st===st).sort((a,b)=>a.seq-b.seq)[0];
  const alive=()=>procs.filter(p=>p.st!=='term').length;
  function layout(){for(const k in N){procs.filter(p=>p.st===k).sort((a,b)=>a.seq-b.seq).forEach((p,i)=>{const x=N[k].x-65+(i%6)*26,y=N[k].y+6+Math.floor(i/6)*24;p.g.style.transform=`translate(${x}px,${y}px)`;p.g.setAttribute('class','tok s-'+k);});}}
  function flashEdge(k){const g=$(`.edge[data-e="${k}"]`,svg);if(!g)return;g.classList.add('on');$('path',g).setAttribute('marker-end','url(#pm-ah2)');clearTimeout(g._t);g._t=setTimeout(()=>{g.classList.remove('on');$('path',g).setAttribute('marker-end','url(#pm-ah)')},900);}
  function log(t){const li=document.createElement('li');li.textContent=`t=${pad2(clock)}  ${t}`;logEl.prepend(li);while(logEl.children.length>7)logEl.lastChild.remove();}
  function table(){pcb.innerHTML=procs.filter(p=>p.st!=='term'||p.recent).map(p=>`<tr${p.st==='run'?' class="hl"':''}><td class="n">P${p.pid}</td><td><span class="chip c-${p.st}">${N[p.st].l}</span></td><td class="n">0x${p.pc.toString(16).toUpperCase().padStart(5,'0')}</td><td class="n">${p.cpu}</td><td class="n">${p.io}</td></tr>`).join('');$('.ctx',body).textContent=ctx;$('.alive',body).textContent=alive();}
  function move(p,to,edge,why){const from=p.st;p.st=to;p.seq=++seq;flashEdge(edge);log(`P${p.pid}: ${N[from].l} → ${N[to].l}${why?' ('+why+')':''}`);refresh();}
  function refresh(){layout();table();buttons();}
  function mk(p){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=`<circle r="11"/><text>P${p.pid}</text>`;tg.appendChild(g);p.g=g;}
  const act={
    create(){if(alive()>=10)return;const p={pid:nextPid++,st:'new',seq:++seq,pc:0x04000+Math.floor(Math.random()*512)*4,cpu:0,io:0};mk(p);procs.push(p);log(_(`P${p.pid} fork() ile oluşturuldu`,`P${p.pid} created by fork()`));refresh();},
    admit(){const p=first('new');p&&move(p,'ready','admit',_('hazır kuyruğuna alındı','admitted to ready queue'));},
    dispatch(){if(first('run'))return;const p=first('ready');if(p){ctx++;move(p,'run','dispatch',_('bağlam değiştirme, PCB yüklendi','context switch, PCB loaded'));}},
    timer(){const p=first('run');p&&move(p,'ready','timer',_('zaman dilimi doldu, PCB kaydedildi','quantum expired, PCB saved'));},
    io(){const p=first('run');if(p){p.io++;move(p,'wait','io',_('disk okuması bekleniyor','blocked on disk read'));}},
    iodone(){const p=first('wait');p&&move(p,'ready','iodone',_('aygıttan kesme geldi','interrupt from device'));},
    exit(){const p=first('run');if(p){p.recent=true;move(p,'term','exit',_('kaynaklar bırakıldı','resources released'));setTimeout(()=>{p.recent=false;table();},3000);const t=procs.filter(q=>q.st==='term');if(t.length>4){const o=t.sort((a,b)=>a.seq-b.seq)[0];o.g.remove();procs=procs.filter(q=>q!==o);refresh();}}}
  };
  const can={create:()=>alive()<10,admit:()=>!!first('new'),dispatch:()=>!first('run')&&!!first('ready'),timer:()=>!!first('run'),io:()=>!!first('run'),iodone:()=>!!first('wait'),exit:()=>!!first('run')};
  function buttons(){$$('[data-a]',body).forEach(b=>{const a=b.dataset.a;if(can[a])b.disabled=!can[a]();});}
  body.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='auto'){if(auto){clearInterval(auto);auto=null;b.textContent=_('Otomatik çalıştır','Auto-run');}else{auto=setInterval(autoStep,950);b.textContent=_('Otomatiği duraklat','Pause auto-run');}return;}
    act[a]();});
  function autoStep(){
    const r=first('run');
    const w={dispatch:6,admit:4,create:alive()<5?3:0,timer:r&&r.cpu>2?3:0,io:r&&r.cpu>1?2:0,iodone:2,exit:r&&r.cpu>5?1.2:0};
    const opts=Object.keys(w).filter(k=>w[k]>0&&can[k]());if(!opts.length)return;
    let tot=opts.reduce((a,k)=>a+w[k],0),x=Math.random()*tot;for(const k of opts){x-=w[k];if(x<=0){act[k]();return;}}
  }
  setInterval(()=>{clock++;const r=first('run');if(r){r.cpu++;r.pc+=4*(1+Math.floor(Math.random()*6));table();}},500);
  for(let i=0;i<4;i++)act.create();act.admit();act.admit();act.admit();act.dispatch();
}

/* ================= AMDAHL ================= */
function initAmdahl(el){
  const body=el;
  body.innerHTML=`<div class="controls">
    <span class="pair"><label class="ctl" for="am-p">${_('Paralel oran','Parallel fraction')} <b class="mono pv" style="color:var(--ink);min-width:3.5ch">${pct(80)}</b></label><input id="am-p" type="range" min="0" max="99" value="80"></span>
    <span class="pair"><label class="ctl" for="am-n">${_('Çekirdek','Cores')} <b class="mono nv" style="color:var(--ink);min-width:2.5ch">8</b></label><input id="am-n" type="range" min="1" max="64" value="8"></span></div>
  <div class="stats"><div class="stat"><b class="sp">–</b><span>${_('N çekirdekte hızlanma','speedup on N cores')}</span></div><div class="stat"><b class="ef">–</b><span>${_('verim (hızlanma ÷ N)','efficiency (speedup ÷ N)')}</span></div><div class="stat"><b class="cl">–</b><span>${_('sonsuz çekirdekle tavan','ceiling with infinite cores')}</span></div></div>
  <div class="split"><div class="box"><h4>${_('Çekirdek sayısına göre hızlanma','Speedup vs number of cores')}</h4><svg viewBox="0 0 600 306" style="width:100%;display:block" role="img" aria-label="${_('Amdahl hızlanma grafiği','Amdahl speedup chart')}"></svg></div>
  <div class="box"><h4>${_('Çalışma süresi','Execution time')}</h4><div class="tl"></div><h4 style="margin-top:14px">${_('Çekirdek kullanımı','Core utilization')}</h4><div class="cores" style="display:flex;flex-wrap:wrap;gap:3px"></div><p class="note" style="margin-top:14px">${_('Hızlanma = 1 / ((1 − P) + P / N). Küçük bir sıralı kısım bile kazancı sınırlar: P = %95 iken bin çekirdek 20 kattan az hız verir.','Speedup = 1 / ((1 − P) + P / N). Even a small serial part caps the gain: with P = 95%, a thousand cores give less than 20×.')}</p></div></div>`;
  const sv=$('svg',body),ip=$('#am-p',body),inn=$('#am-n',body);
  const Sp=(p,n)=>1/((1-p)+p/n);
  function draw(){
    const p=ip.value/100,n=+inn.value;$('.pv',body).textContent=pct(ip.value);$('.nv',body).textContent=n;
    const s=Sp(p,n);$('.sp',body).textContent=num(s,2)+'×';$('.ef',body).textContent=pct(Math.round(s/n*100));$('.cl',body).textContent=p>=1?'∞':num(1/(1-p),1)+'×';
    const W=600,H=306,m={l:44,r:48,t:14,b:42},top=Sp(p,64)*1.08;const ymax=[4,8,12,16,24,32,48,64].find(v=>v>=top)||64;
    const X=c=>m.l+(c-1)/63*(W-m.l-m.r),Y=v=>H-m.b-v/ymax*(H-m.t-m.b);
    const curve=pp=>Array.from({length:64},(x,i)=>`${X(i+1).toFixed(1)},${Y(Sp(pp,i+1)).toFixed(1)}`).join(' ');
    let g=`<defs><clipPath id="am-clip"><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}"/></clipPath></defs>`;
    for(let i=0;i<=4;i++){const v=ymax/4*i;g+=`<line class="ax" x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" ${i?'stroke-dasharray="2 4"':''}/><text class="axt" x="${m.l-6}" y="${Y(v)+4}" text-anchor="end">${v}×</text>`;}
    [1,8,16,32,48,64].forEach(c=>g+=`<text class="axt" x="${X(c)}" y="${H-m.b+16}" text-anchor="middle">${c}</text>`);
    g+=`<text class="axt" x="${(W+m.l-m.r)/2}" y="${H-4}" text-anchor="middle">${_('çekirdek sayısı (N)','cores (N)')}</text>`;
    g+=`<g clip-path="url(#am-clip)"><line x1="${X(1)}" y1="${Y(1)}" x2="${X(64)}" y2="${Y(64)}" stroke="var(--muted)" stroke-dasharray="5 5"/>`;
    [.5,.75,.9,.95].forEach(pp=>{g+=`<polyline points="${curve(pp)}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`;});
    g+=`<polyline points="${curve(p)}" fill="none" stroke="var(--accent)" stroke-width="3"/></g>`;
    [.5,.75,.9,.95].forEach(pp=>{const y=Y(Sp(pp,64));if(y>m.t+6)g+=`<text class="axt" x="${W-m.r+4}" y="${y+4}">${pct(pp*100)}</text>`;});
    g+=`<circle cx="${X(n)}" cy="${Y(s)}" r="6" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/><text x="${clamp(X(n),m.l+30,W-m.r-30)}" y="${Y(s)-12}" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-weight:600">${num(s,2)}×</text>`;
    g+=`<text class="axt" x="${X(18)}" y="${Math.max(m.t+12,Y(Math.min(ymax*.92,18)))}" >${_('ideal (doğrusal)','ideal (linear)')}</text>`;
    sv.innerHTML=g;
    const tn=(1-p)+p/n;
    $('.tl',body).innerHTML=`<div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
      <div><span class="mono muted">${_('1 çekirdek · T₁ = 1,00','1 core · T₁ = 1.00')}</span><div style="display:flex;height:18px;border-radius:4px;overflow:hidden;margin-top:3px"><i style="width:${(1-p)*100}%;background:var(--warn)"></i><i style="width:${p*100}%;background:var(--info)"></i></div></div>
      <div><span class="mono muted">${n} ${_('çekirdek','cores')} · T<sub>N</sub> = ${num(tn,2)}</span><div style="display:flex;height:18px;border-radius:4px;overflow:hidden;margin-top:3px"><i style="width:${(1-p)*100}%;background:var(--warn)"></i><i style="width:${p/n*100}%;background:var(--info)"></i></div></div>
      <div class="bitlab"><span><i style="background:var(--warn)"></i>${_('sıralı kısım','serial part')}</span><span><i style="background:var(--info)"></i>${_('paralel kısım','parallel part')}</span></div></div>`;
    const u0=1,ui=(p/n)/tn;
    $('.cores',body).innerHTML=Array.from({length:n},(x,i)=>{const u=i===0?u0:ui;return `<span class="core" title="${_(`çekirdek ${i}: %${Math.round(u*100)} meşgul`,`core ${i}: ${Math.round(u*100)}% busy`)}"><i style="height:${u*100}%"></i></span>`}).join('');
  }
  ip.addEventListener('input',draw);inn.addEventListener('input',draw);draw();onTheme(draw);
}

/* ================= CPU SCHEDULING ================= */
const ALGS={FCFS:'FCFS',SJF:_('SJF (kesintisiz)','SJF (non-preemptive)'),SRTF:_('SRTF (kesintili SJF)','SRTF (preemptive SJF)'),PRI:_('Öncelik (kesintisiz)','Priority (non-preemptive)'),PRIP:_('Öncelik (kesintili)','Priority (preemptive)'),RR:'Round Robin'};const SHORT={FCFS:'FCFS',SJF:_('SJF (kesintisiz)','SJF (NP)'),SRTF:'SRTF',PRI:_('Öncelik (kesintisiz)','Priority (NP)'),PRIP:_('Öncelik (kesintili)','Priority (P)')};
function runSched(list,alg,q){
  const ps=list.map((p,i)=>({...p,i,rem:p.burst,start:-1,end:-1}));const n=ps.length,tl=[];let t=0,done=0,cur=null,g=0;
  if(alg==='RR'){
    const ord=[...ps].sort((a,b)=>a.arr-b.arr||a.i-b.i);let k=0,rq=[],ql=0;const pull=()=>{while(k<n&&ord[k].arr<=t)rq.push(ord[k++]);};
    while(done<n&&g++<5000){pull();if(!cur&&rq.length){cur=rq.shift();ql=q;}if(!cur){tl.push(null);t++;continue;}
      if(cur.start<0)cur.start=t;tl.push(cur.i);cur.rem--;ql--;t++;pull();
      if(!cur.rem){cur.end=t;done++;cur=null;}else if(!ql){rq.push(cur);cur=null;}}
  }else{
    const key={FCFS:p=>[p.arr],SJF:p=>[p.burst,p.arr],SRTF:p=>[p.rem,p.arr],PRI:p=>[p.prio,p.arr],PRIP:p=>[p.prio,p.arr]}[alg];
    const pre=alg==='SRTF'||alg==='PRIP';
    const cmp=(a,b)=>{const x=key(a),y=key(b);for(let j=0;j<x.length;j++)if(x[j]!==y[j])return x[j]-y[j];return a.i-b.i;};
    while(done<n&&g++<5000){
      const ready=ps.filter(p=>p.arr<=t&&p.rem>0);if(!ready.length){tl.push(null);t++;continue;}
      ready.sort(cmp);
      if(!cur)cur=ready[0];else if(pre&&ready[0]!==cur&&key(ready[0])[0]<key(cur)[0])cur=ready[0];
      if(cur.start<0)cur.start=t;tl.push(cur.i);cur.rem--;t++;if(!cur.rem){cur.end=t;done++;cur=null;}
    }
  }
  const segs=[];tl.forEach((v,j)=>{const s=segs[segs.length-1];if(s&&s.v===v)s.e=j+1;else segs.push({v,s:j,e:j+1});});
  const rows=ps.map(p=>({...p,tat:p.end-p.arr,wt:p.end-p.arr-p.burst,rt:p.start-p.arr}));
  const avg=k=>rows.reduce((a,r)=>a+r[k],0)/n;
  return{segs,rows,T:tl.length,awt:avg('wt'),atat:avg('tat'),art:avg('rt'),sw:segs.filter(s=>s.v!==null).length-1};
}
function initSched(el){
  const body=el;
  let procs=[{arr:0,burst:8,prio:3},{arr:1,burst:4,prio:1},{arr:2,burst:9,prio:4},{arr:3,burst:5,prio:2}];
  body.innerHTML=`<div class="split"><div class="box"><h4>${_('İş yükü','Workload')}</h4><div class="scroll-x"><table class="t"><thead><tr><th>${_('Süreç','Process')}</th><th>${_('Geliş','Arrival')}</th><th>${_('Patlama','Burst')}</th><th>${_('Öncelik','Priority')}</th><th></th></tr></thead><tbody class="ed"></tbody></table></div>
    <div class="controls" style="margin-top:10px"><button class="btn sm" data-x="add" type="button">${_('+ Süreç ekle','+ Add process')}</button><button class="btn sm" data-x="preset" type="button">${_('Ders kitabı örneği','Textbook example')}</button><span class="muted" style="font-size:12px">${_('Küçük sayı = yüksek öncelik','Lower number = higher priority')}</span></div></div>
    <div class="box"><h4>${_('Algoritma','Algorithm')}</h4><div class="controls"><select id="sc-alg" aria-label="${_('Algoritma','Algorithm')}">${Object.entries(ALGS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
    <label class="ctl qwrap" for="sc-q">${_('Zaman dilimi','Quantum')} <input id="sc-q" type="number" min="1" max="20" value="2"></label><button class="btn primary" data-x="run" type="button">${_('Çizelgeyi çalıştır','Run schedule')}</button></div>
    <div class="stats" style="margin-top:14px"><div class="stat"><b class="awt">–</b><span>${_('ort. bekleme','avg waiting')}</span></div><div class="stat"><b class="atat">–</b><span>${_('ort. dönüş','avg turnaround')}</span></div><div class="stat"><b class="art">–</b><span>${_('ort. yanıt','avg response')}</span></div><div class="stat"><b class="sw">–</b><span>${_('bağlam değiştirme','context switches')}</span></div></div></div></div>
  <div class="box"><h4>${_('Gantt çizelgesi','Gantt chart')}</h4><div class="scroll-x"><div class="gwrap"><div class="gantt"></div><div class="ticks"></div></div></div></div>
  <div class="split"><div class="box"><h4>${_('Süreç başına ölçüler','Per-process metrics')}</h4><div class="scroll-x"><table class="t"><thead><tr><th>${_('Süreç','Process')}</th><th>${_('Başlangıç','Start')}</th><th>${_('Bitiş','Completion')}</th><th>${_('Dönüş','Turnaround')}</th><th>${_('Bekleme','Waiting')}</th><th>${_('Yanıt','Response')}</th></tr></thead><tbody class="mt"></tbody></table></div><p class="muted" style="font-size:12px;margin-top:8px">${_('Dönüş = bitiş − geliş · Bekleme = dönüş − patlama · Yanıt = ilk çalışma − geliş','Turnaround = completion − arrival · Waiting = turnaround − burst · Response = first run − arrival')}</p></div>
  <div class="box"><h4>${_('Ortalama bekleme süresi, bütün algoritmalar','Average waiting time, all algorithms')}</h4><div class="cmp"></div></div></div>`;
  const ed=$('.ed',body),alg=$('#sc-alg',body),qi=$('#sc-q',body);
  function editor(){ed.innerHTML=procs.map((p,i)=>`<tr><td class="n"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${pcol(i)};margin-right:6px"></span>P${i+1}</td>
    <td><input type="number" aria-label="${_('Geliş','Arrival')} P${i+1}" min="0" max="50" id="sc-a${i}" data-i="${i}" data-f="arr" value="${p.arr}"></td><td><input type="number" aria-label="${_('Patlama','Burst')} P${i+1}" min="1" max="30" id="sc-b${i}" data-i="${i}" data-f="burst" value="${p.burst}"></td><td><input type="number" aria-label="${_('Öncelik','Priority')} P${i+1}" min="0" max="9" id="sc-p${i}" data-i="${i}" data-f="prio" value="${p.prio}"></td>
    <td><button class="btn sm" data-rm="${i}" type="button" ${procs.length<2?'disabled':''} aria-label="${_(`P${i+1} sürecini sil`,`Remove P${i+1}`)}">✕</button></td></tr>`).join('');
    $('[data-x=add]',body).disabled=procs.length>=6;}
  ed.addEventListener('input',e=>{const t=e.target;if(!t.dataset.f)return;const lim={arr:[0,50],burst:[1,30],prio:[0,9]}[t.dataset.f];const v=parseInt(t.value,10);if(isNaN(v))return;procs[+t.dataset.i][t.dataset.f]=clamp(v,...lim);compute(false);});
  ed.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){procs.splice(+b.dataset.rm,1);editor();compute(false);}});
  body.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;
    if(x.dataset.x==='add'&&procs.length<6){const last=procs[procs.length-1];procs.push({arr:last?last.arr+2:0,burst:3+Math.floor(Math.random()*6),prio:Math.floor(Math.random()*6)});editor();compute(false);}
    if(x.dataset.x==='preset'){procs=[{arr:0,burst:8,prio:3},{arr:1,burst:4,prio:1},{arr:2,burst:9,prio:4},{arr:3,burst:5,prio:2}];editor();compute(true);}
    if(x.dataset.x==='run')compute(true);});
  alg.addEventListener('change',()=>compute(true));qi.addEventListener('input',()=>compute(false));
  let anim=null;
  function compute(animate){
    $('.qwrap',body).hidden=alg.value!=='RR';
    const q=clamp(parseInt(qi.value,10)||2,1,20);const R=runSched(procs,alg.value,q);
    $('.awt',body).textContent=num(R.awt,2);$('.atat',body).textContent=num(R.atat,2);$('.art',body).textContent=num(R.art,2);$('.sw',body).textContent=Math.max(0,R.sw);
    const G=$('.gantt',body);
    G.innerHTML=R.segs.map(s=>s.v===null?`<div class="gseg idle" style="flex:${s.e-s.s}" title="${_('boş','idle')} ${s.s}–${s.e}">${_('boş','idle')}</div>`:`<div class="gseg" style="flex:${s.e-s.s};background:${pcol(s.v)}" title="P${s.v+1}: ${s.s}–${s.e}">P${s.v+1}</div>`).join('')+'<div class="gcover"></div>';
    const tks=[...new Set([0,...R.segs.map(s=>s.e)])];
    $('.ticks',body).innerHTML=tks.map(t=>`<span style="left:${t/R.T*100}%">${t}</span>`).join('');
    $('.mt',body).innerHTML=R.rows.map(r=>`<tr><td class="n"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${pcol(r.i)};margin-right:6px"></span>P${r.i+1}</td><td class="n">${r.start}</td><td class="n">${r.end}</td><td class="n">${r.tat}</td><td class="n">${r.wt}</td><td class="n">${r.rt}</td></tr>`).join('');
    const items=Object.keys(ALGS).map(k=>({k,l:k==='RR'?`RR (q=${q})`:SHORT[k],v:runSched(procs,k,q).awt}));
    $('.cmp',body).innerHTML=bars(items,alg.value,v=>num(v,2));
    const cover=$('.gcover',G);cancelAnimationFrame(anim);
    if(!animate||reduceMotion){cover.hidden=true;return;}
    const dur=Math.min(3500,R.T*140),t0=performance.now();
    const step=t=>{const k=Math.min(1,(t-t0)/dur);cover.style.width=(1-k)*100+'%';if(k<1)anim=requestAnimationFrame(step);else cover.hidden=true;};
    anim=requestAnimationFrame(step);
  }
  editor();compute(false);
}

/* ================= BOUNDED BUFFER ================= */
function initPC(el){
  const body=el;const NS=5;
  body.innerHTML=`<div class="controls"><select id="pc-mode" aria-label="${_('Eşzamanlama','Synchronization')}"><option value="sync">${_('Semaforlarla (doğru)','With semaphores (correct)')}</option><option value="race">${_('Eşzamanlama yok (yarış)','No synchronization (race)')}</option></select>
    <button class="btn primary" data-x="go" type="button">${_('Duraklat','Pause')}</button><button class="btn" data-x="reset" type="button">${_('Sıfırla','Reset')}</button>
    <span class="pair"><label class="ctl" for="pc-ps">${_('Üretici hızı','Producer speed')}</label><input id="pc-ps" type="range" min="1" max="8" value="6"></span><span class="pair"><label class="ctl" for="pc-cs">${_('Tüketici hızı','Consumer speed')}</label><input id="pc-cs" type="range" min="1" max="8" value="4"></span></div>
  <div class="pc-row"><div class="actor"><b>${_('Üretici','Producer')}</b><span class="chip pst">–</span><span class="mono muted pnow" style="font-size:12px">–</span></div>
    <div style="padding-bottom:18px"><div class="buf"></div></div>
    <div class="actor"><b>${_('Tüketici','Consumer')}</b><span class="chip cst">–</span><span class="mono muted cnow" style="font-size:12px">–</span></div></div>
  <div class="sems"><span class="sem">empty<b class="s-e">5</b></span><span class="sem">full<b class="s-f">0</b></span><span class="sem">mutex<b class="s-m">1</b></span></div>
  <div class="stats"><div class="stat"><b class="k-p">0</b><span>${_('üretilen','produced')}</span></div><div class="stat"><b class="k-c">0</b><span>${_('tüketilen','consumed')}</span></div><div class="stat"><b class="k-b">0</b><span>${_('bloklanma sayısı','times a thread blocked')}</span></div><div class="stat"><b class="k-l" style="color:var(--bad)">0</b><span>${_('üzerine yazılan (kayıp) öğe','items overwritten (lost)')}</span></div><div class="stat"><b class="k-g" style="color:var(--bad)">0</b><span>${_('okunan boş yuva','empty slots read')}</span></div></div>
  <div class="split"><div><h4 class="eyebrow" style="margin:0 0 6px">${_('Üretici','Producer')}</h4><pre class="src pcode"></pre></div><div><h4 class="eyebrow" style="margin:0 0 6px">${_('Tüketici','Consumer')}</h4><pre class="src ccode"></pre></div></div>
  <p class="note msg"></p>`;
  const PL=['while (true) {','  item = produce_item();','  wait(empty);','  wait(mutex);','  buffer[in] = item; in = (in + 1) % 5;','  signal(mutex);','  signal(full);','}'];
  const CL=['while (true) {','  wait(full);','  wait(mutex);','  item = buffer[out]; out = (out + 1) % 5;','  signal(mutex);','  signal(empty);','  consume_item(item);','}'];
  const SEM=new Set(['  wait(empty);','  wait(mutex);','  signal(mutex);','  signal(full);','  wait(full);','  signal(empty);']);
  const code=(lines,on,race)=>lines.map((l,i)=>`<span class="ln${i===on?' on':''}${race&&SEM.has(l)?' off':''}">${l.replace(/</g,'&lt;')||' '}</span>`).join('');
  let S,timer=null,running=true;
  const mode=$('#pc-mode',body);
  function reset(){S={buf:Array(NS).fill(null),inn:0,out:0,empty:NS,full:0,item:0,tk:0,pW:false,cW:false,pLine:1,cLine:1,pst:'producing',cst:'idle',k:{p:0,c:0,b:0,l:0,g:0},bad:-1,last:''};render();}
  function produce(){
    const race=mode.value==='race';
    if(!S.pW){S.item++;S.pW=true;}
    if(!race&&S.empty===0){if(S.pst!=='blocked')S.k.b++;S.pst='blocked';S.pLine=2;S.race=false;S.last=_(`Üretici wait(empty) üzerinde bloklandı: tampon dolu, ${S.item} numaralı öğe bekliyor.`,`Producer blocked on wait(empty): buffer full, item ${S.item} waits.`);return;}
    if(race&&S.buf[S.inn]!==null){S.k.l++;S.bad=S.inn;S.race=true;S.last=_(`Yarış: ${S.inn} numaralı yuvadaki ${S.buf[S.inn]} numaralı öğenin üzerine, okunmadan ${S.item} numaralı öğe yazıldı.`,`Race: item ${S.buf[S.inn]} in slot ${S.inn} was overwritten by item ${S.item} before anyone read it.`);}
    S.buf[S.inn]=S.item;S.inn=(S.inn+1)%NS;S.k.p++;S.pW=false;S.pst='in critical section';S.pLine=4;
    if(!race){S.empty--;S.full++;}
  }
  function consume(){
    const race=mode.value==='race';
    if(!race&&S.full===0){if(S.cst!=='blocked')S.k.b++;S.cst='blocked';S.cLine=1;S.race=false;S.last=_('Tüketici wait(full) üzerinde bloklandı: tampon boş.','Consumer blocked on wait(full): buffer empty.');return;}
    if(race&&S.buf[S.out]===null){S.k.g++;S.bad=S.out;S.race=true;S.last=_(`Yarış: tüketici ${S.out} numaralı yuvayı boşken okudu ve çöp veri aldı.`,`Race: consumer read slot ${S.out} while it was empty and got garbage.`);S.out=(S.out+1)%NS;S.cst='read garbage';S.cLine=3;return;}
    S.buf[S.out]=null;S.out=(S.out+1)%NS;S.k.c++;S.cst='in critical section';S.cLine=3;
    if(!race){S.full--;S.empty++;}
  }
  function tick(){
    S.tk++;S.bad=-1;
    const pp=9-$('#pc-ps',body).value,cp=9-$('#pc-cs',body).value;
    if(S.pW||S.tk%pp===0)produce();else if(S.pst!=='blocked'){S.pst='producing';S.pLine=1;}
    if(S.cst==='blocked'||S.tk%cp===0)consume();else if(S.cst!=='blocked'){S.cst='consuming';S.cLine=6;}
    render();
  }
  function render(){
    const race=mode.value==='race';
    $('.buf',body).innerHTML=S.buf.map((v,i)=>`<div class="slot${v!==null?' full':''}${S.bad===i?' bad':''}">${v??''}<span class="ptr">${[i===S.inn?'in':'',i===S.out?'out':''].filter(Boolean).join(' · ')}</span></div>`).join('');
    const SL={producing:_('üretiyor','producing'),consuming:_('tüketiyor','consuming'),idle:_('boşta','idle'),blocked:_('bloklandı','blocked'),'in critical section':_('kritik bölgede','in critical section'),'read garbage':_('çöp okudu','read garbage')};const ch=(e,s)=>{e.textContent=SL[s];e.className='chip '+(e.classList.contains('pst')?'pst ':'cst ')+(s==='blocked'?'c-wait':s.includes('garbage')?'c-bad':s.includes('critical')?'c-run':'c-think');};
    ch($('.pst',body),S.pst);ch($('.cst',body),S.cst);
    $('.pnow',body).textContent=S.pW?_(`elindeki öğe: ${S.item}`,`holding item ${S.item}`):_(`sıradaki öğe: ${S.item+1}`,`next item ${S.item+1}`);$('.cnow',body).textContent=`out = ${S.out}`;
    $('.s-e',body).textContent=race?'–':S.empty;$('.s-f',body).textContent=race?'–':S.full;$('.s-m',body).textContent=race?'–':1;
    for(const k of ['p','c','b','l','g'])$('.k-'+k,body).textContent=S.k[k];
    $('.pcode',body).innerHTML=code(PL,S.pLine,race);$('.ccode',body).innerHTML=code(CL,S.cLine,race);
    const m=$('.msg',body);m.textContent=S.last||(race?_('wait() ve signal() olmadan üreticinin tüketiciye tur bindirmesini hiçbir şey engellemez. Öğelerin kaybolduğunu görmek için üreticiyi hızlandır.','Without wait() and signal() nothing stops the producer from lapping the consumer. Make the producer faster to see items lost.'):_('empty boş yuvaları, full dolu yuvaları sayar; mutex buffer[] dizisini ve in/out indislerini korur. Üreticiyi hızlandırırsan wait(empty) üzerinde bloklanır.','empty counts free slots, full counts filled slots, mutex guards buffer[] and the in/out indexes. Make the producer faster and it will block on wait(empty).'));m.classList.toggle('bad',!!S.last&&!!S.race);
  }
  const go=$('[data-x=go]',body);
  const start=()=>{timer=setInterval(tick,280);running=true;go.textContent=_('Duraklat','Pause');},stop=()=>{clearInterval(timer);running=false;go.textContent=_('Oynat','Run');};
  body.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;if(x.dataset.x==='go')running?stop():start();if(x.dataset.x==='reset')reset();});
  mode.addEventListener('change',()=>{reset();});
  reset();start();
}

/* ================= DINING PHILOSOPHERS ================= */
function initDine(el){
  const body=el;const N=5;
  body.innerHTML=`<div class="controls"><select id="dn-st" aria-label="${_('Strateji','Strategy')}"><option value="naive">${_('Basit: önce sol çatal, sonra sağ','Naive: left fork, then right')}</option><option value="ordered">${_('Kaynak sıralaması: önce küçük numara','Resource ordering: lower fork first')}</option><option value="waiter">${_('Garson: en çok 4 kişi çatal alır','Waiter: at most 4 may pick up')}</option><option value="atomic">${_('Ya iki çatal ya hiç (monitör)','Both forks or none (monitor)')}</option></select>
    <button class="btn primary" data-x="go" type="button">${_('Duraklat','Pause')}</button><button class="btn" data-x="hungry" type="button">${_('Hepsini aynı anda acıktır','Make everyone hungry at once')}</button><button class="btn" data-x="reset" type="button">${_('Sıfırla','Reset')}</button>
    <span class="pair"><label class="ctl" for="dn-sp">${_('Hız','Speed')}</label><input id="dn-sp" type="range" min="1" max="5" value="3"></span></div>
  <div class="split"><div class="stage3d" id="dine3d"><div class="banner" hidden></div></div>
  <div class="box"><h4>${_('Filozoflar','Philosophers')}</h4><div class="scroll-x"><table class="t"><thead><tr><th></th><th>${_('Durum','State')}</th><th>${_('Elindeki','Holding')}</th><th>${_('Öğün','Meals')}</th><th>${_('Bekleme','Waiting')}</th></tr></thead><tbody class="ph"></tbody></table></div><p class="note strat" style="margin-top:12px"></p></div></div>`;
  const STRAT={naive:_('Her filozof sol çatalı alır, sonra sağdakini bekler. Hepsi aynı anda alırsa dört Coffman koşulu birden sağlanır ve bir daha kimse yiyemez.','Every philosopher grabs the left fork, then waits for the right one. If all grab at once, all four Coffman conditions hold and nobody eats again.'),
    ordered:_('Çatallar numaralıdır ve her zaman önce küçük numaralı alınır. P4, 4 numaralı çataldan önce 0 numaralıyı almak zorundadır; döngü kapanamaz. Bu, döngüsel beklemeyi bozar.','Forks are numbered and always taken lowest number first. P4 must take fork 0 before fork 4, so a cycle cannot close. This breaks circular wait.'),
    waiter:_('Garson en çok dört filozofun çatal almasına izin verir. Bir kişi dışarıda kalınca en az bir filozof iki çatalı da alabilir. Bu da döngüsel beklemeyi bozar.','A waiter lets at most four philosophers pick up forks. With one seat empty, at least one philosopher can always get both forks. This also breaks circular wait.'),
    atomic:_('Filozof iki çatalı tek adımda alır ya da hiç almaz. Kimse bir çatalı elinde tutarak beklemez; bu, tut ve bekle koşulunu bozar. Açlık yine de olabilir.','A philosopher takes both forks in one step or none at all. Nobody holds one fork while waiting, which breaks hold-and-wait. Starvation is still possible.')};
  const host=$('#dine3d',body),banner=$('.banner',host),stSel=$('#dn-st',body);
  const S=Stage(host,{target:[0,.95,0],hw:3.6,hh:3.05,floor:-.06});
  let ph,forks,timer=null,running=true,dead=false;
  const L=i=>i,R=i=>(i+1)%N,ang=i=>i*2*Math.PI/N-Math.PI/2;
  let G=null;
  if(S){
    const root=new THREE.Group();S.scene.add(root);dragRotate(S,root);
    const table=solid(new THREE.CylinderGeometry(2.15,2.15,.18,48),'--plat');table.position.y=1;root.add(table);
    const leg=solid(new THREE.CylinderGeometry(.25,.4,1,24),'--metal');leg.position.y=.45;root.add(leg);
    const bodies=[],heads=[],fk=[];
    for(let i=0;i<N;i++){
      const a=ang(i);
      const plate=solid(new THREE.CylinderGeometry(.42,.42,.04,32),'--surface');plate.position.set(Math.cos(a)*1.45,1.11,Math.sin(a)*1.45);root.add(plate);
      const b=solid(new THREE.CylinderGeometry(.34,.44,1.25,24),'--idle',.62);b.position.set(Math.cos(a)*2.95,.62,Math.sin(a)*2.95);root.add(b);bodies.push(b);
      const h=solid(new THREE.SphereGeometry(.32,24,16),'--idle',.62);h.position.set(Math.cos(a)*2.95,1.55,Math.sin(a)*2.95);root.add(h);heads.push(h);
    }
    for(let i=0;i<N;i++){const f=solid(new THREE.BoxGeometry(.1,.07,.85),'--muted');const a=ang(i)+Math.PI/N;f.position.set(Math.cos(a)*1.5,1.13,Math.sin(a)*1.5);f.rotation.y=-a+Math.PI/2;root.add(f);f.userData.home={a};fk.push(f);}
    const labels=[...Array(N)].map((x,i)=>{const e=document.createElement('div');e.className='layer-label';e.textContent='P'+i;host.appendChild(e);return e;});
    const V=new THREE.Vector3(),Qt=new THREE.Quaternion(),E=new THREE.Euler();
    G={root,bodies,heads,fk,labels};
    const recolor=()=>{recolorTree(root);paint();};onTheme(recolor);
    S.update=dt=>{
      if(!reduceMotion&&performance.now()-S.lastDrag>3500)root.rotation.y+=dt*.08;
      const k=Math.min(1,dt*7);
      fk.forEach((f,i)=>{
        const o=forks?forks[i]:-1;let pos;
        if(o<0){const a=f.userData.home.a;pos=[Math.cos(a)*1.5,1.13,Math.sin(a)*1.5];E.set(0,-a+Math.PI/2,0);}
        else{const side=(i===L(o))?-.3:.3;const a=ang(o)+side;pos=[Math.cos(a)*2.45,1.55,Math.sin(a)*2.45];E.set(Math.PI/2,-a+Math.PI/2,0);}
        f.position.lerp(V.set(...pos),k);Qt.setFromEuler(E);f.quaternion.slerp(Qt,k);
      });
      root.updateMatrixWorld();
      heads.forEach((h,i)=>{V.copy(h.position).setY(2.15).applyMatrix4(root.matrixWorld);const p=project(S,V);labels[i].style.transform=`translate(${p.x-12}px,${p.y-12}px)`;});
    };
  }
  function paint(){if(!G||!ph)return;const c={think:['--idle',.62],hungry:['--gold',.2],eat:['--ok',0]};ph.forEach((p,i)=>{paintMesh(G.bodies[i],...c[p.s]);paintMesh(G.heads[i],...c[p.s]);});G.fk.forEach((f,i)=>paintMesh(f,forks[i]>=0?'--accent':'--muted'));}
  const rnd=n=>Math.floor(Math.random()*n);
  function reset(){ph=[...Array(N)].map(()=>({s:'think',t:2+rnd(6),hold:[],wait:0,meals:0}));forks=Array(N).fill(-1);dead=false;banner.hidden=true;render();if(!running)start();}
  function order(i){return stSel.value==='ordered'?[Math.min(L(i),R(i)),Math.max(L(i),R(i))]:[L(i),R(i)];}
  function step(){
    const st=stSel.value;
    for(let i=0;i<N;i++){const p=ph[i];
      if(p.s==='think'){if(--p.t<=0){p.s='hungry';p.wait=0;}continue;}
      if(p.s==='eat'){if(--p.t<=0){p.hold.forEach(f=>forks[f]=-1);p.hold=[];p.s='think';p.t=3+rnd(6);p.meals++;}continue;}
      p.wait++;
      if(st==='atomic'){if(forks[L(i)]<0&&forks[R(i)]<0){forks[L(i)]=i;forks[R(i)]=i;p.hold=[L(i),R(i)];}}
      else{
        if(st==='waiter'&&p.hold.length===0&&ph.filter(q=>q.hold.length>0).length>=N-1)continue;
        const need=order(i).find(f=>!p.hold.includes(f));if(need!==undefined&&forks[need]<0){forks[need]=i;p.hold.push(need);}
      }
      if(p.hold.length===2){p.s='eat';p.t=2+rnd(4);p.wait=0;}
    }
    if(ph.every(p=>p.s==='hungry'&&p.hold.length===1)&&forks.every(f=>f>=0)){
      dead=true;stop();
      banner.innerHTML=_(`<b>Kilitlenme.</b> Her filozof bir çatal tutuyor ve sıradakini bekliyor: P0 → P1 → P2 → P3 → P4 → P0. Dört Coffman koşulunun hepsi sağlanıyor: karşılıklı dışlama, tut ve bekle, geri alınamazlık, döngüsel bekleme. Sıfırla ya da başka bir strateji seç.`,`<b>Deadlock.</b> Every philosopher holds one fork and waits for the next: P0 → P1 → P2 → P3 → P4 → P0. All four Coffman conditions hold: mutual exclusion, hold and wait, no preemption, circular wait. Reset, or pick another strategy.`);banner.hidden=false;
    }
    render();
  }
  function render(){
    const lbl={think:_('düşünüyor','thinking'),hungry:_('aç','hungry'),eat:_('yiyor','eating')};
    $('.ph',body).innerHTML=ph.map((p,i)=>`<tr><td class="n">P${i}</td><td><span class="chip c-${p.s}">${lbl[p.s]}</span>${p.s==='hungry'&&p.wait>24?' <span class="chip c-bad">'+_('açlık','starving')+'</span>':''}</td><td class="n">${p.hold.length?p.hold.map(f=>_('çatal ','fork ')+f).join(', '):'–'}</td><td class="n">${p.meals}</td><td class="n">${p.s==='hungry'?p.wait:'–'}</td></tr>`).join('');
    $('.strat',body).textContent=STRAT[stSel.value];paint();
  }
  const go=$('[data-x=go]',body);const sp=$('#dn-sp',body);
  function start(){if(dead)return;clearInterval(timer);timer=setInterval(step,[1000,750,520,340,200][sp.value-1]);running=true;go.textContent=_('Duraklat','Pause');}
  function stop(){clearInterval(timer);running=false;go.textContent=_('Oynat','Run');}
  body.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;const a=x.dataset.x;
    if(a==='go')running?stop():start();
    if(a==='reset'){dead=false;reset();}
    if(a==='hungry'){if(dead){dead=false;banner.hidden=true;}forks.fill(-1);ph.forEach(p=>{p.s='hungry';p.hold=[];p.wait=0;});render();start();}
  });
  sp.addEventListener('input',()=>{if(running)start();});
  stSel.addEventListener('change',()=>{dead=false;banner.hidden=true;reset();});
  reset();start();
}

/* ================= PAGING ================= */
function initPaging(el){
  const body=el;const NP=8,NF=16;
  body.innerHTML=`<div class="controls"><label class="ctl" for="pg-ps">${_('Sayfa boyutu','Page size')}</label><select id="pg-ps"><option value="1024">1 KB</option><option value="2048">2 KB</option><option value="4096">4 KB</option></select>
    <label class="ctl" for="pg-a">${_('Mantıksal adres','Logical address')}</label><input id="pg-a" type="number" min="0" value="2348" style="width:96px"><button class="btn primary" data-x="go" type="button">${_('Çevir','Translate')}</button><button class="btn" data-x="rand" type="button">${_('Rastgele adres','Random address')}</button><button class="btn" data-x="reset" type="button">${_('Belleği sıfırla','Reset memory')}</button></div>
  <div class="box"><h4>${_('Mantıksal adresin ikilik yazılışı','Logical address in binary')}</h4><div class="bits lb"></div><div class="bitlab"><span><i style="background:var(--accent)"></i>${_('sayfa numarası p','page number p')}</span><span><i style="background:var(--info)"></i>${_('ofset d','offset d')}</span></div><div class="calc" style="margin-top:12px"></div></div>
  <div class="split"><div class="box"><h4>${_('Fiziksel bellek · 16 çerçeve','Physical memory · 16 frames')}</h4><div class="frames"></div></div>
  <div class="stack"><div class="box"><h4>${_('TLB · 4 girdi, FIFO','TLB · 4 entries, FIFO')}</h4><table class="t"><thead><tr><th>${_('Sayfa','Page')}</th><th>${_('Çerçeve','Frame')}</th></tr></thead><tbody class="tlb"></tbody></table></div>
  <div class="box"><h4>${_('Sayfa tablosu','Page table')}</h4><table class="t"><thead><tr><th>${_('Sayfa','Page')}</th><th>${_('Çerçeve','Frame')}</th><th>${_('Geçerli','Valid')}</th></tr></thead><tbody class="pt"></tbody></table></div></div></div>
  <div class="box"><h4>${_('Etkin erişim süresi','Effective access time')}</h4><div class="calc eat"></div></div>`;
  const psSel=$('#pg-ps',body),ai=$('#pg-a',body);
  let pt,frames,tlb,hits,looks,last=null;
  function setup(){const r=rng(5);frames=Array(NF).fill(null);[0,1,2,7,11].forEach(f=>frames[f]='os');
    const free=[...Array(NF).keys()].filter(f=>frames[f]===null);for(let i=free.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[free[i],free[j]]=[free[j],free[i]];}
    pt=Array.from({length:NP},()=>({f:null,v:false}));[0,1,2,4,5,7].forEach(p=>{const f=free.shift();pt[p]={f,v:true};frames[f]={p};});tlb=[];hits=0;looks=0;last=null;}
  const bin=(v,n)=>v.toString(2).padStart(n,'0');
  function translate(addr){
    const ps=+psSel.value,ob=Math.log2(ps),max=NP*ps-1;addr=clamp(addr|0,0,max);ai.value=addr;ai.max=max;
    const p=Math.floor(addr/ps),d=addr%ps;looks++;
    const te=tlb.find(e=>e.p===p);let fault=false,evict=null;
    if(te)hits++;else{
      if(!pt[p].v){fault=true;let f=frames.findIndex(x=>x===null);
        if(f<0){const vp=pt.findIndex((e,i)=>e.v&&i!==p);f=pt[vp].f;pt[vp]={f:null,v:false};tlb=tlb.filter(e=>e.p!==vp);evict=vp;}
        pt[p]={f,v:true};frames[f]={p};}
      tlb.push({p,f:pt[p].f});if(tlb.length>4)tlb.shift();}
    last={addr,p,d,f:pt[p].f,hit:!!te,fault,evict,ps,ob};render();
  }
  function render(){
    const ps=+psSel.value,ob=Math.log2(ps),L=last;
    const tot=3+ob,b=L?bin(L.addr,tot):'0'.repeat(tot);
    $('.lb',body).innerHTML=[...b].map((c,i)=>`<span class="bit ${i<3?'pn':'of'}">${c}</span>`).join('');
    $('.calc',body).innerHTML=L?`p = ⌊${L.addr} / ${L.ps}⌋ = <b>${L.p}</b> &nbsp; d = ${L.addr} mod ${L.ps} = <b>${L.d}</b><br>
      ${_(`${L.p} numaralı sayfa için TLB araması`,`TLB lookup for page ${L.p}`)}: ${L.hit?`<span class="hit">${_('isabet','hit')}</span>`:`<span class="miss">${_('ıskalama','miss')}</span> → ${_('bellekteki sayfa tablosunu oku','read page table in memory')}`}<br>
      ${L.fault?`<span class="fault">${_('sayfa hatası','page fault')}</span>: `+_(`${L.p} numaralı sayfa diskteydi. İşletim sistemine tuzak (trap): ${L.evict!=null?`${L.evict} numaralı sayfayı çıkar, `:''}sayfayı ${L.f} numaralı boş çerçeveye yükle, geçerli bitini 1 yap, komutu yeniden başlat.`,`page ${L.p} was on disk. Trap to the OS, ${L.evict!=null?`evict page ${L.evict}, `:''}load it into free frame ${L.f}, set valid bit, restart the instruction.`)+'<br>':''}
      ${_('çerçeve','frame')} f = <b>${L.f}</b> → ${_('fiziksel adres','physical')} = ${L.f} × ${L.ps} + ${L.d} = <b>${L.f*L.ps+L.d}</b> &nbsp; <span class="muted">(${bin(L.f,4)} ${bin(L.d,ob)})</span>`:_('Çevir düğmesine bas.','Press Translate.');
    $('.frames',body).innerHTML=frames.map((x,i)=>`<div class="frame${x==='os'?' os':x?' mine':''}${L&&L.f===i?' tgt':''}">f${i}<span>${x==='os'?_('çekirdek / diğer','kernel / other'):x?_('sayfa ','page ')+x.p:_('boş','free')}</span></div>`).join('');
    $('.tlb',body).innerHTML=[0,1,2,3].map(i=>{const e=tlb[i];return `<tr${e&&L&&e.p===L.p?' class="hl"':''}><td class="n">${e?e.p:'–'}</td><td class="n">${e?e.f:'–'}</td></tr>`}).join('');
    $('.pt',body).innerHTML=pt.map((e,i)=>`<tr${L&&L.p===i?' class="hl"':''}><td class="n">${i}</td><td class="n">${e.v?e.f:'–'}</td><td class="n">${e.v?'1':'<span style="color:var(--bad)">'+_('0 (diskte)','0 (on disk)')+'</span>'}</td></tr>`).join('');
    const h=looks?hits/looks:0;
    $('.eat',body).innerHTML=`${_('TLB isabet oranı','TLB hit ratio')} h = ${hits} / ${looks} = ${num(h,2)} &nbsp;·&nbsp; TLB 10 ns, ${_('bellek','memory')} 100 ns<br>EAT = h × (10 + 100) + (1 − h) × (10 + 100 + 100) = <b>${num(h*110+(1-h)*210,1)} ns</b><br><span class="muted">${_('TLB ıskalaması, sayfa tablosu için fazladan bir bellek erişimine mal olur. Sayfa hataları hesaba katılmadı: biri milisaniyeler sürer.','A TLB miss costs one extra memory access for the page table. Page faults are not included: one costs milliseconds.')}</span>`;
  }
  body.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;const ps=+psSel.value;
    if(x.dataset.x==='go')translate(parseInt(ai.value,10)||0);
    if(x.dataset.x==='rand')translate(Math.floor(Math.random()*NP*ps));
    if(x.dataset.x==='reset'){setup();translate(2*ps+300);}});
  ai.addEventListener('keydown',e=>{if(e.key==='Enter')translate(parseInt(ai.value,10)||0);});
  psSel.addEventListener('change',()=>{tlb=[];const ps=+psSel.value;translate(2*ps+300);});
  setup();translate(2348);
}

/* ================= PAGE REPLACEMENT ================= */
function simRepl(refs,nf,alg){
  const fr=[],steps=[],last={},load={};let faults=0;
  refs.forEach((r,i)=>{
    const hit=fr.includes(r);let victim=null,why='';
    if(!hit){faults++;
      if(fr.length<nf){fr.push(r);why=_('boş çerçeve','free frame');}
      else{let vi=0;
        if(alg==='FIFO'){fr.forEach((f,k)=>{if(load[f]<load[fr[vi]])vi=k;});why=_(`en önce yüklenen (${load[fr[vi]]+1}. adım)`,`loaded earliest (step ${load[fr[vi]]+1})`);}
        else if(alg==='LRU'){fr.forEach((f,k)=>{if(last[f]<last[fr[vi]])vi=k;});why=_(`en uzun süredir kullanılmayan (son kullanım ${last[fr[vi]]+1}. adım)`,`least recently used (last at step ${last[fr[vi]]+1})`);}
        else{let far=-1;fr.forEach((f,k)=>{const nx=refs.indexOf(f,i+1);const d=nx<0?Infinity:nx;if(d>far){far=d;vi=k;}});why=far===Infinity?_('bir daha kullanılmayacak','never used again'):_(`bir sonraki kullanımı en uzakta (${far+1}. adım)`,`next used furthest away (step ${far+1})`);}
        victim=fr[vi];fr[vi]=r;}
      load[r]=i;}
    last[r]=i;steps.push({r,fr:[...fr],hit,victim,why,slot:fr.indexOf(r)});
  });
  return{steps,faults};
}
function initRepl(el){
  const body=el;
  body.innerHTML=`<div class="controls"><label class="ctl" for="rp-ref">${_('Başvuru dizisi','Reference string')}</label><input id="rp-ref" type="text" value="7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1" style="flex:1;min-width:200px;font-family:var(--f-mono)">
    <label class="ctl" for="rp-nf">${_('Çerçeve sayısı','Frames')}</label><input id="rp-nf" type="number" min="1" max="7" value="3"></div>
  <div class="controls"><div class="seg" role="group" aria-label="${_('Algoritma','Algorithm')}"><button data-alg="FIFO" aria-pressed="true" type="button">FIFO</button><button data-alg="LRU" aria-pressed="false" type="button">LRU</button><button data-alg="OPT" aria-pressed="false" type="button">OPT</button></div>
    <button class="btn" data-x="step" type="button">${_('Adım','Step')}</button><button class="btn primary" data-x="play" type="button">${_('Oynat','Play')}</button><button class="btn" data-x="all" type="button">${_('Tümünü göster','Show all')}</button><button class="btn" data-x="reset" type="button">${_('Başa sar','Rewind')}</button><button class="btn" data-x="belady" type="button">${_('Belady aykırılığı','Belady’s anomaly')}</button></div>
  <div class="stats"><div class="stat"><b class="f">–</b><span>${_('şu ana kadar sayfa hatası','page faults so far')}</span></div><div class="stat"><b class="h">–</b><span>${_('şu ana kadar isabet','hits so far')}</span></div><div class="stat"><b class="tf">–</b><span>${_('sonunda toplam hata','faults at the end')}</span></div></div>
  <div class="box"><h4>${_('Zaman içinde çerçeveler','Frames over time')}</h4><div class="scroll-x"><table class="rg"></table></div><p class="note why" style="margin-top:12px"></p></div>
  <div class="split"><div class="box"><h4>${_('Çerçeve sayısına göre hata','Faults vs number of frames')}</h4><svg viewBox="0 0 460 240" style="width:100%;display:block" role="img" aria-label="${_('Çerçeve sayısına göre sayfa hatası grafiği','Faults versus frames chart')}"></svg></div><div class="box"><h4>${_('Seçili çerçeve sayısıyla hata','Faults with current frames')}</h4><div class="cmp"></div><p class="note bnote" style="margin-top:12px">${_('OPT alt sınırdır: hiçbir algoritma daha az hata veremez. LRU onun uygulanabilir bir yaklaşığıdır.','OPT is the lower bound: no algorithm can fault less. LRU is a practical approximation of it.')}</p></div></div>`;
  const refI=$('#rp-ref',body),nfI=$('#rp-nf',body);let alg='FIFO',cur=0,play=null;
  const refs=()=>refI.value.split(/[\s,;]+/).filter(Boolean).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<100).slice(0,32);
  function render(){
    const R=refs(),nf=clamp(parseInt(nfI.value,10)||3,1,7),res=simRepl(R,nf,alg);cur=clamp(cur,0,R.length);
    const done=res.steps.slice(0,cur);
    $('.f',body).textContent=done.filter(s=>!s.hit).length;$('.h',body).textContent=done.filter(s=>s.hit).length;$('.tf',body).textContent=res.faults;
    let h=`<thead><tr><th class="rowh">${_('başvuru','ref')}</th>${R.map((r,i)=>`<th class="${i===cur-1?'cur':''}">${r}</th>`).join('')}</tr></thead><tbody>`;
    for(let f=0;f<nf;f++){h+=`<tr><th class="rowh">F${f}</th>`;R.forEach((r,i)=>{if(i>=cur){h+='<td class="fut"></td>';return;}const s=res.steps[i];const v=s.fr[f];h+=`<td class="${!s.hit&&s.slot===f?'new':''}">${v??''}</td>`;});h+='</tr>';}
    h+=`<tr class="frow"><th class="rowh" style="color:var(--muted)">${_('hata','fault')}</th>${R.map((r,i)=>`<td>${i<cur&&!res.steps[i].hit?'✗':''}</td>`).join('')}</tr></tbody>`;
    $('.rg',body).innerHTML=h;
    const s=res.steps[cur-1];
    $('.why',body).textContent=!s?_(`Adım ya da Oynat düğmesine bas. ${alg}, ${nf} çerçeve.`,`Press Step or Play. ${alg} with ${nf} frames.`):s.hit?_(`Adım ${cur}: ${s.r} numaralı sayfa zaten bellekte. İsabet.`,`Step ${cur}: page ${s.r} is already in memory. Hit.`):s.victim==null?_(`Adım ${cur}: ${s.r} numaralı sayfa bellekte değil. Sayfa hatası, boş bir çerçeveye yüklendi.`,`Step ${cur}: page ${s.r} is not in memory. Page fault, loaded into a free frame.`):_(`Adım ${cur}: ${s.r} numaralı sayfa → sayfa hatası. ${alg}, ${s.victim} numaralı sayfayı çıkarır: ${s.why}.`,`Step ${cur}: page ${s.r} → page fault. ${alg} evicts page ${s.victim}: ${s.why}.`);
    $('.cmp',body).innerHTML=bars(['FIFO','LRU','OPT'].map(k=>({k,l:k,v:simRepl(R,nf,k).faults})),alg,v=>v);
    chart(R,nf);
  }
  function chart(R,nf){
    const W=460,H=240,m={l:36,r:56,t:12,b:42},ymax=Math.max(1,R.length);
    const X=f=>m.l+(f-1)/6*(W-m.l-m.r),Y=v=>H-m.b-v/ymax*(H-m.t-m.b);
    let g='';[0,.25,.5,.75,1].forEach(k=>{const v=Math.round(ymax*k);g+=`<line class="ax" x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" ${k?'stroke-dasharray="2 4"':''}/><text class="axt" x="${m.l-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;});
    for(let f=1;f<=7;f++)g+=`<text class="axt" x="${X(f)}" y="${H-m.b+16}" text-anchor="middle" ${f===nf?'style="fill:var(--ink);font-weight:600"':''}>${f}</text>`;
    g+=`<text class="axt" x="${(W+m.l-m.r)/2}" y="${H-2}" text-anchor="middle">${_('çerçeve sayısı','frames')}</text><line x1="${X(nf)}" x2="${X(nf)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--line)" stroke-width="6" opacity=".6"/>`;
    const gap=innerWidth<=560?19:13,ends=['FIFO','LRU','OPT'].map(k=>({k,y:Y(simRepl(R,7,k).faults)})).sort((a,b)=>a.y-b.y);
    ends.forEach((e,i)=>{if(i)e.y=Math.max(e.y,ends[i-1].y+gap);});const over=Math.max(0,ends[2].y-(H-m.b));const ly={};ends.forEach(e=>ly[e.k]=e.y-over);
    [['FIFO','--p2'],['LRU','--p1'],['OPT','--p3']].forEach(([k,c])=>{const pts=[1,2,3,4,5,6,7].map(f=>[X(f),Y(simRepl(R,f,k).faults)]);
      g+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(${c})" stroke-width="${k===alg?3:1.8}"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${k===alg?3.5:2.5}" fill="var(${c})"/>`).join('')}<text x="${W-m.r+6}" y="${ly[k]+4}" style="fill:var(${c});font-size:11px;font-weight:600">${k}</text>`;});
    $('svg',body).innerHTML=g;
  }
  const stopPlay=()=>{clearInterval(play);play=null;$('[data-x=play]',body).textContent=_('Oynat','Play');};
  body.addEventListener('click',e=>{
    const a=e.target.closest('[data-alg]');if(a){alg=a.dataset.alg;$$('[data-alg]',body).forEach(b=>b.setAttribute('aria-pressed',b===a));render();return;}
    const x=e.target.closest('[data-x]');if(!x)return;const n=refs().length;
    if(x.dataset.x==='step'){stopPlay();cur=Math.min(n,cur+1);render();}
    if(x.dataset.x==='all'){stopPlay();cur=n;render();}
    if(x.dataset.x==='reset'){stopPlay();cur=0;render();}
    if(x.dataset.x==='play'){if(play){stopPlay();return;}if(cur>=n)cur=0;x.textContent=_('Duraklat','Pause');play=setInterval(()=>{cur++;render();if(cur>=refs().length)stopPlay();},reduceMotion?150:650);}
    if(x.dataset.x==='belady'){stopPlay();refI.value='1,2,3,4,1,2,5,1,2,3,4,5';nfI.value=3;alg='FIFO';$$('[data-alg]',body).forEach(b=>b.setAttribute('aria-pressed',b.dataset.alg==='FIFO'));cur=12;
      const R=refs(),f3=simRepl(R,3,'FIFO').faults,f4=simRepl(R,4,'FIFO').faults;render();
      $('.bnote',body).textContent=_(`Belady aykırılığı: FIFO 3 çerçeveyle ${f3}, 4 çerçeveyle ${f4} sayfa hatası verir. Bellek arttı, hata da arttı. LRU ve OPT yığın algoritmalarıdır ve hiç böyle davranmaz (grafiğe bak).`,`Belady’s anomaly: FIFO with 3 frames gives ${f3} faults, with 4 frames ${f4}. More memory, more faults. LRU and OPT are stack algorithms and never behave this way (see the chart).`);}
  });
  refI.addEventListener('input',()=>{cur=Math.min(cur,refs().length);render();});nfI.addEventListener('input',render);
  onTheme(render);cur=0;render();
}

/* ================= DISK SCHEDULING ================= */
function diskPath(alg,head,reqs,up,MAX=199){
  const path=[{c:head}];const hi=reqs.filter(r=>r>=head).sort((a,b)=>a-b),lo=reqs.filter(r=>r<head).sort((a,b)=>b-a);
  const R=c=>path.push({c,req:true}),E=(c,j)=>path.push({c,jump:!!j});
  if(alg==='FCFS')reqs.forEach(R);
  else if(alg==='SSTF'){const p=[...reqs];let pos=head;while(p.length){let bi=0;p.forEach((r,i)=>{if(Math.abs(r-pos)<Math.abs(p[bi]-pos))bi=i;});pos=p.splice(bi,1)[0];R(pos);}}
  else if(alg==='SCAN'){if(up){hi.forEach(R);if(lo.length){E(MAX);lo.forEach(R);}}else{lo.forEach(R);if(hi.length){E(0);hi.forEach(R);}}}
  else if(alg==='CSCAN'){if(up){hi.forEach(R);if(lo.length){E(MAX);E(0,1);[...lo].reverse().forEach(R);}}else{lo.forEach(R);if(hi.length){E(0);E(MAX,1);[...hi].reverse().forEach(R);}}}
  else if(alg==='LOOK'){if(up){hi.forEach(R);lo.forEach(R);}else{lo.forEach(R);hi.forEach(R);}}
  else if(alg==='CLOOK'){if(up){hi.forEach(R);[...lo].reverse().forEach((c,i)=>{path.push({c,req:true,jump:i===0});});}else{lo.forEach(R);[...hi].reverse().forEach((c,i)=>{path.push({c,req:true,jump:i===0});});}}
  let tot=0;for(let i=1;i<path.length;i++)tot+=Math.abs(path[i].c-path[i-1].c);
  return{path,tot};
}
function initDisk(el){
  const body=el;const DA={FCFS:'FCFS',SSTF:'SSTF',SCAN:_('SCAN (asansör)','SCAN (elevator)'),CSCAN:'C-SCAN',LOOK:'LOOK',CLOOK:'C-LOOK'};
  body.innerHTML=`<div class="controls"><select id="dk-alg" aria-label="${_('Algoritma','Algorithm')}">${Object.entries(DA).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
    <select id="dk-dir" aria-label="${_('Başlangıç yönü','Initial direction')}"><option value="up">${_('199’a doğru hareket','moving toward 199')}</option><option value="down">${_('0’a doğru hareket','moving toward 0')}</option></select>
    <label class="ctl" for="dk-h">${_('Kafa','Head')}</label><input id="dk-h" type="number" min="0" max="199" value="53">
    <button class="btn primary" data-x="run" type="button">${_('Çalıştır','Run')}</button><button class="btn" data-x="rand" type="button">${_('Rastgele kuyruk','Random queue')}</button></div>
  <div class="controls"><label class="ctl" for="dk-q">${_('İstek kuyruğu (silindir 0–199)','Request queue (cylinders 0–199)')}</label><input id="dk-q" type="text" value="98, 183, 37, 122, 14, 124, 65, 67" style="flex:1;min-width:200px;font-family:var(--f-mono)"></div>
  <div class="split"><div class="stage3d" id="disk3d"><div class="readout">${_('kafanın silindiri','head at cylinder')} <b class="hc">53</b> · ${_('toplam hareket','moved')} <b class="mv">0</b></div></div>
  <div class="box"><h4>${_('Zamana göre kafa hareketi','Head movement over time')}</h4><div class="scroll-x"><svg class="seek" style="width:100%;min-width:300px;display:block" role="img" aria-label="${_('Arama grafiği','Seek chart')}"></svg></div></div></div>
  <div class="split"><div class="box"><h4>${_('Hizmet sırası','Service order')}</h4><p class="mono order" style="font-size:13px;line-height:1.7"></p><p class="note dnote" style="margin-top:10px"></p></div><div class="box"><h4>${_('Toplam kafa hareketi, bütün algoritmalar','Total head movement, all algorithms')}</h4><div class="cmp"></div></div></div>`;
  const algI=$('#dk-alg',body),dirI=$('#dk-dir',body),hI=$('#dk-h',body),qI=$('#dk-q',body);
  const NOTES={FCFS:_('Adil ve basit, ama kafa disk üzerinde bir uçtan ötekine savrulur.','Fair and simple, but the head swings wildly across the disk.'),SSTF:_('Her zaman en yakın isteğe hizmet eder. Ortalaması iyidir, ama uzaktaki istekler aç kalabilir.','Always serves the closest request. Good average, but far requests can starve.'),SCAN:_('Diskin bir ucuna kadar süpürür, sonra asansör gibi geri döner.','Sweeps to one end of the disk, then reverses, like an elevator.'),CSCAN:_('Yalnız tek yönde süpürür, sonra başa döner. Bekleme süresi daha dengelidir. Dönüş yolu burada sayılır.','Sweeps one way only, then returns to the start. Waiting time is more uniform. The return trip is counted here.'),LOOK:_('SCAN gibidir, ama diskin ucunda değil son istekte geri döner.','Like SCAN, but turns around at the last request instead of the disk edge.'),CLOOK:_('C-SCAN gibidir, ama yalnız bekleyen en küçük isteğe kadar geri atlar. Atlama burada sayılır.','Like C-SCAN, but jumps back only as far as the lowest pending request. The jump is counted here.')};
  const S=Stage($('#disk3d',body),{target:[.34,0,-.25],hw:3.85,hh:2.45,floor:-.5});
  const rad=c=>.6+c/199*2.25;
  let D=null,anim=null;
  if(S){
    const root=new THREE.Group();S.scene.add(root);dragRotate(S,root);
    const plat=new THREE.Group();root.add(plat);
    plat.add(solid(new THREE.CylinderGeometry(3.05,3.05,.1,64),'--metal'));
    const hub=solid(new THREE.CylinderGeometry(.42,.42,.32,32),'--plat');plat.add(hub);
    const ringMat=new THREE.LineBasicMaterial({transparent:true,opacity:.35});
    for(let c=0;c<=199;c+=25){const r=rad(Math.min(c,199)),pts=[];for(let a=0;a<=64;a++)pts.push(new THREE.Vector3(Math.cos(a/64*Math.PI*2)*r,.056,Math.sin(a/64*Math.PI*2)*r));plat.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),ringMat));}
    const pivot=solid(new THREE.CylinderGeometry(.3,.3,.6,24),'--plat');pivot.position.set(4.3,.25,0);root.add(pivot);
    const arm=solid(new THREE.BoxGeometry(1,.08,.16),'--kern',.3);arm.position.y=.36;root.add(arm);
    const headM=solid(new THREE.BoxGeometry(.24,.12,.26),'--accent');headM.position.y=.2;root.add(headM);
    const reqG=new THREE.Group();plat.add(reqG);
    D={root,plat,arm,headM,reqG,markers:[]};
    const recolor=()=>{recolorTree(root);ringMat.color.set(tok('--dark'));D.markers.forEach(m=>{m.material.color.set(tok(m.userData.done?'--idle':'--accent'));m.material.emissive.set(tok('--accent'));});};
    recolor();onTheme(recolor);
    S.update=dt=>{if(!reduceMotion)plat.rotation.y+=dt*1.6;};
  }
  function setHead(c){if(!D)return;const r=rad(c);D.headM.position.x=r;D.arm.scale.x=4.3-r;D.arm.position.x=(4.3+r)/2;}
  const parseQ=()=>qI.value.split(/[\s,;]+/).filter(Boolean).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=199).slice(0,16);
  function run(){
    const reqs=parseQ(),head=clamp(parseInt(hI.value,10)||0,0,199);hI.value=head;
    const {path,tot}=diskPath(algI.value,head,reqs,dirI.value==='up');
    $('.order',body).innerHTML=path.map((p,i)=>i===0?`<b>${p.c}</b>`:`<span style="color:${p.req?'var(--ink)':'var(--muted)'}">${p.jump?'⇢':'→'} ${p.c}${p.req?'':_(' (uç)',' (edge)')}</span>`).join(' ');
    $('.dnote',body).textContent=`${NOTES[algI.value]} ${_(`Toplam: ${tot} silindir.`,`Total: ${tot} cylinders.`)}`;
    $('.cmp',body).innerHTML=bars(Object.keys(DA).map(k=>({k,l:DA[k].replace(/ \(.*\)/,''),v:diskPath(k,head,reqs,dirI.value==='up').tot})),algI.value,v=>v);
    if(D){D.reqG.clear();const r=rng(reqs.length*31+head);D.markers=reqs.map(c=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),new THREE.MeshLambertMaterial({color:tok('--accent'),emissive:tok('--accent'),emissiveIntensity:.35}));const a=r()*Math.PI*2;m.position.set(Math.cos(a)*rad(c),.12,Math.sin(a)*rad(c));m.userData={c,done:false};D.reqG.add(m);return m;});}
    // seek chart
    const W=560,m={l:20,r:20,t:30,b:14},stepH=26,H=m.t+(path.length-1)*stepH+m.b,X=c=>m.l+c/199*(W-m.l-m.r),Y=i=>m.t+i*stepH;
    const sv=$('.seek',body);sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
    let g='';[0,50,100,150,199].forEach(c=>g+=`<line class="ax" x1="${X(c)}" x2="${X(c)}" y1="${m.t-8}" y2="${H-m.b}" stroke-dasharray="2 4"/><text class="axt" x="${X(c)}" y="${m.t-14}" text-anchor="middle">${c}</text>`);
    for(let i=1;i<path.length;i++)g+=`<line x1="${X(path[i-1].c)}" y1="${Y(i-1)}" x2="${X(path[i].c)}" y2="${Y(i)}" stroke="var(--line)" stroke-width="2" ${path[i].jump?'stroke-dasharray="4 4"':''}/>`;
    g+='<g class="trail"></g>';
    path.forEach((p,i)=>g+=`<circle cx="${X(p.c)}" cy="${Y(i)}" r="${i?4:5}" fill="${i===0?'var(--ink)':p.req?'var(--surface)':'var(--line)'}" stroke="var(--accent)" stroke-width="${p.req?2:0}" class="pt${i}"/><text class="axt" x="${X(p.c)+(p.c>170?-13:11)}" y="${Y(i)+4}" text-anchor="${p.c>170?'end':'start'}">${p.c}</text>`);
    sv.innerHTML=g;
    // animate
    cancelAnimationFrame(anim);let seg=1,pos=head,moved=0,lt=performance.now();setHead(head);
    const prog=$('.trail',sv);let lines='';
    const tick=t=>{const dt=Math.min(.05,(t-lt)/1000);lt=t;
      if(seg>=path.length){$('.mv',body).textContent=tot;return;}
      const tgt=path[seg].c,speed=(path[seg].jump?420:150)*(reduceMotion?20:1),dir=Math.sign(tgt-pos),stepv=speed*dt;
      if(Math.abs(tgt-pos)<=stepv){moved+=Math.abs(tgt-pos);pos=tgt;
        lines+=`<line x1="${X(path[seg-1].c)}" y1="${Y(seg-1)}" x2="${X(tgt)}" y2="${Y(seg)}" stroke="var(--accent)" stroke-width="3" ${path[seg].jump?'stroke-dasharray="4 4"':''}/>`;prog.innerHTML=lines;
        if(path[seg].req&&D){const mk=D.markers.find(x=>x.userData.c===tgt&&!x.userData.done);if(mk){mk.userData.done=true;mk.material.color.set(tok('--idle'));mk.material.emissiveIntensity=0;mk.scale.setScalar(.6);}}
        const c=$('.pt'+seg,sv);if(c&&path[seg].req)c.setAttribute('fill','var(--accent)');
        seg++;}
      else{pos+=dir*stepv;moved+=stepv;
        const fr=(pos-path[seg-1].c)/((tgt-path[seg-1].c)||1);prog.innerHTML=lines+`<line x1="${X(path[seg-1].c)}" y1="${Y(seg-1)}" x2="${X(pos)}" y2="${Y(seg-1+fr)}" stroke="var(--accent)" stroke-width="3"/>`;}
      setHead(pos);$('.hc',body).textContent=Math.round(pos);$('.mv',body).textContent=Math.round(moved);
      anim=requestAnimationFrame(tick);};
    anim=requestAnimationFrame(tick);
  }
  body.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(!x)return;
    if(x.dataset.x==='run')run();
    if(x.dataset.x==='rand'){qI.value=[...Array(8)].map(()=>Math.floor(Math.random()*200)).join(', ');run();}});
  algI.addEventListener('change',run);dirI.addEventListener('change',run);
  run();
}

/* ================= FILE ALLOCATION ================= */
function initFS(el){
  const body=el;const NB=48,LET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  body.innerHTML=`<div class="controls"><div class="seg" role="group" aria-label="${_('Ayırma yöntemi','Allocation method')}"><button data-m="contig" aria-pressed="true" type="button">${_('Bitişik','Contiguous')}</button><button data-m="linked" aria-pressed="false" type="button">${_('Bağlı','Linked')}</button><button data-m="indexed" aria-pressed="false" type="button">${_('Dizinli','Indexed')}</button></div>
    <label class="ctl" for="fs-size">${_('Yeni dosya boyutu','New file size')}</label><input id="fs-size" type="number" min="1" max="30" value="23"><button class="btn primary" data-x="new" type="button">${_('Dosya oluştur','Create file')}</button><button class="btn" data-x="del" type="button">${_('Seçileni sil','Delete selected')}</button><button class="btn" data-x="reset" type="button">${_('Diski sıfırla','Reset disk')}</button></div>
  <p class="note msg"></p>
  <div class="split"><div class="box"><h4>${_('Disk · 48 blok','Disk · 48 blocks')}</h4><div class="disk"></div><div class="stats" style="margin-top:12px"><div class="stat"><b class="fr">–</b><span>${_('boş blok','free blocks')}</span></div><div class="stat"><b class="lh">–</b><span>${_('en uzun boş dizi','largest free run')}</span></div><div class="stat"><b class="nf">–</b><span>${_('dosya','files')}</span></div></div></div>
  <div class="stack"><div class="box"><h4>${_('Dizin','Directory')}</h4><div class="scroll-x"><table class="t dir"></table></div></div><div class="box"><h4>${_('Seçili dosyanın son bloğunu okumak','Reading the last block of the selected file')}</h4><div class="calc cost" style="font-size:12.5px"></div><p class="muted mnote" style="font-size:13px;margin-top:10px"></p></div></div></div>`;
  let method='contig',blocks,files,sel=null,nextN=0,msg='',bad=false,rnd;
  const MN={contig:_('Sıralı ve doğrudan erişim hızlıdır. Dış parçalanmadan etkilenir ve dosyayı büyütmek zordur.','Fast sequential and direct access. Suffers from external fragmentation, and files are hard to grow.'),linked:_('Dış parçalanma yoktur ve dosyalar serbestçe büyür. Doğrudan erişim yavaştır ve her blok işaretçiye yer harcar. FAT bu işaretçileri diskin başındaki bir tabloda tutar.','No external fragmentation and files grow freely. Direct access is slow and every block spends space on a pointer. FAT keeps these pointers in a table at the start of the disk.'),indexed:_('Dış parçalanma olmadan doğrudan erişim sağlar. Her dosya, çok küçük olsa bile bir dizin bloğunun bedelini öder. Unix inode’ları doğrudan, tek, çift ve üç dolaylı işaretçiler kullanır.','Direct access without external fragmentation. Every file pays for an index block, even a tiny one. Unix inodes use direct, single-, double- and triple-indirect pointers.')};
  const free=()=>blocks.map((b,i)=>b.f?null:i).filter(i=>i!==null);
  const largest=()=>{let best=0,run=0;blocks.forEach(b=>{run=b.f?0:run+1;best=Math.max(best,run);});return best;};
  function create(size){
    const name=LET[nextN%26]+(nextN>=26?Math.floor(nextN/26):''),fl=free(),need=size+(method==='indexed'?1:0);
    if(fl.length<need){bad=true;msg=_(`Disk dolu: ${need} blok gerekli, ${fl.length} blok boş.`,`Disk full: ${need} blocks needed, ${fl.length} free.`);return false;}
    let list;
    if(method==='contig'){let run=0,start=-1,at=-1;for(let i=0;i<NB;i++){if(!blocks[i].f){if(!run)start=i;run++;if(run===size){at=start;break;}}else run=0;}
      if(at<0){bad=true;msg=_(`Dış parçalanma: ${fl.length} blok boş, ama en büyük bitişik boşluk ${largest()} blok. ${name} dosyası (${size} blok) sığmıyor. Sıkıştırma bunu çözer, ama bütün dosyaları taşımak gerekir.`,`External fragmentation: ${fl.length} blocks are free, but the largest contiguous hole is ${largest()}. File ${name} (${size} blocks) does not fit. Compaction would fix it, at the cost of moving every file.`);return false;}
      list=[...Array(size)].map((x,k)=>at+k);}
    else{const pool=[...fl];list=[];for(let k=0;k<need;k++)list.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]);}
    const f={name,size,ci:nextN,blocks:[],index:null};nextN++;
    if(method==='indexed'){f.index=list.shift();blocks[f.index]={f:name,idx:true};}
    list.forEach((b,k)=>{blocks[b]={f:name,pos:k,next:method==='linked'?(k<list.length-1?list[k+1]:-1):null};});
    f.blocks=list;files.push(f);bad=false;msg=_(`${name} dosyası ${size} blokla oluşturuldu.`,`Created file ${name} with ${size} blocks.`);return true;
  }
  function del(name){const f=files.find(x=>x.name===name);if(!f)return;[...f.blocks,...(f.index!=null?[f.index]:[])].forEach(b=>blocks[b]={f:null});files=files.filter(x=>x!==f);if(sel===name)sel=null;bad=false;msg=_(`${name} dosyası silindi. Blokları yeniden boş.`,`Deleted file ${name}. Its blocks are free again.`);}
  function reset(){blocks=[...Array(NB)].map(()=>({f:null}));files=[];sel=null;nextN=0;rnd=rng(11);[6,4,8,5,3].forEach(create);del('B');del('D');sel='C';
    bad=false;msg=method==='contig'?_('B ve D dosyaları silindi ve boşluk bıraktı. Dış parçalanmayla karşılaşmak için 23 bloklu bir dosya oluştur.','Files B and D were deleted and left holes. Create a 23-block file to hit external fragmentation.'):method==='linked'?_('Bloklar diske dağılmıştır. Her blok bir sonrakinin numarasını tutar.','Blocks are scattered across the disk. Each block stores the number of the next one.'):_('Her dosyanın, bütün veri bloklarını listeleyen bir dizin bloğu vardır.','Each file has an index block that lists all of its data blocks.');render();}
  function render(){
    const col={};files.forEach(f=>col[f.name]=pcol(f.ci));
    $('.disk',body).innerHTML=blocks.map((b,i)=>{
      if(!b.f)return `<button class="blk" data-b="${i}" type="button"><span>${i}</span><span></span></button>`;
      const extra=b.idx?_('dizin','idx'):method==='linked'?`→${b.next<0?'∅':b.next}`:method==='indexed'?`#${b.pos}`:'';
      return `<button class="blk used${sel&&sel!==b.f?' dim':''}${sel===b.f?' sel':''}" data-b="${i}" type="button" style="--c:${col[b.f]}"><span>${i}</span><b>${b.f}<span style="font-weight:400;font-size:10px;margin-left:3px">${extra}</span></b></button>`;}).join('');
    $('.fr',body).textContent=free().length;$('.lh',body).textContent=largest();$('.nf',body).textContent=files.length;
    const head=method==='contig'?`<th>${_('Dosya','File')}</th><th>${_('Başlangıç','Start')}</th><th>${_('Uzunluk','Length')}</th>`:method==='linked'?`<th>${_('Dosya','File')}</th><th>${_('Başlangıç','Start')}</th><th>${_('Son','End')}</th><th>${_('Uzunluk','Length')}</th>`:`<th>${_('Dosya','File')}</th><th>${_('Dizin bloğu','Index block')}</th><th>${_('Uzunluk','Length')}</th>`;
    $('.dir',body).innerHTML=`<thead><tr>${head}</tr></thead><tbody>${files.map(f=>{const sw=`<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${col[f.name]};margin-right:6px"></span>${f.name}`;
      const cells=method==='contig'?`<td class="n">${f.blocks[0]}</td><td class="n">${f.size}</td>`:method==='linked'?`<td class="n">${f.blocks[0]}</td><td class="n">${f.blocks[f.size-1]}</td><td class="n">${f.size}</td>`:`<td class="n">${f.index}</td><td class="n">${f.size}</td>`;
      return `<tr class="click${sel===f.name?' hl':''}" data-f="${f.name}"><td class="n">${sw}</td>${cells}</tr>`;}).join('')}</tbody>`;
    const f=files.find(x=>x.name===sel),k=f?f.size-1:0;
    $('.cost',body).innerHTML=!f?_('Dizinden ya da diskten bir dosya seç.','Select a file in the directory or on the disk.'):method==='contig'?`${_('Dosya','File')} ${f.name}, ${_('mantıksal blok','logical block')} ${k}<br>${_('adres = başlangıç','address = start')} + ${k} = ${f.blocks[0]} + ${k} = <b>${f.blocks[k]}</b><br><b>${_('1 disk okuması','1 disk read')}</b>`:
      method==='linked'?`${_('Dosya','File')} ${f.name}, ${_('mantıksal blok','logical block')} ${k}<br>${_(`${k} işaretçi izle`,`follow ${k} pointers`)}: ${[...f.blocks.slice(0,Math.min(6,k)),...(k>6?['…']:[]),`<b>${f.blocks[k]}</b>`].join(' → ')}<br><b>${_(`${k+1} disk okuması`,`${k+1} disk reads`)}</b>`:
      `${_('Dosya','File')} ${f.name}, ${_('mantıksal blok','logical block')} ${k}<br>${_(`${f.index} numaralı dizin bloğunu oku`,`read index block ${f.index}`)}: [${f.blocks.slice(0,8).join(', ')}${f.size>8?', …':''}]<br>${_(`${k}. girdi → veri bloğu`,`entry ${k} → data block`)} <b>${f.blocks[k]}</b><br><b>${_('2 disk okuması','2 disk reads')}</b> ${_('(dizin bloğu önbellekteyse 1)','(1 if the index block is cached)')}`;
    $('.mnote',body).textContent=MN[method];
    const m=$('.msg',body);m.textContent=msg;m.classList.toggle('bad',bad);
  }
  body.addEventListener('click',e=>{
    const m=e.target.closest('[data-m]');if(m){method=m.dataset.m;$$('[data-m]',body).forEach(b=>b.setAttribute('aria-pressed',b===m));reset();return;}
    const b=e.target.closest('[data-b]');if(b){sel=blocks[+b.dataset.b].f||null;render();return;}
    const r=e.target.closest('[data-f]');if(r){sel=r.dataset.f;render();return;}
    const x=e.target.closest('[data-x]');if(!x)return;
    if(x.dataset.x==='new'){create(clamp(parseInt($('#fs-size',body).value,10)||1,1,30));render();}
    if(x.dataset.x==='del'){if(sel)del(sel);else{bad=false;msg=_('Önce bir dosya seç.','Select a file first.');}render();}
    if(x.dataset.x==='reset')reset();
  });
  reset();
}

/* ================= açılış ================= */
const INIT={proc:initProc,amdahl:initAmdahl,sched:initSched,pc:initPC,dine:initDine,paging:initPaging,repl:initRepl,disk:initDisk,fs:initFS};
const KEY=Object.prototype.hasOwnProperty.call(INIT,Q.get('k'))?Q.get('k'):'proc';
const root=document.getElementById('root');root.className='k-'+KEY;
INIT[KEY](root);
/* yükseklik: içerikten ölçülür; site iframe’i buna göre boyutlar */
if(parent!==window){let h=0;new ResizeObserver(()=>{const v=Math.ceil(root.getBoundingClientRect().height);if(v!==h){h=v;parent.postMessage({esof:'h',v},'*');}}).observe(root);}
