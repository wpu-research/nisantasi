/* 3B sahne motoru (three.js r128).
   Bir kare = düğüm listesi. Aynı id'li düğümler kareler ve adımlar arasında kayarak hareket eder.
   Eksenler: +x sağ-aşağı, +z sol-aşağı (kameraya doğru), +y yukarı. x,z = nesnenin merkezi, y = tabanı.
   Kamera her adımda bütün kareleri içine alacak şekilde kendini ayarlar. */
'use strict';
let LANG='tr';
const _=(tr,en)=>LANG==='tr'?tr:en;
const LESSONS=[];
const lesson=f=>LESSONS.push(f);

/* ---- düğüm kurucular ----
   ortak o: c renk adı · hot vurgulu · dim soluk · ghost saydam (boş yer) · sub alt satır · fs punto (birim) · mono */
const P=(id,x,z,w,d,label='',o={})=>({k:'plat',id,x,y:0,z,w,h:.45,d,label,face:'front',c:'plat',r:.22,...o});      // platform, etiketi ön yüzde
const B=(id,x,y,z,w,h,d,label='',o={})=>({k:'box',id,x,y,z,w,h,d,label,face:'top',c:'idle',r:.12,...o});            // blok; o.face 'top' | 'front'
const M=(kind,id,x,y,z,o={})=>({k:'model',kind,id,x,y,z,s:1,rot:0,label:'',...o});                                  // hazır model
const L=(id,pts,o={})=>({k:'pipe',id,pts,c:'muted',...o});                                                          // boru; o.flow akış, o.back ters yön, o.th kalınlık
const T=(id,x,y,z,label,o={})=>({k:'tag',id,x,y,z,label,c:'ink',fs:.36,...o});                                      // hep kameraya bakan etiket; o.pill zeminli
const K=(id,x,y,z,label='',o={})=>({k:'ball',id,x,y,z,label,c:'accent',rad:.26,...o});                              // hareketli paket / jeton
const F=(c,...n)=>({c,n:joinPipes(n.flat(Infinity).filter(Boolean))});
/* Bağlantılar parçalara tam değsin: ucu bir parçanın az önünde biten boru parçaya uzatılır, içine giren yüzeyde kesilir,
   zeminin üstünde havada kalan zemine iner. Serbest duran çizgi (eksen, sınır, hareket oku) için L(...,{free:1}). */
function joinPipes(ns){
  const S=ns.filter(n=>n.k==='plat'||n.k==='box'||n.k==='model').map(n=>({n,b:bounds(n)}));if(!S.length)return ns;
  const fix=(n,pts,th,arrow)=>{ // pts'nin SON ucunu bağlar
    const e=V3(...pts[pts.length-1]),q=V3(...pts[pts.length-2]),d=e.clone().sub(q),len=d.length();if(len<.05)return pts;d.normalize();
    const inn=S.filter(s=>s.n.k==='box'&&s.b.clone().expandByScalar(-.02).containsPoint(e)&&!s.b.containsPoint(q)).sort((a,b)=>a.b.getSize(V3(0,0,0)).length()-b.b.getSize(V3(0,0,0)).length())[0];
    const put=p=>[...pts.slice(0,-1),[p.x,p.y,p.z]];
    if(inn){const h=new THREE.Ray(q,d).intersectBox(inn.b,V3(0,0,0));return h&&h.distanceTo(q)>.12?put(h):pts}
    if(S.some(s=>s.b.distanceToPoint(e)<.04))return pts;
    let best=null,bd=1.05;const ray=new THREE.Ray(e,d);S.forEach(s=>{if(s.b.containsPoint(q))return;const h=ray.intersectBox(s.b,V3(0,0,0));if(h){const k=h.distanceTo(e)+(s.n.k==='model'?.1:0);if(k<bd){bd=k;best=k}}});
    if(best!==null)return put(e.clone().addScaledVector(d,best));
    const under=S.filter(s=>e.x>=s.b.min.x&&e.x<=s.b.max.x&&e.z>=s.b.min.z&&e.z<=s.b.max.z&&s.b.max.y<e.y).sort((a,b)=>b.b.max.y-a.b.max.y)[0];
    if(under&&e.y-under.b.max.y<.95){const g=e.y-under.b.max.y;return Math.abs(d.y)>.7||!arrow||g>th*6.5?[...pts,[e.x,under.b.max.y,e.z]]:put(V3(e.x,under.b.max.y+th,e.z))}
    const near=S.map(s=>[s.b.distanceToPoint(e),s]).sort((a,b)=>a[0]-b[0])[0];
    return near[0]<(n.id==='mv'?.4:.75)?put(near[1].b.clampPoint(e,V3(0,0,0))):pts};
  return ns.map(n=>{if(n.k!=='pipe'||n.free||n.pts.length<2)return n;const th=n.th||.055;let p=fix(n,n.pts,th,!n.plain);p=fix(n,[...p].reverse(),th,false).reverse();return{...n,pts:p}});
}

/* hazır modellerin taban ölçüleri [w,h,d] (s=1) */
const MODELS={cpu:[2.4,.62,2.4],ram:[2.6,1.15,.32],disk:[1.3,1.35,1.3],ssd:[1.5,.3,2],screen:[1.9,1.75,.7],keys:[2.2,.28,1],clock:[1.3,.32,1.3],app:[1.5,1.25,.2],nic:[1.4,.75,1],doc:[1,1.25,.12],lock:[.8,1.1,.4],gear:[1.3,.35,1.3],server:[1.2,2,1.2],
  and:[1.9,.4,1.3],or:[1.9,.4,1.3],xor:[1.9,.4,1.3],not:[1.5,.4,1.1],nand:[2.1,.4,1.3],nor:[2.1,.4,1.3],xnor:[2.1,.4,1.3],lamp:[.9,1.25,.9]};   // kapılar: girişler -x, çıkış +x ucunda; lamp: hot = yanıyor

const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim();
let PAL={};
function readPalette(){PAL={};['bg','surface','ink','muted','line','accent','on','ok','bad','idle','hw','kern','usr','plat','metal','dark','gold','glass','p1','p2','p3','p4','p5','p6'].forEach(n=>PAL[n]=new THREE.Color(cssv(n)||'#888'))}
const col=n=>PAL[n]||PAL.idle;
const mix=(a,b,t)=>a.clone().lerp(b,t);

/* ---- yazı dokuları ---- */
const PX=110;let lintSink=null;
function textTex(lines,sub,w,h,{fs,mono,color,subColor,bold}){
  const c=document.createElement('canvas'),k=Math.min(PX,1600/Math.max(w,h));c.width=Math.max(8,Math.ceil(w*k));c.height=Math.max(8,Math.ceil(h*k));
  const g=c.getContext('2d'),fam=mono?'"JetBrains Mono",monospace':'"Bricolage Grotesque","Segoe UI",sans-serif',sf='"JetBrains Mono",monospace';
  const font=s=>`${bold?700:600} ${s*k}px ${fam}`,sfont=s=>`500 ${s*k}px ${sf}`;
  let s=fs;const SUB=.66,fit=()=>{g.font=font(s);let mw=Math.max(...lines.map(l=>g.measureText(l).width));if(sub){g.font=sfont(s*SUB);mw=Math.max(mw,g.measureText(sub).width)}
    const th=(lines.length*1.15+(sub?SUB*1.35:0))*s*k;return mw<=c.width*.92&&th<=c.height*.96};
  while(!fit()&&s>.06)s*=.94;
  if(lintSink)lintSink(s,lines.join(' '));
  const tot=(lines.length*1.15+(sub?SUB*1.35:0))*s*k;let y=(c.height-tot)/2+s*k*.575;g.textAlign='center';g.textBaseline='middle';
  g.font=font(s);g.fillStyle='#'+color.getHexString();lines.forEach(l=>{g.fillText(l,c.width/2,y);y+=s*k*1.15});
  if(sub){g.font=sfont(s*SUB);g.fillStyle='#'+subColor.getHexString();g.fillText(sub,c.width/2,y-s*k*.575+s*SUB*k*.75)}
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t;
}

/* ---- geometri ---- */
function roundBox(w,h,d,r){
  r=Math.min(r,w/2-.01,d/2-.01);const s=new THREE.Shape(),x=-w/2,y=-d/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+d-r);s.absarc(x+w-r,y+d-r,r,0,Math.PI/2);s.lineTo(x+r,y+d);s.absarc(x+r,y+d-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);
  const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5});g.rotateX(-Math.PI/2);return g;
}
class Kit{ // tek düğümün parçalarını kurar
  constructor(n){this.n=n;this.g=new THREE.Group();this.op=n.dim?.28:n.ghost?.16:1}
  mat(c){return new THREE.MeshLambertMaterial({color:c,transparent:this.op<1,opacity:this.op,depthWrite:this.op===1})}
  add(geo,c,x=0,y=0,z=0,edge=true,cast=true){
    const m=new THREE.Mesh(geo,this.mat(c));m.position.set(x,y,z);m.castShadow=cast&&this.op===1;m.receiveShadow=this.op===1;
    if(edge){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geo,32),new THREE.LineBasicMaterial({color:mix(c,PAL.dark,.62),transparent:true,opacity:this.op<1?(this.n.ghost?.75:.35):.9}));m.add(e)}
    this.g.add(m);return m}
  box(w,h,d,c,x,y,z,r=.06,edge=true){return this.add(roundBox(w,h,d,r),c,x,y,z,edge)}
  cyl(r,h,c,x,y,z,seg=40){const g=new THREE.CylinderGeometry(r,r,h,seg);g.translate(0,h/2,0);return this.add(g,c,x,y,z)}
  live(f){if(this.op===1)(this.g.userData.live=this.g.userData.live||[]).push(f)}   // kendi hareketi: f(saniye); soluk/boş nesne ve sabit karede (PDF, azaltılmış hareket) çalışmaz
  blink(m,o){const a=m.material.color.clone(),b=mix(a,PAL.dark,.6);this.live(t=>m.material.color.copy(a).lerp(b,.5+.5*Math.sin(t*4+o)))}
  text(face,w,h,x,y,z,o){
    const lines=String(o.label).split('\n'),t=textTex(lines,o.sub,w,h,o);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:this.n.dim?.45:1,polygonOffset:true,polygonOffsetFactor:-2}));
    m.position.set(x,y,z);if(face==='top')m.rotation.x=-Math.PI/2;m.renderOrder=3;this.g.add(m);return m}
}
function tones(n){
  const base=col(n.c);if(n.k==='plat')return{fill:n.hot?mix(PAL.plat,PAL.accent,.45):PAL.plat,text:PAL.ink,sub:PAL.muted};
  if(n.hot)return{fill:base,text:PAL.on,sub:PAL.on};
  return{fill:mix(base,PAL.surface,.62),text:PAL.ink,sub:mix(PAL.ink,PAL.muted,.5)};
}
const BUILD={
  plat(k,n){BUILD.box(k,n)},
  box(k,n){
    const t=tones(n);k.box(n.w,n.h,n.d,t.fill,0,0,0,n.r);
    if(n.label!==''||n.sub){const o={label:n.label,sub:n.sub,fs:n.fs||(n.k==='plat'?.34:.4),mono:n.mono,color:t.text,subColor:t.sub};
      if(n.face==='front')k.text('front',n.w*.94,n.h*.96,0,n.h/2,n.d/2+.012,o);else k.text('top',n.w*.94,n.d*.94,0,n.h+.012,0,o)}
  },
  ball(k,n){
    const m=k.add(new THREE.SphereGeometry(n.rad,28,20),col(n.c),0,n.rad,0,false);m.material.emissive=col(n.c).clone().multiplyScalar(.35);
    if(n.label)k.g.add(sprite(n.label,{fs:.32,c:'ink',pill:1,mono:1,y:n.rad*2+.34}));
  },
  tag(k,n){k.g.add(sprite(n.label,n))},
  model(k,n){
    const h=n.hot,a=n.c?col(n.c):null,A=PAL.accent,lab=(face,w,hh,x,y,z,c=PAL.ink,fs=.4)=>n.label&&k.text(face,w,hh,x,y,z,{label:n.label,sub:n.sub,fs:n.fs||fs,color:c,subColor:c});
    const me=h?mix(PAL.metal,A,.75):a?mix(PAL.metal,a,.45):PAL.metal;
    switch(n.kind){
    case'cpu':{for(let i=0;i<8;i++){const p=-1.0+i*.286;for(const[x,z,w,d]of[[p,1.2,.12,.26],[1.2,p,.26,.12],[p,-1.2,.12,.26],[-1.2,p,.26,.12]])k.box(w,.12,d,PAL.gold,x,0,z,.02,false)}
      k.box(2.3,.26,2.3,PAL.dark,0,.1,0,.1);k.box(1.72,.24,1.72,me,0,.36,0,.12);lab('top',1.6,1.5,0,.612,0,h?PAL.on:PAL.ink,.56);break}
    case'ram':{k.box(2.6,.95,.14,h?mix(PAL.usr,A,.8):a||PAL.usr,0,.18,0,.03);k.box(2.3,.2,.1,PAL.gold,0,0,0,.02);for(let i=0;i<4;i++)k.box(.44,.52,.1,PAL.dark,-.93+i*.62,.42,.1,.02);break}
    case'disk':for(let i=0;i<3;i++)k.cyl(.65,.4,i===2&&h?A:me,0,i*.45,0);k.cyl(.12,.06,PAL.dark,0,1.3,0,16);{const m=k.box(.34,.03,.09,PAL.dark,0,1.3,0,.02,false);m.geometry.translate(.36,0,0);k.live(t=>m.rotation.y=-t*2.4)}break;
    case'ssd':k.box(1.5,.24,2,h?A:PAL.dark,0,0,0,.08);k.box(1.2,.05,1.2,me,0,.24,-.2,.05);lab('top',1.1,1,0,.3,-.2);break;
    case'screen':k.box(.9,.08,.7,me,0,0,0,.2);k.box(.16,.45,.12,me,0,.08,-.05,.03);k.box(1.9,1.25,.14,me,0,.48,0,.04);k.box(1.68,1.02,.04,h?A:PAL.glass,0,.6,.08,.01);lab('front',1.6,.95,0,1.11,.11,PAL.on,.34);break;
    case'keys':k.box(2.2,.18,1,me,0,0,0,.1);for(let r=0;r<3;r++)for(let i=0;i<8;i++)k.box(.2,.08,.22,h&&(i+r)%3===0?A:PAL.surface,-.86+i*.246,.18,-.29+r*.29,.03,false);break;
    case'clock':{k.cyl(.65,.26,me,0,0,0);k.cyl(.54,.03,PAL.surface,0,.26,0);for(let i=0;i<12;i++){const t=i*Math.PI/6,m=k.box(.03,.02,.1,PAL.dark,Math.sin(t)*.45,.29,Math.cos(t)*.45,.01,false);m.rotation.y=t}
      const p=n.t??.12,hand=k.box(.06,.03,.42,h?A:PAL.dark,0,.3,0,.02,false);hand.geometry.translate(0,0,-.17);hand.rotation.y=-p*Math.PI*2;if(n.t===undefined)k.live(t=>hand.rotation.y=-(p+t/8)*Math.PI*2);break}
    case'app':k.box(1.5,1.2,.12,PAL.surface,0,0,0,.02);k.box(1.5,.22,.14,h?A:a||PAL.usr,0,.98,0,.02);lab('front',1.36,.9,0,.49,.075,PAL.ink,.32);break;
    case'nic':k.box(1.4,.36,1,h?A:PAL.dark,0,0,0,.1);k.cyl(.04,.6,PAL.dark,-.5,.3,-.3,10);k.cyl(.04,.6,PAL.dark,.5,.3,-.3,10);for(let i=0;i<3;i++)k.blink(k.box(.1,.04,.1,PAL.ok,-.4+i*.25,.36,.25,.04,false),i*2.1);break;
    case'doc':k.box(1,1.25,.08,PAL.surface,0,0,0,.02);for(let i=0;i<4;i++)if(!n.label)k.box(i===3?.4:.7,.06,.03,h?A:a||PAL.muted,i===3?-.15:0,.95-i*.22,.05,.01,false);lab('front',.9,1.1,0,.62,.06,PAL.ink,.28);break;
    case'lock':{k.box(.8,.6,.36,h?A:n.open?PAL.ok:PAL.gold,0,0,0,.08);const s=new THREE.TorusGeometry(.25,.065,10,24,Math.PI);const m=k.add(s,PAL.metal,n.open?.22:0,.6,0,false);if(n.open)m.rotation.z=.35;k.cyl(.07,.02,PAL.dark,0,.6,0,12);break}
    case'gear':{const r=.5;k.cyl(r,.3,me,0,0,0);for(let i=0;i<8;i++){const t=i*Math.PI/4,m=k.box(.22,.3,.24,me,Math.sin(t)*(r+.06),0,Math.cos(t)*(r+.06),.03);m.rotation.y=t}k.cyl(.18,.32,PAL.dark,0,0,0,20);const q=new THREE.Group();q.add(...k.g.children);k.g.add(q);k.live(t=>q.rotation.y=t*.6);break}
    case'server':for(let i=0;i<4;i++){k.box(1.2,.44,1.2,i===3&&h?A:me,0,i*.49,0,.06);k.blink(k.box(.1,.08,.03,PAL.ok,.4,i*.49+.18,.61,.01,false),i*1.7);k.box(.5,.06,.03,PAL.dark,-.2,i*.49+.19,.61,.01,false)}break;
    case'and':case'or':case'xor':case'not':case'nand':case'nor':case'xnor':{
      const K0=n.kind,neg=/^n|xn/.test(K0),b=K0.replace(/^nand$/,'and').replace(/^nor$/,'or').replace(/^xnor$/,'xor'),S=new THREE.Shape(),cc=h?A:mix(a||PAL.kern,PAL.surface,.45);
      if(b==='and'){S.moveTo(-.8,-.65);S.lineTo(.15,-.65);S.absarc(.15,0,.65,-Math.PI/2,Math.PI/2);S.lineTo(-.8,.65);S.lineTo(-.8,-.65)}
      else if(b==='not'){S.moveTo(-.65,-.55);S.lineTo(.45,0);S.lineTo(-.65,.55);S.lineTo(-.65,-.55)}
      else{S.moveTo(-.8,-.65);S.quadraticCurveTo(.35,-.65,.85,0);S.quadraticCurveTo(.35,.65,-.8,.65);S.quadraticCurveTo(-.4,0,-.8,-.65)}
      const G=s=>{const q=new THREE.ExtrudeGeometry(s,{depth:.38,bevelEnabled:false,curveSegments:18});q.rotateX(-Math.PI/2);return q};k.add(G(S),cc);
      if(b==='xor'){const R=new THREE.Shape();R.moveTo(-.95,-.65);R.quadraticCurveTo(-.55,0,-.95,.65);R.lineTo(-.87,.65);R.quadraticCurveTo(-.47,0,-.87,-.65);R.lineTo(-.95,-.65);k.add(G(R),cc)}
      if(neg)k.cyl(.12,.3,PAL.surface,b==='not'?.58:b==='and'?.93:.97,.04,0,20);
      lab('top',b==='not'?.75:1.1,.7,b==='not'?-.27:-.05,.395,0,h?PAL.on:PAL.ink,.32);break}
    case'lamp':{k.cyl(.4,.3,PAL.dark,0,0,0,28);k.cyl(.22,.14,PAL.metal,0,.3,0,24);const m=k.add(new THREE.SphereGeometry(.4,28,20),h?PAL.gold:PAL.metal,0,.82,0,false);if(h)m.material.emissive=PAL.gold.clone().multiplyScalar(.55);break}
    default:throw Error('model yok: '+n.kind)}
    k.g.scale.setScalar(n.s);k.g.rotation.y=n.rot*Math.PI/180;
  },
  pipe(k,n){
    const p=n.pts.map(a=>V3(...a)),path=new THREE.CurvePath(),G=k.g.userData.grow={seg:[],joint:[],len:0};
    for(let i=1;i<p.length;i++)path.add(new THREE.LineCurve3(p[i-1],p[i]));
    const th=n.th||.055,c=n.dim?mix(col(n.c),PAL.bg,.6):col(n.c);
    for(let i=1;i<p.length;i++){const v=p[i].clone().sub(p[i-1]),len=v.length();if(len<.01)continue;const g=new THREE.CylinderGeometry(th,th,len,12);g.translate(0,len/2,0);const m=k.add(g,c,p[i-1].x,p[i-1].y,p[i-1].z,false);m.quaternion.setFromUnitVectors(V3(0,1,0),v.normalize());G.seg.push({m,len,a:p[i-1],v:v.clone()});G.len+=len}
    p.slice(1,-1).forEach(q=>G.joint.push(k.add(new THREE.SphereGeometry(th,12,8),c,q.x,q.y,q.z,false)));
    if(!n.plain){const e=p[p.length-1],q=p[p.length-2],v=e.clone().sub(q).normalize(),g=new THREE.ConeGeometry(th*2.8,th*6,16);g.translate(0,-th*3,0);const m=k.add(g,c,e.x,e.y,e.z,false);m.quaternion.setFromUnitVectors(V3(0,1,0),v);G.cone=m}
    if(n.flow){k.g.userData.flow=[];const len=path.getLength(),cnt=Math.max(1,Math.round(len/1.5));for(let i=0;i<cnt;i++){const b=k.add(new THREE.SphereGeometry(th*2.1,14,10),mix(c,PAL.surface,.45),0,0,0,false,false);k.g.userData.flow.push({b,o:i/cnt,path,len,back:n.back})}}
  }
};
function sprite(label,n){
  const lines=String(label).split('\n'),c=document.createElement('canvas'),g=c.getContext('2d'),fs=n.fs||.36,k=PX,f=`600 ${fs*k}px ${n.mono?'"JetBrains Mono",monospace':'"Bricolage Grotesque","Segoe UI",sans-serif'}`;
  g.font=f;const w=Math.max(...lines.map(l=>g.measureText(l).width))+fs*k*.9,h=lines.length*fs*k*1.2+fs*k*.5;c.width=Math.ceil(w);c.height=Math.ceil(h);g.font=f;g.textAlign='center';g.textBaseline='middle';
  if(n.pill){g.fillStyle='#'+PAL.surface.getHexString();g.strokeStyle='#'+col(n.c==='ink'?'line':n.c).getHexString();g.lineWidth=4;const r=Math.min(h/2-3,fs*k*.5);g.beginPath();g.moveTo(3+r,3);g.arcTo(w-3,3,w-3,h-3,r);g.arcTo(w-3,h-3,3,h-3,r);g.arcTo(3,h-3,3,3,r);g.arcTo(3,3,w-3,3,r);g.closePath();g.fill();g.stroke()}
  else{g.lineWidth=fs*k*.28;g.lineJoin='round';g.strokeStyle='#'+PAL.bg.getHexString();lines.forEach((l,i)=>g.strokeText(l,w/2,fs*k*.25+(i+.5)*fs*k*1.2))}
  g.fillStyle='#'+col(n.c).getHexString();lines.forEach((l,i)=>g.fillText(l,w/2,fs*k*.25+(i+.5)*fs*k*1.2));
  const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,opacity:n.dim?.4:1}));s.scale.set(w/k,h/k,1);s.renderOrder=20;if(n.k!=='tag')s.position.y=n.y||0;s.userData.size=[w/k,h/k];return s;
}
/* düğümün dünya kutusu: kamera sığdırma ve denetim için */
function bounds(n){
  if(n.k==='pipe'){const b=new THREE.Box3();n.pts.forEach(p=>b.expandByPoint(V3(...p)));return b}
  if(n.k==='tag'){const l=String(n.label).split('\n'),w=Math.max(...l.map(s=>s.length))*n.fs*.3,h=l.length*n.fs*.6;return new THREE.Box3(V3(n.x-w*.78,n.y-h,n.z-w*.78),V3(n.x+w*.78,n.y+h,n.z+w*.78))}
  let w,h,d;if(n.k==='ball'){w=h=d=n.rad*2;if(n.label)h+=.6}else if(n.k==='model'){[w,h,d]=MODELS[n.kind].map(v=>v*n.s);if(Math.abs(n.rot%180)===90)[w,d]=[d,w]}else({w,h,d}=n);
  return new THREE.Box3(V3(n.x-w/2,n.y,n.z-d/2),V3(n.x+w/2,n.y+h,n.z+d/2));
}
/* boruyu u oranında (0–1) çizer; ok ucu çizilen yerin başında ilerler */
function growPipe(g,u){const G=g.userData.grow;if(!G)return;let L=u*G.len,tip=null;
  G.seg.forEach((s,i)=>{const f=Math.max(0,Math.min(1,L/s.len));L-=s.len;s.m.visible=f>0;s.m.scale.y=Math.max(f,.001);if(G.joint[i])G.joint[i].visible=f>=1;if(f>0)tip=[s,f]});
  if(G.cone){G.cone.visible=!!tip;if(tip){G.cone.position.copy(tip[0].a).addScaledVector(tip[0].v,tip[0].len*tip[1]);G.cone.quaternion.setFromUnitVectors(V3(0,1,0),tip[0].v)}}
  (g.userData.flow||[]).forEach(f=>f.b.visible=u>=1)}
/* bir grubun bütün malzemelerini o oranında görünür yapar; 1'de eski hâline döner */
function fadeTo(g,o){g.traverse(m=>{const a=m.material;if(!a)return;const u=a.userData;if(u.o===undefined){u.o=a.opacity;u.t=a.transparent;u.c=m.castShadow}
  a.opacity=u.o*o;a.transparent=o<1||u.t;m.castShadow=u.c&&o>.5})}
const outBack=t=>1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

class Stage{
  constructor(canvas,{preserve=false}={}){
    this.cv=canvas;this.r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:preserve});this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
    this.sc=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);this.m=new Map();this.gone=[];this.fx=[];
    this.hemi=new THREE.HemisphereLight(0xffffff,0xcfd6df,.72);this.sun=new THREE.DirectionalLight(0xffffff,.42);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.radius=5;this.sun.shadow.bias=-.0012;
    this.sc.add(this.hemi,this.sun,this.sun.target);
    this.ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.16}));this.ground.rotation.x=-Math.PI/2;this.ground.position.y=-.01;this.ground.receiveShadow=true;this.sc.add(this.ground);
    this.view={az:36,el:36,cx:0,cy:0,cz:0,half:5};this.goal={...this.view};this.off={az:0,el:0};this.instant=false;this.tw=0;this.last=0;this.dirty=true;this.dead=false;
    this.theme();this.drag();this.ro=new ResizeObserver(()=>{this.size();this.dirty=true});this.ro.observe(canvas.parentElement);this.size();
    const loop=t=>{if(this.dead)return;if(!this.pause)this.tick(t);requestAnimationFrame(loop)};requestAnimationFrame(loop);
  }
  theme(){readPalette();if(this.grid){this.sc.remove(this.grid)}this.grid=new THREE.GridHelper(60,40,PAL.line,PAL.line);this.grid.material.transparent=true;this.grid.material.opacity=.32;this.grid.position.y=-.02;this.sc.add(this.grid);
    const f=this.frame;for(const e of this.m.values())this.sc.remove(e.g);this.m.clear();if(f){const i=this.instant;this.instant=true;this.show(f);this.instant=i}}
  size(){const e=this.cv.parentElement,w=this.fixed?this.fixed[0]:e.clientWidth,h=this.fixed?this.fixed[1]:e.clientHeight;if(!w||!h)return;this.r.setPixelRatio(this.fixed?1:Math.min(2,devicePixelRatio));this.r.setSize(w,h,false);this.asp=w/h}
  drag(){let s=null;const c=this.cv;c.addEventListener('pointerdown',e=>{s=[e.clientX,e.clientY,this.off.az,this.off.el];c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(!s)return;this.off.az=Math.max(-75,Math.min(75,s[2]-(e.clientX-s[0])*.3));this.off.el=Math.max(-24,Math.min(48,s[3]+(e.clientY-s[1])*.2));this.dirty=true});
    const up=()=>s=null;c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('dblclick',()=>{this.off={az:0,el:0};this.dirty=true})}
  /* kamerayı adımın bütün karelerine göre ayarlar */
  fit(step,cut){
    const[az,el]=step.cam||[36,36],box=new THREE.Box3();step.frames.forEach(f=>f.n.forEach(n=>box.union(bounds(n))));
    const c=box.getCenter(V3(0,0,0)),dir=this.dir(az,el),up=V3(0,1,0),rt=up.clone().cross(dir).normalize(),u=dir.clone().cross(rt);let l=1e9,r=-1e9,b=1e9,t=-1e9;
    step.frames.forEach(f=>f.n.forEach(n=>{const q=bounds(n);for(let i=0;i<8;i++){const p=V3(i&1?q.max.x:q.min.x,i&2?q.max.y:q.min.y,i&4?q.max.z:q.min.z).sub(c),x=p.dot(rt),y=p.dot(u);l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)}}));
    c.add(rt.multiplyScalar((l+r)/2)).add(u.multiplyScalar((b+t)/2));
    this.goal={az,el,cx:c.x,cy:c.y,cz:c.z,hw:(r-l)/2+.5,hh:(t-b)/2+.45};this.from={...this.view};this.camT=this.instant||cut||this.view.hw===undefined?1:0;if(cut)this.clear();if(this.camT===1)this.view={...this.goal};this.off={az:0,el:0};this.dirty=true;
  }
  dir(az,el){const a=az*Math.PI/180,e=el*Math.PI/180;return V3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))}
  clear(){for(const e of this.m.values())this.drop(e);this.m.clear();this.gone.forEach(e=>this.drop(e));this.gone=[];this.fx.forEach(f=>this.drop(f));this.fx=[]}
  /* Geliş sırası bütün derslerde aynı: önce zeminler (alttan), sonra parçalar (üstten, sırayla), en son bağlantılar (çizilerek). */
  plan(fr){
    const nw=fr.n.filter(n=>!this.m.has(n.id)),A=nw.filter(n=>n.k==='plat'),C=nw.filter(n=>n.k==='pipe'),B=nw.filter(n=>n.k!=='plat'&&n.k!=='pipe'),d=new Map();
    const sa=Math.min(.13,.7/Math.max(1,A.length)),t1=A.length?A.length*sa+.22:0,sb=Math.min(.09,.75/Math.max(1,B.length)),t2=t1+(B.length?B.length*sb+.18:0),sc=Math.min(.14,.6/Math.max(1,C.length));
    A.forEach((n,i)=>d.set(n.id,i*sa));B.forEach((n,i)=>d.set(n.id,t1+i*sb));C.forEach((n,i)=>d.set(n.id,t2+i*sc));return d}
  show(fr){
    this.frame=fr;const seen=new Set(),when=this.instant?null:this.plan(fr);
    fr.n.forEach(n=>{
      seen.add(n.id);const pos=n.k==='pipe'?V3(0,0,0):V3(n.x,n.y+(n.hot&&n.k==='box'&&!n.flat?.1:0),n.z),sig=JSON.stringify({...n,x:0,y:0,z:0});let e=this.m.get(n.id);
      if(!e||e.sig!==sig){
        const k=new Kit(n);BUILD[n.k](k,n);const old=e;e={g:k.g,sig,n,base:k.g.scale.x,s0:V3(1,1,1),t:1,pos:pos.clone(),dl:0,it:1};
        if(old){if(old.n.k===n.k){e.pos.copy(old.pos);e.dl=old.dl;e.it=old.it;if(n.w&&old.n.w){e.s0.set(old.n.w/n.w,old.n.h/n.h,old.n.d/n.d);e.t=0}}this.drop(old)}
        else if(!this.instant){e.it=0;e.dl=when.get(n.id)||0}
        this.sc.add(e.g);this.m.set(n.id,e);this.place(e);
      }
      e.n=n;e.p0=e.pos.clone();e.p1=pos;
      if(this.instant){e.t=1;e.s0.set(1,1,1);if(e.it<1){e.it=1;fadeTo(e.g,1);growPipe(e.g,1)}e.pos.copy(pos);e.g.position.copy(pos);e.g.scale.setScalar(e.base)}else if(!e.p0.equals(pos)||e.t<1)e.t=0;
    });
    for(const[id,e]of this.m)if(!seen.has(id)){this.m.delete(id);if(this.instant||e.it===0)this.drop(e);else{e.ft=1;this.gone.push(e)}}
    this.dirty=true;
  }
  /* geliş anının görünümü: e.it 0–1 */
  place(e){
    const p=e.it<=0?0:e.it,k=e.n.k;e.g.visible=p>0||e.it>=1;if(e.it>=1){e.g.position.copy(e.pos);return}
    if(k==='pipe'){growPipe(e.g,ease(p));return}
    const off=k==='plat'?-1.1*(1-ease(p)):k==='tag'?.25*(1-ease(p)):1.5*(1-outBack(p));e.g.position.copy(e.pos);e.g.position.y+=off;fadeTo(e.g,Math.min(1,p*1.6))}
  ring(e){const n=e.n,w=n.w/2,d=n.d/2,g=new THREE.BufferGeometry().setFromPoints([V3(-w,0,-d),V3(w,0,-d),V3(w,0,d),V3(-w,0,d)]),l=new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:PAL.accent,transparent:true,opacity:.8}));
    l.position.set(e.pos.x,Math.max(.015,e.pos.y+.015),e.pos.z);this.sc.add(l);this.fx.push({g:l,t:0,w:n.w,d:n.d})}
  drop(e){this.sc.remove(e.g);e.g.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}})}
  tick(now){
    const dt=Math.min(.05,(now-this.last)/1000||0);this.last=now;let act=this.dirty;this.dirty=false;
    if(this.camT<1){this.camT=Math.min(1,this.camT+dt/.8);const t=ease(this.camT);for(const k in this.goal)this.view[k]=this.from[k]+(this.goal[k]-this.from[k])*t;act=true}
    for(const e of this.gone){e.ft-=dt/.22;fadeTo(e.g,Math.max(0,e.ft));act=true;if(e.ft<=0)this.drop(e)}this.gone=this.gone.filter(e=>e.ft>0);
    for(const f of this.fx){f.t=Math.min(1,f.t+dt/.8);const x=1.7*ease(f.t);f.g.scale.set(1+x/f.w,1,1+x/f.d);f.g.material.opacity=.8*(1-f.t);act=true;if(f.t>=1)this.drop(f)}this.fx=this.fx.filter(f=>f.t<1);
    for(const e of this.m.values()){
      if(e.t<1){e.t=Math.min(1,e.t+dt/.75);const t=ease(e.t);e.pos.lerpVectors(e.p0,e.p1,t);
        if(e.n.k!=='pipe')e.g.scale.set(e.base*(e.s0.x+(1-e.s0.x)*t),e.base*(e.s0.y+(1-e.s0.y)*t),e.base*(e.s0.z+(1-e.s0.z)*t));this.place(e);act=true;if(e.t===1)e.s0.set(1,1,1)}
      if(e.it<1){act=true;if(e.dl>0)e.dl-=dt;else{e.it=Math.min(1,e.it+dt/(e.n.k==='plat'?.5:e.n.k==='pipe'?.55:.45));this.place(e);if(e.it===1){fadeTo(e.g,1);growPipe(e.g,1);if(e.n.k==='plat'&&e.n.w*e.n.d>3)this.ring(e)}}}
      const fl=e.g.userData.flow;if(fl){const T=this.instant?.35:now/1000;fl.forEach(f=>{let u=(T*1.6/f.len+f.o)%1;if(f.back)u=1-u;f.b.position.copy(f.path.getPointAt(u))});if(!this.instant)act=true}
      const lv=e.g.userData.live;if(lv&&!this.instant){lv.forEach(f=>f(now/1000));act=true}
    }
    if(act&&!document.hidden)this.draw();
  }
  draw(){
    const v=this.view,hw=v.hw||5,hh=v.hh||5,H=Math.max(hh,hw/this.asp),c=this.cam;c.left=-H*this.asp;c.right=H*this.asp;c.top=H;c.bottom=-H;c.updateProjectionMatrix();
    const t=V3(v.cx,v.cy,v.cz),d=this.dir(v.az+this.off.az,Math.max(8,Math.min(85,v.el+this.off.el)));c.position.copy(t).add(d.multiplyScalar(60));c.lookAt(t);
    const s=this.sun,q=Math.max(hw,hh)*1.5;s.position.set(t.x-7,22,t.z+9);s.target.position.copy(t);const sc=s.shadow.camera;sc.left=sc.bottom=-q;sc.right=sc.top=q;sc.far=80;sc.updateProjectionMatrix();
    this.r.render(this.sc,c);
  }
}

/* Denetim: iki dilde yapı farkı, eksik açıklama, NaN, tekrar id, iç içe geçen cisimler, okunmayacak kadar küçülen yazı. */
function lintLessons(only){
  const out=[],keep=LANG,shape={};readPalette();
  for(const lg of['tr','en']){LANG=lg;for(const f of LESSONS){
    let l;try{l=f()}catch(e){out.push('HATA '+e.message);continue}
    if(only&&l.id!==only)continue;
    const sig=l.steps.map(s=>s.frames.length+':'+s.body.length).join();if(shape[l.id]&&shape[l.id]!==sig)out.push(l.id+': TR/EN yapısı farklı');shape[l.id]=sig;
    if(!l.quiz||!l.quiz.a[l.quiz.ok]||!l.quiz.why)out.push(l.id+': quiz eksik');
    l.steps.forEach((s,si)=>{const box=new THREE.Box3();s.frames.forEach(fr=>fr.n.forEach(n=>box.union(bounds(n))));const sz=box.getSize(V3(0,0,0)),span=Math.max((sz.x+sz.z)*.72,(sz.y+(sz.x+sz.z)*.42)*1.7);
      s.frames.forEach((fr,fi)=>{
      const at=`${lg} ${l.id} ${si+1}.${fi+1}`,ids=new Set(),sol=[];if(!fr.c)out.push(at+': açıklama yok');if(/undefined|NaN/.test(JSON.stringify(fr)))out.push(at+': undefined/NaN');
      fr.n.forEach(n=>{
        if(ids.has(n.id))out.push(`${at}: tekrar id ${n.id}`);ids.add(n.id);
        lintSink=(fs,t)=>{const px=fs/span*900;if(px<10&&!n.dim)out.push(`${at}: ${n.id} yazısı küçük (~${px.toFixed(0)}px) "${t}"`)};
        try{const k=new Kit(n);BUILD[n.k](k,n)}catch(e){out.push(`${at}: ${n.id} kurulamadı: ${e.message}`)}lintSink=null;
        if(n.k==='tag'||n.k==='ball'){const px=(n.k==='tag'?n.fs:.32)/span*900;if(px<10)out.push(`${at}: ${n.id} etiketi küçük (~${px.toFixed(0)}px)`)}
        if((n.k==='box'||n.k==='plat'||n.k==='model')&&!n.ghost&&!n.in)sol.push([n.id,bounds(n)])});
      for(let i=0;i<sol.length;i++)for(let j=i+1;j<sol.length;j++){const a=sol[i][1],b=sol[j][1],o=['x','y','z'].map(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k]));if(o.every(v=>v>.06))out.push(`${at}: ${sol[i][0]} ile ${sol[j][0]} iç içe`)}
    })});
  }}
  LANG=keep;return[...new Set(out)];
}
