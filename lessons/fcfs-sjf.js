lesson(()=>{
  const fmt=x=>{const s=String(Math.round(x*100)/100);return LANG==='tr'?s.replace('.',','):s};

  /* birim adımlı zamanlayıcı. pol: fcfs | sjf (kesintisiz) | srtf (kesintili) */
  const sim=(jobs,pol)=>{
    const rem={},fin={},first={},log=[];jobs.forEach(j=>rem[j.id]=j.b);
    const by=(x,y)=>pol==='fcfs'?x.a-y.a||x.id-y.id:pol==='sjf'?x.b-y.b||x.a-y.a||x.id-y.id:rem[x.id]-rem[y.id]||x.a-y.a||x.id-y.id;
    let cur=null,t=0;
    for(;;t++){
      const live=jobs.filter(j=>j.a<=t&&rem[j.id]>0);
      if(cur&&rem[cur.id]===0)cur=null;
      if(pol==='srtf'){const best=[...live].sort(by)[0];if(best&&(!cur||rem[best.id]<rem[cur.id]))cur=best}
      else if(!cur)cur=[...live].sort(by)[0]||null;
      log.push({run:cur&&cur.id,q:live.filter(j=>!cur||j.id!==cur.id).sort(by).map(j=>j.id),rem:{...rem}});
      if(jobs.every(j=>rem[j.id]===0))break;
      if(cur){if(first[cur.id]===undefined)first[cur.id]=t;rem[cur.id]--;if(rem[cur.id]===0)fin[cur.id]=t+1}
    }
    const end=t,segs=[];
    log.slice(0,end).forEach((l,i)=>{const s=segs[segs.length-1];if(s&&s.id===l.run&&s.e===i)s.e++;else if(l.run)segs.push({id:l.run,s:i,e:i+1})});
    const res=jobs.map(j=>({...j,f:fin[j.id],tat:fin[j.id]-j.a,w:fin[j.id]-j.a-j.b,r:first[j.id]-j.a}));
    const avg=k=>res.reduce((a,x)=>a+x[k],0)/res.length;
    return{jobs,log,segs,end,res,aw:avg('w'),at:avg('tat')};
  };
  const set=(bs,as)=>bs.map((b,i)=>({id:i+1,a:as?as[i]:0,b}));
  const A=set([9,4,2,5]),C=set([9,4,2,5],[0,1,2,3]);
  const fA=sim(A,'fcfs'),sA=sim(A,'sjf'),fC=sim(C,'fcfs'),nC=sim(C,'sjf'),rC=sim(C,'srtf');
  const sumW=s=>s.res.map(x=>x.w).join(' + ');
  const avgTxt=s=>`(${sumW(s)})/${s.res.length} = ${fmt(s.aw)}`;

  /* sahne: kuyruk, işlemci, biten ve Gantt rayı */
  const view=(S,t,o={})=>{
    const u=14/S.end,X=v=>-7+v*u,n=[B('rail',0,0,3,14.4,.2,1.7,'',{c:'dark'}),
      P('q',-3.5,-1.4,7,2.6,_('Hazır kuyruğu','Ready queue')),P('pc',2.8,-1.4,3.2,2.8,_('İşlemci','Processor')),P('dn',6.3,-1.4,2.6,2.8,_('Biten','Done')),
      M('cpu','cpu',2.8,.45,-1.6,{s:.95}),o.name&&T('nm',-6,2.3,-2.2,o.name,{pill:1,c:'kern',fs:.44})];
    const l=S.log[Math.min(t,S.log.length-1)];
    S.jobs.forEach(j=>{const lab='P'+j.id,st={c:'p'+j.id,in:1,flat:1};
      if(j.a>t)return;
      if(S.res[j.id-1].f<=t){const di=S.res.filter(x=>x.f<S.res[j.id-1].f).length;n.push(B('j'+j.id,6.3,.45+di*.5,-1.6,1.5,.45,1.2,lab,st))}
      else if(l.run===j.id)n.push(B('j'+j.id,2.8,1.04,-1.6,1.4,.6,1.2,lab+'\n'+l.rem[j.id],{...st,hot:1}));
      else{const qi=l.q.indexOf(j.id);n.push(B('j'+j.id,-1.1-qi*1.7,.45,-1.6,1.5,.7,1.3,lab+'\n'+l.rem[j.id],st))}
    });
    S.segs.forEach((g,i)=>{if(g.s>=t)return;const e=Math.min(g.e,t);
      n.push(B('g'+i,X((g.s+e)/2),.2,3,(e-g.s)*u-.06,.75,1.4,'P'+g.id,{c:'p'+g.id,flat:1,hot:e===t}),T('s'+i,X(g.s),.3,4.3,String(g.s),{mono:1,c:'muted'}))});
    if(t===S.end)n.push(T('te',X(t),.3,4.3,String(t),{mono:1,c:'muted'}));
    n.push(T('now',X(t),1.9,3,'t='+t,{pill:1,c:'accent',mono:1}));
    return n;
  };

  /* iki çizelge alt alta: bekleme karşılaştırması */
  const compare=(rows,k)=>{
    const end=rows[0][1].end,u=12/end,X=v=>-5+v*u,n=[];
    rows.forEach(([nm,S],r)=>{const z=-2.6+r*2.8;
      n.push(B('rl'+r,1,0,z,12.4,.2,1.6,'',{c:'dark'}),P('nm'+r,-7,z,2.8,1.6,nm,{hot:r===k}));
      S.segs.forEach((g,i)=>n.push(B(`g${r}_${i}`,X((g.s+g.e)/2),.2,z,(g.e-g.s)*u-.06,.6,1.3,'P'+g.id,{c:'p'+g.id,flat:1,hot:r===k}),
        T(`t${r}_${i}`,X(g.s),.3,z+1.2,String(g.s),{mono:1,c:'muted'})));
      n.push(T(`t${r}e`,X(end),.3,z+1.2,String(end),{mono:1,c:'muted'}));
      if(k===undefined||r<=k)n.push(T('av'+r,-7,1.25,z,_(`bekleme ${fmt(S.aw)}`,`waiting ${fmt(S.aw)}`),{pill:1,c:r===k?'accent':'ink',fs:.42}));
    });
    return n;
  };

  /* üstel ortalama */
  const AL=.5,T0=8,OBS=[4,6,12,10],PRED=[T0];OBS.forEach((t,i)=>PRED.push(AL*t+(1-AL)*PRED[i]));
  const expv=k=>{
    const H=.28,n=[B('base',0,0,0,14,.2,3,'',{c:'dark'})];
    PRED.forEach((p,i)=>{const x=-5.6+i*2.8;
      if(i<=k)n.push(B('p'+i,x+.55,.2,0,1,p*H,1,fmt(p),{c:'p5',face:'front',hot:i===k,flat:1,fs:.46}),T('pl'+i,x+.55,p*H+.65,0,'τ'+i,{mono:1,c:i===k?'accent':'muted'}));
      if(i<k&&i<OBS.length)n.push(B('t'+i,x-.55,.2,0,1,OBS[i]*H,1,String(OBS[i]),{c:'p3',face:'front',flat:1,fs:.46}),T('tl'+i,x-.55,OBS[i]*H+.65,0,'t'+i,{mono:1,c:'muted'}));
    });
    n.push(T('lg1',-3.5,.3,2.6,_('t: ölçülen patlama','t: measured burst'),{pill:1,c:'p3'}),T('lg2',3.5,.3,2.6,_('τ: tahmin','τ: prediction'),{pill:1,c:'p5'}));
    return n;
  };
  const calc=i=>`τ${i+1} = 0${_(',','.')}5·${OBS[i]} + 0${_(',','.')}5·${fmt(PRED[i])} = ${fmt(PRED[i+1])}`;

  return{id:'fcfs-sjf',goal:_('Aynı işler farklı sırayla çalışınca bekleme ne kadar değişir?','How much does waiting change when the same jobs run in a different order?'),
  steps:[
   {t:_('FCFS: ilk gelen ilk','FCFS: first come, first served'),body:[
     _('**FCFS** (first come, first served) işleri geliş sırasıyla, kesmeden çalıştırır. Bir FIFO kuyruk yeter.','**FCFS** (first come, first served) runs jobs in arrival order without preemption. A FIFO queue is all it needs.'),
     _('Burada P1–P4’ün patlamaları 9, 4, 2, 5 ve hepsi t=0’da, numara sırasıyla kuyrukta. Sıra kötüyse ortalama bekleme büyür.','Here P1–P4 have bursts 9, 4, 2 and 5, all queued at t=0 in number order. A poor order makes the average waiting time large.')],
    frames:[F(_('P1 en uzun iş ve sırada en önde: CPU’ya o girer.','P1 is the longest job and first in line, so it takes the CPU.'),view(fA,0,{name:'FCFS'})),
     F(_('P1 bitene kadar 9 birim herkes bekler. Sonra P2.','Everyone waits 9 units until P1 ends. Then P2 runs.'),view(fA,9,{name:'FCFS'})),
     F(_('2 birimlik P3 ancak t=13’te başlayabiliyor.','P3 needs just 2 units but cannot start until t=13.'),view(fA,13,{name:'FCFS'})),
     F(_('Sırada en sonda P4 var.','P4 comes last.'),view(fA,15,{name:'FCFS'})),
     F(_(`Ortalama bekleme ${avgTxt(fA)}.`,`Average waiting ${avgTxt(fA)}.`),view(fA,fA.end,{name:'FCFS'}))]},
   {t:_('Konvoy etkisi ve SJF','Convoy effect and SJF'),body:[
     _('Kısa işlerin uzun bir işin arkasında dizilmesine **konvoy etkisi** denir. CPU ağırlıklı tek süreç, G/Ç ağırlıklıları ve aygıtları da bekletir.','Short jobs lining up behind a long one is the **convoy effect**. A single CPU-bound process also stalls the I/O-bound ones, leaving devices idle.'),
     _('**SJF** (shortest job first) en kısa sonraki patlamayı seçer. Aynı anda hazır işlerde ortalama beklemeyi en aza indirir; bedeli, uzun işin aç kalabilmesidir.','**SJF** (shortest job first) picks the shortest next burst. For jobs that are ready together it gives the minimum average waiting time; the price is that long jobs can starve.')],
    frames:[F(_('FCFS’te üç kısa iş P1’in arkasında konvoy olur.','Under FCFS three short jobs form a convoy behind P1.'),view(fA,3,{name:'FCFS'})),
     F(_('SJF aynı işlerde en kısayı, P3’ü, başa alır.','SJF, with the same jobs, puts the shortest one, P3, first.'),view(sA,0,{name:'SJF'})),
     F(_('Sonra 4 birimlik P2, ardından 5 birimlik P4.','Then P2 with 4 units, followed by P4 with 5.'),view(sA,6,{name:'SJF'})),
     F(_('Uzun P1 en sona kaldı.','The long P1 is left until last.'),view(sA,11,{name:'SJF'})),
     F(_(`SJF ortalama bekleme ${avgTxt(sA)}.`,`SJF average waiting ${avgTxt(sA)}.`),view(sA,sA.end,{name:'SJF'}))],key:4},
   {t:_('SRTF: kalan süresi en kısa','SRTF: shortest remaining time'),body:[
     _('**SRTF** (shortest remaining time first), SJF’nin kesintili biçimidir. Yeni gelen işin patlaması, çalışanın kalan süresinden kısaysa işlemci ona geçer.','**SRTF** (shortest remaining time first) is preemptive SJF. If a new arrival needs less than what the running job has left, the CPU switches to it.'),
     _('Aynı dört iş şimdi t = 0, 1, 2, 3 anlarında geliyor. Karşılaştırmayı çalışanın toplam süresiyle değil **kalan** süresiyle yapmak gerekir.','The same four jobs now arrive at t = 0, 1, 2 and 3. Compare against the **remaining** time of the running job, not its total burst.')],
    frames:[F(_('t=0: yalnız P1 var, başlar.','t=0: only P1 is here, so it starts.'),view(rC,0,{name:'SRTF'})),
     F(_('t=1: P2 (4) gelir. P1’in kalanı 8, P2 keser.','t=1: P2 (4) arrives. P1 has 8 left, so P2 preempts.'),view(rC,1,{name:'SRTF'})),
     F(_('t=2: P3 (2) gelir. P2’nin kalanı 3, P3 keser.','t=2: P3 (2) arrives. P2 has 3 left, so P3 preempts.'),view(rC,2,{name:'SRTF'})),
     F(_('t=4: P3 biter. Kalanlar P2: 3, P4: 5, P1: 8. P2 döner.','t=4: P3 ends. Left: P2 3, P4 5, P1 8. P2 returns.'),view(rC,4,{name:'SRTF'})),
     F(_('t=7: P4 başlar, P1 yine bekler.','t=7: P4 starts and P1 keeps waiting.'),view(rC,7,{name:'SRTF'})),
     F(_(`Bekleme ${avgTxt(rC)}.`,`Waiting ${avgTxt(rC)}.`),view(rC,rC.end,{name:'SRTF'}))]},
   {t:_('Aynı gelişler, üç sonuç','Same arrivals, three results'),cam:[18,48],body:[
     _('Gelişler aynı kalınca üç algoritmanın farkı yalnız seçim kuralından gelir. Kesintisiz SJF, P1 başladıktan sonra gelen kısa işlere dokunamaz.','With identical arrivals, the only difference is the selection rule. Nonpreemptive SJF cannot touch P1 once it has started, however short the later jobs are.'),
     _(`Bekleme = bitiş − geliş − patlama. SRTF’de P1: ${rC.res[0].f} − ${rC.res[0].a} − ${rC.res[0].b} = ${rC.res[0].w}.`,`Waiting = finish − arrival − burst. For P1 under SRTF: ${rC.res[0].f} − ${rC.res[0].a} − ${rC.res[0].b} = ${rC.res[0].w}.`)],
    frames:[F(_(`FCFS: ${fmt(fC.aw)} birim ortalama bekleme.`,`FCFS: average waiting of ${fmt(fC.aw)} units.`),compare([['FCFS',fC],['SJF',nC],['SRTF',rC]],0)),
     F(_(`Kesintisiz SJF: ${fmt(nC.aw)}. P3 öne geçti ama P1’i beklemek zorunda.`,`Nonpreemptive SJF: ${fmt(nC.aw)}. P3 jumps ahead but must still wait for P1.`),compare([['FCFS',fC],['SJF',nC],['SRTF',rC]],1)),
     F(_(`SRTF: ${fmt(rC.aw)}. Kesme, kısa işleri hemen araya alır.`,`SRTF: ${fmt(rC.aw)}. Preemption slips the short jobs in at once.`),compare([['FCFS',fC],['SJF',nC],['SRTF',rC]],2))]},
   {t:_('Patlama süresini tahmin etmek','Predicting the burst length'),cam:[14,20],body:[
     _('Sonraki patlamanın uzunluğu önceden bilinemez. SJF bu yüzden geçmişten tahmin eder: **üstel ortalama** τ(n+1) = α·t(n) + (1−α)·τ(n).','The length of the next burst cannot be known in advance, so SJF estimates it from the past with an **exponential average**: τ(n+1) = α·t(n) + (1−α)·τ(n).'),
     _('α=0 ise ölçümler yok sayılır, α=1 ise yalnız son patlamaya bakılır. α=1/2 ile eski değerlerin ağırlığı her adımda yarıya iner.','With α=0 measurements are ignored; with α=1 only the last burst counts. With α=1/2 the weight of older values halves at every step.')],
    frames:[F(_(`Başlangıç tahmini τ0 = ${T0}, α = 0,5.`,`Initial guess τ0 = ${T0}, α = 0.5.`),expv(0)),
     ...OBS.map((t,i)=>F(_(`Ölçülen t${i} = ${t}: ${calc(i)}.`,`Measured t${i} = ${t}: ${calc(i)}.`),expv(i+1)))]}],
  quiz:{q:_('P1 (patlama 7, geliş 0) ve P2 (patlama 3, geliş 2) için SRTF ortalama bekleme süresi kaçtır?','P1 (burst 7, arrives 0) and P2 (burst 3, arrives 2): what is the average waiting time under SRTF?'),
   a:[_('2,5','2.5'),_('1,5','1.5'),'3'],ok:1,why:_(`P2 t=2’de P1’i keser (3 < 5) ve 5’te biter. P1 3 birim, P2 0 birim bekler: 1,5.`,`P2 preempts P1 at t=2 (3 < 5) and ends at 5. P1 waits 3 units, P2 none: 1.5.`)}};
});
