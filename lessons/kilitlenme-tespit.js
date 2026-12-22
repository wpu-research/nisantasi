lesson(()=>{
  const topla=(a,b)=>a.map((v,i)=>v+b[i]),kucuk=(a,b)=>a.every((v,i)=>v<=b[i]),yaz=a=>'('+a.join(',')+')';
  /* bekleme grafiğinde döngü arama (DFS) */
  const dongu=(oklar,dugum)=>{const yol=[],gorulen=new Set();
    const ara=u=>{const k=yol.indexOf(u);if(k>=0)return yol.slice(k);if(gorulen.has(u))return null;yol.push(u);
      for(const[a,b]of oklar)if(a===u&&dugum.includes(b)){const c=ara(b);if(c)return c}yol.pop();gorulen.add(u);return null};
    for(const u of dugum){const c=ara(u);if(c)return c}return null};
  const kenar=c=>c?c.map((u,i)=>u+c[(i+1)%c.length]):[];

  const uc=(K_,a,b,y=.55)=>{const[x1,z1]=K_[a],[x2,z2]=K_[b],k=1.05/Math.hypot(x2-x1,z2-z1);return[[x1+(x2-x1)*k,y,z1+(z2-z1)*k],[x2-(x2-x1)*k,y,z2-(z2-z1)*k]]};
  const surec=(id,x,z,o={})=>B(id,x,0,z,1.5,.9,1.5,id,{c:o.sil?'idle':'p'+id[1],r:9,flat:1,fs:.6,hot:o.hot,ghost:o.sil});

  /* 1: kaynak grafiğinden bekleme grafiğine */
  const KON={P1:[-6,-3.2],P2:[0,-3.2],P3:[0,3.2],P4:[6,3.2],R1:[-3,-3.2],R2:[0,0],R3:[-3,0]};
  const RAG=[['P1','R1'],['R1','P2'],['P2','R2'],['R2','P3'],['P3','R3'],['R3','P1'],['P4','R4'],['R4','P3']];
  KON.R4=[3,3.2];
  const sahip=r=>RAG.find(e=>e[0]===r)[1];
  const WFG=RAG.filter(e=>e[0][0]==='P').map(([p,r])=>[p,sahip(r)]),PS=['P1','P2','P3','P4'],CY=dongu(WFG,PS);
  const bekleme=(asama,o={})=>{const oklar=asama<2?RAG:WFG,kirmizi=o.dongu?kenar(CY):[];
    return[PS.map(p=>surec(p,...KON[p],{hot:o.dongu&&CY.includes(p)})),
      asama<2&&['R1','R2','R3','R4'].map(r=>B(r,KON[r][0],0,KON[r][1],1.2,.35,1,r,{c:'hw',mono:1,fs:.46,hot:asama===1,flat:1})),
      oklar.map(([a,b])=>L(a+b,uc(KON,a,b),{c:kirmizi.includes(a+b)?'bad':asama<2&&a[0]==='R'?'ok':'accent',flow:kirmizi.includes(a+b),th:kirmizi.includes(a+b)?.12:.07})),
      o.not&&T('no',3.6,1.2,-1.6,o.not,{pill:1,c:o.c||'bad',fs:.46})]};

  /* 2: çok örnekli tespit algoritması */
  const ALLOC=[[1,0,1],[2,1,0],[3,0,2],[0,1,1]],REQ=[[1,1,0],[0,0,0],[3,0,1],[4,1,2]],AVAIL=[0,0,0];
  const tespit=(req)=>{let work=AVAIL.slice();const bitti=ALLOC.map((a,i)=>a.every(v=>!v)?i:-1).filter(i=>i>=0),iz=[];
    for(let ilerledi=true;ilerledi;){ilerledi=false;ALLOC.forEach((a,i)=>{if(bitti.includes(i))return;const ok=kucuk(req[i],work),once=work;
      if(ok){work=topla(work,a);bitti.push(i);ilerledi=true}iz.push({i,ok,once,work,bitti:bitti.slice()})})}
    return{iz,work,sira:bitti,kilitli:[0,1,2,3].filter(i=>!bitti.includes(i))}};
  const REQ2=REQ.map((r,i)=>i===2?[3,0,2]:r);
  const A=tespit(REQ),Z=tespit(REQ2),ad=a=>a.map(i=>'P'+(i+1)).join(', ');
  const tablo=(o={})=>{const req=o.req||REQ,w=o.work||AVAIL;
    return[['Allocation','Request'].map((s,j)=>T('h'+j,[-2.8,0][j],.9,-4,s,{mono:1,fs:.44})),
      ALLOC.map((a,i)=>{const z=-2.6+i*1.55,bit=(o.bitti||[]).includes(i),bak=o.bak===i,kil=(o.kilitli||[]).includes(i);
        return[B('p'+i,-5.3,0,z,1.4,.8,1.15,'P'+(i+1),{c:kil?'bad':bit?'ok':'p'+(i+1),hot:bak||bit||kil,flat:1,fs:.56}),
          [a,req[i]].map((v,j)=>B('c'+i+j,[-2.8,0][j],0,z,2.3,bak&&j===1?.7:.35,1.2,v.join('  '),{c:kil&&j===1?'bad':bak&&j===1?(o.ok?'ok':'bad'):j&&!bit?'accent':'idle',mono:1,hot:(bak||kil)&&j===1,flat:1,fs:.5}))]}),
      ['A','B','C'].map((h,i)=>[B('w'+i,3.4+i*1.35,0,.2,1.05,.25+w[i]*.45,1.05,String(w[i]),{c:['p1','p5','p4'][i],hot:o.arti,flat:1,fs:.6,mono:1}),T('wh'+i,3.4+i*1.35,.2,1.5,h,{mono:1,fs:.46})]),
      T('wad',4.75,4.2,.2,'Work',{pill:1,fs:.46,mono:1}),
      o.not&&T('no',-1.4,.6,3.9,o.not,{pill:1,c:o.c||'bad',fs:.46})]};
  const izF=(s,o={})=>tablo({bak:s.i,ok:s.ok,bitti:s.bitti,work:s.work,arti:s.ok,...o});

  /* 3: sonlandırma ile kurtarma */
  const K3={P1:[-5,-3],P2:[0,0],P3:[-5,3],P4:[5,0]},E3=[['P1','P2'],['P2','P3'],['P3','P1'],['P3','P4'],['P4','P2']],BEDEL={P1:4,P2:7,P3:8,P4:5},P3S=Object.keys(K3);
  const kurban=(()=>{let kalan=P3S.slice();const sec=[];for(let c;(c=dongu(E3,kalan));){const v=c.slice().sort((a,b)=>BEDEL[a]-BEDEL[b])[0];sec.push({c,v});kalan=kalan.filter(p=>p!==v)}return sec})();
  const toplamB=a=>a.reduce((s,p)=>s+BEDEL[p],0),SECILEN=kurban.map(k=>k.v);
  const kes=(sil,o={})=>{const kalan=P3S.filter(p=>!sil.includes(p)),kirmizi=o.c?kenar(o.c):[];
    return[P3S.map(p=>[surec(p,...K3[p],{sil:sil.includes(p),hot:o.v===p}),T('b'+p,K3[p][0],.3,K3[p][1]+1.45,_('bedel ','cost ')+BEDEL[p],{pill:1,mono:1,fs:.4,c:o.v===p?'bad':'muted'})]),
      E3.filter(([a,b])=>kalan.includes(a)&&kalan.includes(b)).map(([a,b])=>L(a+b,uc(K3,a,b),{c:kirmizi.includes(a+b)?'bad':'accent',flow:kirmizi.includes(a+b),th:kirmizi.includes(a+b)?.12:.07})),
      T('top',4,1,3.6,_('ödenen: ','paid: ')+toplamB(sil),{pill:1,fs:.5,c:'ink'})]};

  /* 4: geri sarma ve açlık */
  const tur=ceza=>{const taban=[3,5],say=[0,0],iz=[];for(let t=0;t<3;t++){const m=taban.map((b,i)=>b+ceza*say[i]),v=m[1]<m[0]?1:0;say[v]++;iz.push({m,v,say:say.slice()})}return iz};
  const DUZ=tur(0),CEZA=tur(3);
  const sar=(konum,o={})=>{const X=i=>-4.5+i*3;
    return[P('yol',0,0,13,2.4,''),
      [0,1,2].map(i=>[B('cp'+i,X(i),.45,-.9,.3,1.1,.3,'',{c:'gold',hot:o.don===i}),T('ct'+i,X(i),2.1,-.9,i?'C'+i:_('baş','start'),{fs:.4,mono:1})]),
      B('pr',X(konum),.45,.3,1.4,1,1.1,'P1',{c:'p1',hot:1,flat:1,fs:.56}),
      B('res',o.alindi?5:X(konum)+1.3,o.alindi?0:.45,o.alindi?3.4:.3,1,.6,.9,'R',{c:'gold',hot:1,flat:1,fs:.46}),
      o.alindi&&B('p2',3.2,0,3.4,1.4,1,1.1,'P2',{c:'p2',hot:1,flat:1,fs:.56}),
      o.don!=null&&L('geri',[[X(2.6),.7,1.5],[X(o.don),.7,1.5]],{c:'bad',flow:1,th:.09}),
      o.not&&T('no',-2,.6,3.4,o.not,{pill:1,c:o.c||'bad',fs:.46})]};
  const aday=(s,ceza)=>[[0,1].map(i=>[B('a'+i,i?3:-3,0,0,3,.3+s.m[i]*.3,2.2,String(s.m[i]),{c:'p'+(i+1),face:'front',hot:s.v===i,flat:1,fs:.8,mono:1}),
      T('an'+i,i?3:-3,.3,2.2,`P${i+1}  `+_('seçilme: ','picked: ')+s.say[i],{pill:1,fs:.44,c:s.v===i?'bad':'muted'})]),
    T('f',0,4.4,0,ceza?_('bedel = taban + 3 × geri sarma','cost = base + 3 × rollbacks'):_('bedel = taban','cost = base'),{pill:1,mono:1,fs:.44})];

  /* 5: devekuşu */
  const kus=(basAsagi,o={})=>{const govde=[0,2.2,0],bas=basAsagi?[2.6,.25,0]:[2.2,4.2,0];
    return[L('bk1',[[-.5,1.6,.35],[-.5,0,.35]],{plain:1,c:'gold',th:.12}),L('bk2',[[.4,1.6,-.35],[.4,0,-.35]],{plain:1,c:'gold',th:.12}),
      K('govde',govde[0],1.3,govde[2],'',{c:'dark',rad:1.15}),K('kuyruk',-1.25,2.2,0,'',{c:'idle',rad:.55}),
      L('boyun',basAsagi?[[.8,2.6,0],[1.9,2.5,0],bas]:[[.8,2.8,0],[1.8,3,0],bas],{plain:1,c:'gold',th:.18}),
      K('kafa',bas[0],bas[1]-.3,0,'',{c:'p2',rad:.42}),
      basAsagi&&B('kum',2.6,0,0,2,.4,1.8,'',{c:'gold',r:9,in:1}),
      P('sis',-5,0,3.6,4,_('Sistem','System')),M('server','srv',-5,.45,0,{hot:o.asili}),
      o.asili&&T('as',-5,3.4,0,o.yazi||_('dondu','frozen'),{pill:1,c:'bad',fs:.48}),
      o.not&&T('no',1.2,5.4,0,o.not,{pill:1,c:o.c||'ink',fs:.48})]};

  return{id:'kilitlenme-tespit',goal:_('Kilitlenmeye izin veren sistem onu nasıl bulur ve nasıl çıkar?','If a system allows deadlock, how does it find it and get out?'),
  steps:[
   {t:_('Bekleme grafiği','The wait-for graph'),key:3,cam:[0,55],body:[
     _('Her kaynaktan tek örnek varsa kaynak düğümleri atılır: P1, P2’nin elindeki şeyi istiyorsa **bekleme grafiğine** (wait-for graph) P1 → P2 kenarı konur.','With one instance per resource, drop the resource nodes: if P1 wants something P2 holds, put an edge P1 → P2 in the **wait-for graph**.'),
     _('Bu grafikte döngü varsa kilitlenme vardır. n düğümlü grafikte döngü aramak en kötü durumda n² mertebesinde iş ister.','A cycle in this graph means deadlock. Searching a graph of n nodes for a cycle takes on the order of n² work in the worst case.')],
    frames:[F(_('Kaynak ayırma grafiği: dört süreç, dört tek örnekli kaynak.','Resource-allocation graph: four processes, four single-instance resources.'),bekleme(0)),
      F(_('Her istek ve atama çifti birleştirilecek.','Each request and assignment pair will be merged.'),bekleme(1)),
      F(_('Kaynaklar çıkarıldı: yalnız kim kimi bekliyor kaldı.','Resources removed: only who waits for whom remains.'),bekleme(2)),
      F(_(`Döngü: ${CY.join(' → ')} → ${CY[0]}. P4 döngüde değil ama o da ilerleyemez.`,`Cycle: ${CY.join(' → ')} → ${CY[0]}. P4 is outside it but is stuck too.`),bekleme(2,{dongu:1,not:_('kilitlenme','deadlock')}))]},
   {t:_('Tespit algoritması','The detection algorithm'),key:5,cam:[0,48],body:[
     _('Çok örnekli kaynaklarda banker’a benzeyen bir algoritma çalışır, ama `Need` yerine süreçlerin **şu anki** `Request` değeri kullanılır.','With multiple instances we run a banker-like algorithm, but use each process’s **current** `Request` instead of `Need`.'),
     _('İyimser davranır: isteği karşılanan sürecin bitip elindekileri bırakacağını varsayar. Sonunda bitemeyenler kilitlidir.','It is optimistic: a process whose request fits is assumed to finish and release what it holds. Whoever cannot finish is deadlocked.')],
    frames:[F(_('Available = (0,0,0). P1’in isteği sığmıyor.','Available = (0,0,0). P1’s request does not fit.'),izF(A.iz[0])),
      F(_(`P2 hiçbir şey istemiyor: biter, Work = ${yaz(A.iz[1].work)}.`,`P2 requests nothing: it finishes, Work = ${yaz(A.iz[1].work)}.`),izF(A.iz[1])),
      F(_(`İkinci turda P1 sığar: Work = ${yaz(A.iz.find(s=>s.i===0&&s.ok).work)}.`,`On the second pass P1 fits: Work = ${yaz(A.iz.find(s=>s.i===0&&s.ok).work)}.`),izF(A.iz.find(s=>s.i===0&&s.ok))),
      F(_(`P3 ve P4 de biter. Sıra ${ad(A.sira)}: kilitlenme yok.`,`P3 and P4 finish too. Order ${ad(A.sira)}: no deadlock.`),izF(A.iz[A.iz.length-1],{not:_('kilitlenme yok','no deadlock'),c:'ok'})),
      F(_(`Tek fark: P3 bir C daha istiyor, Request = ${yaz(REQ2[2])}.`,`One change: P3 asks for one more C, Request = ${yaz(REQ2[2])}.`),tablo({req:REQ2,bak:2,ok:false})),
      F(_(`Yalnız ${ad(Z.sira)} biter. ${ad(Z.kilitli)} kilitli.`,`Only ${ad(Z.sira)} can finish. ${ad(Z.kilitli)} are deadlocked.`),tablo({req:REQ2,work:Z.work,bitti:Z.sira,kilitli:Z.kilitli,not:_('kilitli: ','deadlocked: ')+ad(Z.kilitli)}))]},
   {t:_('Kurtarma: sonlandırma','Recovery: termination'),key:3,cam:[0,55],body:[
     _('En sert yol kilitli süreçlerin **hepsini** sonlandırmaktır. Öteki yol **tek tek** sonlandırıp her seferinde tespiti yeniden çalıştırmaktır.','The bluntest way is to abort **all** deadlocked processes. The other is to abort them **one at a time**, rerunning detection after each.'),
     _('Kurban seçiminde öncelik, o ana kadarki çalışma süresi ve tuttuğu kaynaklar tartılır. Döngü başına en ucuzu seçmek toplamda en ucuz sonucu vermeyebilir.','Victim selection weighs priority, work done and resources held. Picking the cheapest in each cycle need not give the cheapest total.')],
    frames:[F(_('İki döngü var: P1, P2, P3 ile P2, P3, P4.','There are two cycles: P1, P2, P3 and P2, P3, P4.'),kes([])),
      F(_(`İlk döngünün en ucuzu ${kurban[0].v}: onu seç.`,`${kurban[0].v} is the cheapest in the first cycle: pick it.`),kes([],{c:kurban[0].c,v:kurban[0].v})),
      F(_(`${kurban[0].v} sonlandı. Tespit yine döngü buluyor.`,`${kurban[0].v} is gone. Detection still finds a cycle.`),kes([SECILEN[0]],{c:kurban[1].c,v:kurban[1].v})),
      F(_(`${kurban[1].v} de sonlandı. Döngü kalmadı, toplam bedel ${toplamB(SECILEN)}.`,`${kurban[1].v} is aborted too. No cycle left, total cost ${toplamB(SECILEN)}.`),kes(SECILEN)),
      F(_(`Oysa yalnız P2’yi sonlandırmak iki döngüyü de ${BEDEL.P2} bedelle kırardı.`,`Aborting only P2 would have broken both cycles at cost ${BEDEL.P2}.`),kes(['P2'],{v:'P2'})),
      F(_(`Hepsini sonlandırmak kesin çözer, bedeli ${toplamB(P3S)}.`,`Aborting all of them surely works, at cost ${toplamB(P3S)}.`),kes(P3S))]},
   {t:_('Geri alma, geri sarma, açlık','Preemption, rollback, starvation'),key:5,cam:[14,40],body:[
     _('Sonlandırmak yerine kurbandan **kaynak geri alınabilir**. Süreç, kaydedilmiş güvenli bir noktaya **geri sarılır** (rollback) ya da baştan başlatılır.','Instead of killing it, we can **preempt** a resource from the victim. The process is **rolled back** to a saved safe point or restarted.'),
     _('Aynı süreç hep en ucuz çıkarsa sürekli kurban olur: **açlık**. Bu yüzden geri sarma sayısı bedele eklenir.','If one process is always the cheapest it is chosen every time: **starvation**. So the number of rollbacks is added to the cost.')],
    frames:[F(_('P1 çalışırken C1 ve C2 denetim noktalarını kaydetti.','While running, P1 saved checkpoints C1 and C2.'),sar(2.6)),
      F(_('Kilitlenme bulundu: P1 kurban, C1’e geri sarılıyor.','Deadlock found: P1 is the victim and rolls back to C1.'),sar(1,{don:1})),
      F(_('R, P1’den alınıp bekleyen P2’ye verilir.','R is taken from P1 and handed to the waiting P2.'),sar(1,{don:1,alindi:1})),
      ...[0,2].map(k=>F(k===0?_(`Bedel yalnız tabansa her turda P1 seçilir: ${DUZ.map(s=>'P'+(s.v+1)).join(', ')}.`,`With base cost only, P1 is picked every time: ${DUZ.map(s=>'P'+(s.v+1)).join(', ')}.`):_('İlk turda yine P1: bedeli 3, P2’ninki 5.','With the penalty, round one still picks P1: 3 against 5.'),k===0?aday(DUZ[2],0):aday(CEZA[0],3))),
      F(_(`İkinci turda P1 ${CEZA[1].m[0]} olur ve sıra P2’ye geçer. Açlık önlenir.`,`In round two P1 costs ${CEZA[1].m[0]}, so P2 is picked instead. No starvation.`),aday(CEZA[1],3))]},
   {t:_('Devekuşu yaklaşımı','The ostrich approach'),key:1,cam:[10,20],body:[
     _('Linux ve Windows dahil yaygın sistemler, kullanıcı süreçleri için genel bir kilitlenme tespiti yapmaz. Sorun yok sayılır: buna **devekuşu yaklaşımı** denir.','Common systems, Linux and Windows included, run no general deadlock detection for user processes. The problem is ignored: the **ostrich approach**.'),
     _('Seyrek olan bir sorun için sürekli denetim pahalıdır; takılan program yeniden başlatılır. Veritabanları ise tespit yapıp bir işlemi (transaction) geri alır.','Checking all the time for a rare problem is costly; a stuck program is just restarted. Databases, by contrast, detect deadlocks and roll back a transaction.')],
    frames:[F(_('Sistem çalışıyor, kilitlenme seyrek görülen bir olay.','The system runs and deadlocks are rare.'),kus(false)),
      F(_('Yaklaşım: kafayı kuma göm, sorun yokmuş gibi davran.','The approach: bury your head and act as if there were no problem.'),kus(true,{not:_('tespit yok','no detection')})),
      F(_('Bir gün programlar kilitlenir. Sistem bunu fark etmez.','One day some programs deadlock. The system does not notice.'),kus(true,{asili:1,not:_('tespit yok','no detection')})),
      F(_('Kullanıcı programı kapatıp yeniden başlatır.','The user kills the program and starts it again.'),kus(false,{asili:1,yazi:_('yeniden başlat','restart')})),
      F(_('Sonuç: çalışma anında ek yük yok, bedeli programcı ve kullanıcı öder.','Result: no run-time overhead; programmers and users pay instead.'),kus(false,{not:_('ek yük: 0','overhead: 0'),c:'ok'}))]}],
  quiz:{q:_('Kurtarmada açlığı önlemek için ne yapılır?','How is starvation prevented during recovery?'),
   a:[_('Hep en küçük numaralı süreç seçilir','Always pick the lowest-numbered process'),_('Geri sarılma sayısı kurban bedeline eklenir','Add the rollback count to the victim cost'),_('Tespit daha sık çalıştırılır','Run detection more often')],ok:1,
   why:_('Bir süreç her kurban seçildiğinde bedeli artar, sonunda başka bir süreç daha ucuz olur.','Each time a process is chosen its cost rises, so eventually another becomes cheaper.')}};
});
