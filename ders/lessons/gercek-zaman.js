lesson(()=>{
  const fmt=(x,d=2)=>{const p=10**d,s=String(Math.round(x*p)/p);return LANG==='tr'?s.replace('.',','):s};

  /* periyodik görevler, son tarih = periyot. pol: rm (kısa periyot önce) | edf (yakın son tarih önce) */
  const TS=[{c:3,p:6},{c:4,p:9}];
  const gcd=(a,b)=>b?gcd(b,a%b):a,HP=TS.reduce((a,t)=>a*t.p/gcd(a,t.p),1);
  const U=TS.reduce((a,t)=>a+t.c/t.p,0),BOUND=TS.length*(2**(1/TS.length)-1);
  const rt=pol=>{
    const rem=TS.map(()=>0),dl=TS.map(()=>0),run=[],miss=[],done=TS.map(()=>[]);let cur=null;
    for(let t=0;t<=HP;t++){
      TS.forEach((x,i)=>{if(t%x.p===0){if(rem[i]>0)miss.push({i,t,left:rem[i]});if(t<HP){rem[i]=x.c;dl[i]=t+x.p}else rem[i]=0;if(cur===i)cur=null}});
      if(t===HP)break;
      const ready=TS.map((_x,i)=>i).filter(i=>rem[i]>0),key=i=>pol==='rm'?TS[i].p:dl[i];
      ready.sort((a,b)=>key(a)-key(b)||(a===cur?-1:b===cur?1:a-b));
      cur=ready.length?ready[0]:null;run.push(cur);
      if(cur!==null&&--rem[cur]===0){done[cur].push(t+1);cur=null}
    }
    const segs=[];run.forEach((r,i)=>{if(r===null)return;const s=segs[segs.length-1];if(s&&s.j===r&&s.e===i&&i%TS[r].p!==0)s.e++;else segs.push({j:r,s:i,e:i+1})});
    return{segs,miss,done,busy:run.filter(r=>r!==null).length};
  };
  const RM=rt('rm'),EDF=rt('edf'),m0=RM.miss[0];
  const tn=i=>_('G','T')+(i+1);

  /* bir çizelge: iki görev rayı ve periyot direkleri. z0 = ilk rayın konumu */
  const chart=(S,t,z0,pre,name)=>{
    const u=12/HP,X=v=>-5+v*u,n=[];
    TS.forEach((x,i)=>{const z=z0+i*1.9;
      n.push(B(pre+'r'+i,1,0,z,12.4,.2,1.2,'',{c:'dark'}),P(pre+'n'+i,-7,z,2.8,1.4,`${tn(i)} (${x.c}/${x.p})`));
      for(let v=x.p;v<=HP;v+=x.p){const bad=S.miss.some(m=>m.i===i&&m.t===v&&v<=t);
        n.push(B(pre+'d'+i+'_'+v,X(v),.2,z-.5,.12,bad?2:1.3,.14,'',{c:bad?'bad':'gold',hot:bad,in:1,flat:1,r:.02}))}
    });
    S.segs.forEach((g,k)=>{if(g.s>=t)return;const e=Math.min(g.e,t);
      n.push(B(pre+'g'+k,X((g.s+e)/2),.2,z0+g.j*1.9,(e-g.s)*u-.06,.65,1,tn(g.j),{c:'p'+(g.j+1),flat:1,hot:e===t}))});
    S.miss.filter(m=>m.t<=t).slice(0,1).forEach(m=>n.push(T(pre+'ms',X(m.t)+2.6,1.4,z0+m.i*1.9-.6,_('son tarih kaçtı','deadline missed'),{pill:1,c:'bad',fs:.42})));
    if(name)n.push(T(pre+'nm',-7,1.3,z0-.3,name,{pill:1,c:'kern',fs:.44}));
    return n;
  };
  const ticks=z=>[0,3,6,9,12,15,18].map(v=>T('tk'+v,-5+v*12/HP,.3,z,String(v),{mono:1,c:'muted'}));
  const single=(S,t,name)=>[chart(S,t,-1,'a',name),ticks(2.1),T('now',-5+t*12/HP,2,-2,'t='+t,{pill:1,c:'accent',mono:1})];
  const both=(tr,te)=>[chart(RM,tr,-3.6,'a','RM'),chart(EDF,te,1.4,'b','EDF'),ticks(4.5)];

  /* kullanım kulesi: görev payları, RM sınırı ve 1 çizgisi */
  const tower=k=>{
    const H=4,n=[P('tw',0,0,3.4,3,_('CPU kullanımı','CPU utilisation'))];let y=.45;
    TS.forEach((x,i)=>{const h=H*x.c/x.p;if(i<k){n.push(B('u'+i,0,y,0,1.8,h-.04,1.6,`${x.c}/${x.p}`,{c:'p'+(i+1),face:'front',flat:1,fs:.5,hot:i===k-1}));y+=h}
      else n.push(B('u'+i,-5+i*2.2,.2,2.4,1.8,h,1.6,`${tn(i)}\n${x.c}/${x.p}`,{c:'p'+(i+1),face:'front',flat:1,fs:.44}))});
    const line=(id,v,x,lab,c,on)=>n.push(B(id,0,.45+H*v,.9,4.6,.07,.12,'',{c,hot:on,flat:1,r:.02,in:1}),T(id+'t',x,.45+H*v,.9,lab,{pill:1,c,fs:.42}));
    line('l1',1,3.3,'EDF: 1','ok',k===4);line('lb',BOUND,-3.5,'RM: '+fmt(BOUND,3),'bad',k===3);
    if(k===TS.length||k>2)n.push(T('tot',0,.45+H+1,0,'U = '+fmt(U,3),{pill:1,c:'accent',fs:.46}));
    return n;
  };

  /* çok çekirdek: yakınlık */
  const aff=(on,warm0,warm1,o={})=>{
    const n=[P('mem',0,-4.6,8,2,_('Ana bellek','Main memory')),M('ram','r1',-1.6,.45,-4.6,{hot:o.mem}),M('ram','r2',1.6,.45,-4.6,{hot:o.mem})];
    [-3.6,3.6].forEach((x,i)=>{const w=i?warm1:warm0;
      n.push(P('c'+i,x,0,4.6,4,_('Çekirdek ','Core ')+i,{hot:on===i}),M('cpu','cpu'+i,x-.9,.45,-.4,{s:.75,label:'CPU'+i}),
        B('L'+i,x+1.15,.45,-.3,1.8,.2,2,'',{c:'hw'}));
      for(let k=0;k<4;k++)n.push(B(`h${i}_${k}`,x+1.15,.65,-1+k*.48,1.5,.24,.38,'',{c:k<w?'p1':'idle',ghost:k>=w,hot:k<w&&on===i,flat:1,in:1,r:.03}));
      n.push(T('lc'+i,x+1.15,1.7,-.9,_(`önbellek ${w}/4`,`cache ${w}/4`),{fs:.36,pill:1,c:w?'p1':'muted'}))});
    n.push(B('p1',(on?3.6:-3.6)-.9,1.0,-.4,1.1,.55,.9,'P1',{c:'p1',hot:1,in:1,flat:1}));
    if(o.mem)n.push(L('mv',[[o.mem*1.6,.6,-3.6],[o.mem*3.6+1.1,.6,-1.6]],{c:'accent',flow:1,th:.09}));
    return n;
  };

  /* yük dengeleme: kuyruk uzunlukları koddan */
  const balance=start=>{const q=[start[0].slice(),start[1].slice()],hist=[q.map(a=>a.slice())];
    while(Math.abs(q[0].length-q[1].length)>1){const s=q[0].length>q[1].length?0:1;q[1-s].push(q[s].pop());hist.push(q.map(a=>a.slice()))}return hist};
  const PUSH=balance([[1,2,3,4,5],[6]]),PULL=balance([[1,3],[]]);
  const load=(st,o={})=>{
    const n=[];
    [-2.2,2.2].forEach((z,i)=>{n.push(P('q'+i,1,z,10.4,2.2,_(`Çekirdek ${i} kuyruğu: ${st[i].length} iş`,`Core ${i} queue: ${st[i].length} task${st[i].length===1?'':'s'}`),{hot:o.hot===i}),
      M('cpu','cpu'+i,-5.8,0,z,{s:.85,label:'CPU'+i,hot:o.hot===i}));
      st[i].forEach((id,k)=>n.push(B('t'+id,-2.8+k*1.8,.45,z-.2,1.4,.7,1.2,'P'+id,{c:'p'+id,flat:1,hot:o.moved===id})))});
    if(o.dir!==undefined){const a=o.dir?1.1:-1.1;n.push(L('mv',[[6.9,.4,-a*2],[6.9,.4,a*2]],{c:'accent',flow:1,th:.1}),T('ml',7,1.5,0,o.lab,{pill:1,c:'accent',fs:.42}))}
    return n;
  };

  /* CFS: eşit uzunlukta dilimler; en küçük vruntime çalışır */
  const W=[1024,1024,335],NI=['nice 0','nice 0','nice 5'],SL=3,NS=14,VN=['A','B','C'];
  const cfs=[];{const v=[0,0,0];for(let k=0;k<=NS;k++){const i=v.indexOf(Math.min(...v));cfs.push({v:[...v],i});v[i]+=SL*1024/W[i]}}
  const got=k=>[0,1,2].map(i=>cfs.slice(0,k).filter(s=>s.i===i).length*SL);
  const E=1,ev=cfs[E].v,avgV=ev.reduce((a,v,i)=>a+v*W[i],0)/W.reduce((a,b)=>a+b,0),vd=ev.map((v,i)=>v+SL*1024/W[i]),el=ev.map(v=>v<=avgV+1e-9);
  const pick=[0,1,2].filter(i=>el[i]).sort((a,b)=>vd[a]-vd[b])[0];
  const fair=(k,eevdf)=>{
    const s=cfs[k],HS=.17,n=[B('rail',0,0,3.2,14.4,.2,1.4,'',{c:'dark'})],g=got(k),run=eevdf?pick:s.i;
    W.forEach((_w,i)=>{const x=-4.4+i*4.4;
      n.push(P('p'+i,x,-.6,3.4,2.4,`${VN[i]} · ${NI[i]}`,{hot:run===i}),
        B('v'+i,x-.5,.45,-.6,1.4,Math.max(.12,s.v[i]*HS),1.2,s.v[i]?fmt(s.v[i],1):'',{c:'p'+(i+1),face:'front',hot:run===i,flat:1,fs:.44}),
        T('g'+i,x+1.1,1,-.2,eevdf?(el[i]?_('uygun\nson tarih ','eligible\ndeadline ')+fmt(vd[i],1):_('uygun değil','not eligible')):g[i]+' ms',{pill:1,fs:.38,c:run===i?'accent':'muted'}))});
    for(let j=0;j<k;j++)n.push(B('s'+j,-7+(j+.5)*14/NS,.2,3.2,14/NS-.08,.55,1.1,VN[cfs[j].i],{c:'p'+(cfs[j].i+1),flat:1,hot:j===k-1}));
    n.push(T('vr',-7,3.2,-1.6,eevdf?_('ortalama v = ','average v = ')+fmt(avgV,1):'vruntime',{pill:1,c:'kern',fs:.42}));
    return n;
  };

  const gEnd=got(NS);
  return{id:'gercek-zaman',goal:_('Birden çok çekirdek ya da kesin son tarihler olunca zamanlama nasıl değişir?','How does scheduling change with many cores or hard deadlines?'),
  steps:[
   {t:_('İşlemci yakınlığı','Processor affinity'),cam:[14,42],body:[
     _('Bir süreç çalıştığı çekirdeğin önbelleğini kendi verisiyle doldurur. Başka çekirdeğe taşınırsa oradaki yerel önbellekte ıska oluşabilir ve eksik verinin getirilmesi ek maliyet doğurur.','A process fills the cache of the core it runs on with its own data. If it moves to another core, that core’s local cache may miss, and fetching the missing data costs extra.'),
     _('Süreci aynı çekirdekte tutma eğilimine **işlemci yakınlığı** (processor affinity) denir. **Yumuşak** yakınlık bir tercihtir; **katı** yakınlıkta süreç belirtilen çekirdek kümesinden çıkamaz (Linux’ta sched_setaffinity).','Keeping a process on the same core is **processor affinity**. **Soft** affinity is a preference; with **hard** affinity the process cannot leave a given set of cores (sched_setaffinity on Linux).')],
    frames:[F(_('P1 çekirdek 0’a yeni geldi, önbellek boş.','P1 has just arrived on core 0; the cache is cold.'),aff(0,0,0,{mem:-1})),
     F(_('Çalıştıkça verisi önbelleğe yerleşir ve hızlanır.','As it runs, its data settles in the cache and it speeds up.'),aff(0,4,0)),
     F(_('P1 çekirdek 1’e taşındı: oradaki önbellek soğuk.','P1 moved to core 1, where the cache is cold.'),aff(1,4,0)),
     F(_('Yeni çekirdekte ıskalar: eksik veriyi getirmek ek maliyettir. Eski önbellek boşalmaz.','Misses on the new core: fetching the data costs extra. The old cache is not emptied.'),aff(1,4,2,{mem:1})),
     F(_('Yakınlık korunsaydı P1 sıcak önbellekle sürerdi.','With affinity, P1 would have carried on with a warm cache.'),aff(0,4,0))],key:3},
   {t:_('Yük dengeleme: itme ve çekme','Load balancing: push and pull'),cam:[18,44],body:[
     _('Her çekirdeğin ayrı kuyruğu varsa biri dolup öteki boş kalabilir. **Yük dengeleme** işleri dağıtır.','With one queue per core, one can overflow while another sits idle. **Load balancing** spreads the work.'),
     _('**İtme** (push): bir görev yükleri yoklar ve kalabalık çekirdekten iş gönderir. **Çekme** (pull): boşta kalan çekirdek iş alır. İkisi de yakınlıkla çatışır.','**Push** migration: a periodic task checks the loads and sends work away from a busy core. **Pull** migration: an idle core fetches work. Both work against affinity.')],
    frames:[F(_(`Dengesiz yük: ${PUSH[0][0].length} işe karşı ${PUSH[0][1].length}.`,`Unbalanced load: ${PUSH[0][0].length} tasks against ${PUSH[0][1].length}.`),load(PUSH[0])),
     F(_('İtme: dengeleyici bir işi çekirdek 0’dan 1’e yollar.','Push: the balancer sends a task from core 0 to core 1.'),load(PUSH[1],{dir:1,lab:_('itme','push'),moved:PUSH[1][1][PUSH[1][1].length-1],hot:0})),
     F(_(`Bir iş daha gider; yük ${PUSH[2][0].length} ve ${PUSH[2][1].length} olur.`,`One more goes over; the load is ${PUSH[2][0].length} and ${PUSH[2][1].length}.`),load(PUSH[2],{dir:1,lab:_('itme','push'),moved:PUSH[2][1][PUSH[2][1].length-1],hot:0})),
     F(_('Başka bir an: çekirdek 1’in kuyruğu boşaldı.','Another moment: core 1 has run out of work.'),load(PULL[0],{hot:1})),
     F(_('Çekme: boştaki çekirdek 1, komşunun kuyruğundan iş alır.','Pull: idle core 1 takes a task from its neighbour’s queue.'),load(PULL[1],{dir:1,lab:_('çekme','pull'),moved:PULL[1][1][0],hot:1}))]},
   {t:_('Rate-monotonic (RM)','Rate-monotonic (RM)'),cam:[16,36],body:[
     _('Gerçek zamanlı görev her p birimde bir c birim CPU ister ve sonraki periyottan önce bitmelidir. Kullanımı c/p’dir. **RM** sabit öncelik verir: periyodu kısa olan önce.','A real-time task needs c units of CPU every p units and must finish before its next period. Its utilisation is c/p. **RM** assigns fixed priorities: shorter period first.'),
     _(`n görev için U ≤ n(2^(1/n) − 1) ise RM son tarihleri garanti eder; n=2 için ${fmt(BOUND,3)}. Sınırın üstü kesin başarısızlık demek değildir, çizelgeye bakmak gerekir.`,`If U ≤ n(2^(1/n) − 1) for n tasks, RM guarantees all deadlines; for n=2 that is ${fmt(BOUND,3)}. Above the bound failure is not certain: you have to draw the schedule.`)],
    frames:[F(_('G1 her 6 birimde 3, G2 her 9 birimde 4 birim ister.','T1 needs 3 units every 6, T2 needs 4 every 9.'),tower(0)),
     F(_(`U = 3/6 + 4/9 = ${fmt(U,3)}. Sınır ${fmt(BOUND,3)} aşıldı.`,`U = 3/6 + 4/9 = ${fmt(U,3)}. That is above the bound of ${fmt(BOUND,3)}.`),tower(2)),
     F(_('RM: periyodu kısa G1 hep öncelikli. 0–3 G1, sonra G2.','RM: T1 has the shorter period, so it goes first; then T2.'),single(RM,3,'RM')),
     F(_('t=6: G1’in yeni işi gelir ve G2’yi keser.','t=6: a new job of T1 arrives and preempts T2.'),single(RM,7,'RM')),
     F(_(`t=${m0.t}: G2’nin ${m0.left} birimi eksik kaldı. Son tarih kaçtı.`,`t=${m0.t}: T2 is still ${m0.left} unit short. The deadline is missed.`),single(RM,m0.t,'RM'))]},
   {t:_('En erken son tarih (EDF)','Earliest deadline first (EDF)'),cam:[16,40],body:[
     _('**EDF**, son tarihi en yakın görevi çalıştırır; öncelik zamanla değişir. Tek çekirdekte, kesintili ve son tarih = periyot iken U ≤ 1 olan her küme yetişir.','**EDF** runs the task whose deadline is closest, so priorities change over time. On one core, with preemption and deadline = period, any task set with U ≤ 1 is schedulable.'),
     _('Bu koşul zamanlama yükünü yok sayar. EDF daha yüksek kullanıma izin verir; RM ise basittir ve aşırı yükte hangi görevin aksayacağı daha kolay öngörülür.','The condition ignores scheduling overhead. EDF allows higher utilisation; RM is simpler, and under overload it is easier to predict which task will suffer.')],
    frames:[F(_(`Aynı görevler: U = ${fmt(U,3)} ≤ 1. t=0’da G1’in son tarihi (6) daha yakın.`,`Same tasks: U = ${fmt(U,3)} ≤ 1. At t=0 T1 has the earlier deadline (6).`),single(EDF,3,'EDF')),
     F(_('t=6: G1’in son tarihi 12, G2’ninki 9. G2 kesilmez.','t=6: T1’s deadline is 12, T2’s is 9. T2 is not preempted.'),single(EDF,7,'EDF')),
     F(_(`G2 t=${EDF.done[1][0]}’de biter, 9’dan önce. Sıra G1’de.`,`T2 finishes at t=${EDF.done[1][0]}, before 9. Then T1 runs.`),single(EDF,10,'EDF')),
     F(_(`${HP} birimlik döngü: ${EDF.busy} birim dolu, hiç son tarih kaçmadı.`,`The ${HP}-unit cycle: ${EDF.busy} units busy and no deadline missed.`),single(EDF,HP,'EDF')),
     F(_(`Yan yana: RM t=${m0.t}’da kaçırır, EDF yetişir.`,`Side by side: RM misses at t=${m0.t}, EDF makes it.`),both(m0.t,HP))]},
   {t:_('Linux: CFS’den EEVDF’ye','Linux: from CFS to EEVDF'),cam:[14,34],body:[
     _('**CFS** her görevin sanal çalışma süresini (**vruntime**) tutar ve en küçüğünü çalıştırır. Ağırlığı büyük (nice değeri küçük) görevin vruntime’ı yavaş artar, payı büyür.','**CFS** tracks a **virtual runtime** (vruntime) for each task and runs the one with the smallest. A heavier task (lower nice) gains vruntime slowly, so it gets a bigger share.'),
     _('Linux 6.6 ile başlayarak yeni çekirdekler **EEVDF**’ye geçti: hak ettiği paydan fazlasını almamış (uygun) görevler arasından sanal son tarihi en yakın olan seçilir.','Starting with Linux 6.6, newer kernels moved to **EEVDF**: among the eligible tasks, those that have not had more than their fair share, the one with the earliest virtual deadline runs.')],
    frames:[F(_('Herkes 0’dan başlar. C’nin nice değeri 5, ağırlığı düşük.','All start at 0. C has nice 5, hence a lower weight.'),fair(0)),
     F(_(`A ${SL} ms çalışır: vruntime’ı ${SL} artar. Sıradaki en küçük B.`,`A runs ${SL} ms: its vruntime rises by ${SL}. B is now the smallest.`),fair(1)),
     F(_(`C ${SL} ms çalışınca vruntime’ı ${fmt(SL*1024/W[2],1)} artar: ağırlığı ${W[2]}, A’nınki ${W[0]}.`,`When C runs ${SL} ms its vruntime jumps by ${fmt(SL*1024/W[2],1)}: weight ${W[2]} against ${W[0]}.`),fair(3)),
     F(_(`${NS*SL} ms sonunda A ${gEnd[0]}, B ${gEnd[1]}, C ${gEnd[2]} ms aldı.`,`After ${NS*SL} ms, A has had ${gEnd[0]}, B ${gEnd[1]} and C ${gEnd[2]} ms.`),fair(NS)),
     F(_(`EEVDF: v ≤ ${fmt(avgV,1)} olanlar uygun; en yakın son tarihli ${VN[pick]} seçilir.`,`EEVDF: tasks with v ≤ ${fmt(avgV,1)} are eligible; ${VN[pick]} has the earliest deadline.`),fair(E,1))],key:3}],
  quiz:{q:_('G1 (c=2, p=5) ve G2 (c=4, p=8) için hangisi doğrudur?','For T1 (c=2, p=5) and T2 (c=4, p=8), which is true?'),
   a:[_('U > 1, hiçbir algoritma yetişemez','U > 1, so no algorithm can manage'),_('U = 0,9: EDF yetişir, RM sınır testiyle garanti verilemez','U = 0.9: EDF meets all deadlines; the RM bound test gives no guarantee'),_('U = 0,9: RM sınırın altında olduğu için garantilidir','U = 0.9: it is under the RM bound, so RM is guaranteed')],ok:1,
   why:_('U = 2/5 + 4/8 = 0,9. Bu değer 1’den küçük, 0,828’den büyüktür.','U = 2/5 + 4/8 = 0.9, which is below 1 and above 0.828.')}};
});
