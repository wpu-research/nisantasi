lesson(()=>{
  const fmt=x=>{const s=String(Math.round(x*100)/100);return LANG==='tr'?s.replace('.',','):s};
  const pct=x=>{const s=fmt(Math.round(x*10)/10);return LANG==='tr'?'%'+s:s+'%'};

  /* birim adımlı zamanlayıcı. rr: q dolunca kuyruğun sonuna; prio: küçük sayı yüksek öncelik, kesintili */
  const sim=(jobs,pol,q)=>{
    const rem={},fin={},first={},log=[];jobs.forEach(j=>rem[j.id]=j.b);
    const J=id=>jobs[id-1];let cur=null,left=0,fifo=[],t=0;
    for(;;t++){
      jobs.filter(j=>j.a===t).forEach(j=>fifo.push(j.id));
      if(cur&&rem[cur]===0)cur=null;
      if(pol==='rr'){
        if(cur&&left===0){fifo.push(cur);cur=null}
        if(!cur&&fifo.length){cur=fifo.shift();left=q}
      }else{
        if(cur)fifo.push(cur);
        fifo.sort((x,y)=>J(x).p-J(y).p||J(x).a-J(y).a||x-y);cur=fifo.shift()||null;
      }
      log.push({run:cur,q:[...fifo],rem:{...rem}});
      if(jobs.every(j=>rem[j.id]===0))break;
      if(cur){if(first[cur]===undefined)first[cur]=t;rem[cur]--;left--;if(rem[cur]===0)fin[cur]=t+1}
    }
    const end=t,segs=[];
    log.slice(0,end).forEach((l,i)=>{const s=segs[segs.length-1];if(s&&s.id===l.run&&s.e===i)s.e++;else if(l.run)segs.push({id:l.run,s:i,e:i+1})});
    const res=jobs.map(j=>({...j,f:fin[j.id],w:fin[j.id]-j.a-j.b,r:first[j.id]-j.a}));
    const avg=k=>res.reduce((a,x)=>a+x[k],0)/res.length;
    return{jobs,log,segs,end,res,aw:avg('w'),ar:avg('r'),cs:segs.length-1};
  };
  const set=(rows)=>rows.map(([a,b,p],i)=>({id:i+1,a,b,p}));
  const JR=set([[0,7],[0,3],[0,5],[0,2]]),Q=2,BQ=8;
  const rr=sim(JR,'rr',Q),big=sim(JR,'rr',BQ);
  const JP=set([[0,6,3],[1,4,1],[2,2,4],[3,3,2]]),pr=sim(JP,'prio');

  const view=(S,t,name,prio)=>{
    const u=14/S.end,X=v=>-7+v*u,n=[B('rail',0,0,3,14.4,.2,1.7,'',{c:'dark'}),
      P('q',-3.5,-1.4,7,2.6,prio?_('Hazır kuyruğu (öncelik sırası)','Ready queue (by priority)'):_('Hazır kuyruğu','Ready queue')),P('pc',2.8,-1.4,3.2,2.8,_('İşlemci','Processor')),P('dn',6.3,-1.4,2.6,2.8,_('Biten','Done')),
      M('cpu','cpu',2.8,.45,-1.6,{s:.95}),T('nm',-6,2.3,-2.2,name,{pill:1,c:'kern',fs:.44})];
    const l=S.log[t];
    S.jobs.forEach(j=>{const lab='P'+j.id+(prio?' ['+j.p+']':''),st={c:'p'+j.id,in:1,flat:1};
      if(j.a>t)return;
      const f=S.res[j.id-1].f;
      if(f<=t){const di=S.res.filter(x=>x.f<f).length;n.push(B('j'+j.id,6.3,.45+di*.5,-1.6,1.5,.45,1.2,'P'+j.id,st))}
      else if(l.run===j.id)n.push(B('j'+j.id,2.8,1.04,-1.6,1.5,.6,1.2,lab+'\n'+l.rem[j.id],{...st,hot:1}));
      else{const qi=l.q.indexOf(j.id);n.push(B('j'+j.id,-1.1-qi*1.7,.45,-1.6,1.55,.7,1.3,lab+'\n'+l.rem[j.id],st))}
    });
    S.segs.forEach((g,i)=>{if(g.s>=t)return;const e=Math.min(g.e,t);
      n.push(B('g'+i,X((g.s+e)/2),.2,3,(e-g.s)*u-.06,.75,1.4,'P'+g.id,{c:'p'+g.id,flat:1,hot:e===t}),T('s'+i,X(g.s),.3,4.3,String(g.s),{mono:1,c:'muted'}))});
    if(t===S.end)n.push(T('te',X(t),.3,4.3,String(t),{mono:1,c:'muted'}));
    n.push(T('now',X(t),1.9,3,'t='+t,{pill:1,c:'accent',mono:1}));
    return n;
  };

  const compare=(k)=>{
    const u=11.5/rr.end,X=v=>-4.5+v*u,n=[];
    [['q='+Q,rr],['q='+BQ,big]].forEach(([nm,S],r)=>{const z=-1.8+r*3.4;
      n.push(B('rl'+r,1.25,0,z,11.9,.2,1.7,'',{c:'dark'}),P('nm'+r,-6.4,z,2.6,1.7,nm,{hot:r===k||k===2}));
      S.segs.forEach((g,i)=>n.push(B(`g${r}_${i}`,X((g.s+g.e)/2),.2,z,(g.e-g.s)*u-.06,.6,1.3,'P'+g.id,{c:'p'+g.id,flat:1,hot:r===k}),
        T(`t${r}_${i}`,X(g.s),.3,z+1.25,String(g.s),{mono:1,c:'muted'})));
      n.push(T(`t${r}e`,X(S.end),.3,z+1.25,String(S.end),{mono:1,c:'muted'}));
      if(r<=k)n.push(T('av'+r,-6.4,1.5,z,_(`bekleme ${fmt(S.aw)}\nyanıt ${fmt(S.ar)}`,`waiting ${fmt(S.aw)}\nresponse ${fmt(S.ar)}`),{pill:1,c:r===k?'accent':'ink',fs:.4}));
    });
    return n;
  };

  /* bağlam değiştirme payı: 12 birimlik şeritte s / (q+s) oranı */
  const CS=0.1,QS=[10,1,0.1],share=q=>100*CS/(q+CS);
  const cost=k=>{
    const n=[];
    QS.forEach((q,r)=>{const z=-3+r*3,f=CS/(q+CS),W=11;
      n.push(P('nm'+r,-6.2,z,2.6,1.8,'q='+fmt(q)+' ms',{hot:r===k}),B('rl'+r,1,0,z,11.4,.2,1.8,'',{c:'dark'}));
      if(r<=k){const wu=W*(1-f),ws=W*f;
        n.push(B('u'+r,-4.5+wu/2,.2,z,wu-.05,.6,1.3,_('yararlı iş','useful work'),{c:'ok',flat:1,hot:r===k,face:'top'}),
          B('s'+r,-4.5+wu+ws/2,.2,z,Math.max(.08,ws-.05),1,1.3,'',{c:'bad',flat:1,hot:1}),
          T('pc'+r,6-ws/2,2,z,pct(share(q)),{pill:1,c:'bad',fs:.44}));}
    });
    n.push(T('lg',1,.4,4.6,_(`bir bağlam değiştirme s = ${fmt(CS)} ms`,`one context switch s = ${fmt(CS)} ms`),{pill:1,c:'bad'}));
    return n;
  };

  /* açlık ve yaşlandırma: D düşük öncelikli (6); her STEP birimde 2 öncelikli yeni iş gelir */
  const STEP=3,H=18;
  const starve=aging=>{
    const L={a:0,b:3,p:6},q=[],log=[];let t=0,done=false;
    while(t<H){
      q.push({k:t/STEP+1,a:t,p:2});
      const pl=aging?Math.max(1,L.p-Math.floor((t-L.a)/aging)):L.p,h=q[0];
      if(!done&&(pl<h.p||pl===h.p&&L.a<=h.a)){log.push({low:1,s:t,pl});done=true;t+=L.b;q.push({k:(t-STEP)/STEP+1,a:t-STEP,p:2})}
      else{q.shift();log.push({k:h.k,s:t,pl});t+=STEP}
    }
    return log;
  };
  const no=starve(0),ag=starve(STEP),lowAt=ag.find(x=>x.low).s;
  const hn=_('Y','H'),ln=_('D','L');
  const ladder=(k,aging)=>{
    const u=11/H,X=v=>-4.3+v*u,n=[],log=aging?ag:no,cur=log[k],done=aging&&cur.s>lowAt;
    [[_('yaşlandırma yok','no aging'),no],[_('yaşlandırma','aging'),ag]].forEach(([nm,lg],r)=>{const z=-.2+r*2.8,on=r===(aging?1:0);
      n.push(B('rl'+r,1.2,0,z,11.3,.2,1.6,'',{c:'dark'}),P('nm'+r,-6.6,z,3.8,1.7,nm,{hot:on}));
      lg.forEach((g,i)=>{if(!(r<(aging?1:0)||on&&i<=k))return;
        n.push(B(`g${r}_${i}`,X(g.s+STEP/2),.2,z,STEP*u-.08,g.low?.9:.6,1.3,g.low?ln:hn+g.k,{c:g.low?'p4':'p2',flat:1,hot:on&&i===k}))});
    });
    for(let v=0;v<=H;v+=STEP)n.push(T('t'+v,X(v),.3,3.9,String(v),{mono:1,c:'muted'}));
    const lv=done?1:7-cur.pl;
    n.push(P('lp',-1,-3.6,3,2,''),B('lv',-1,.45,-3.6,1.4,.4*lv,1.1,ln,{c:'p4',flat:1,face:'front',hot:cur.low}),
      T('lt',2.6,1.4,-3.6,done?_('D bitti','L is done'):_(`D’nin önceliği: ${cur.pl}\n(Y’ninki 2)`,`priority of L: ${cur.pl}\n(H has 2)`),{pill:1,c:cur.low?'accent':'ink',fs:.42}));
    return n;
  };

  return{id:'round-robin',goal:_('Herkese sırayla pay vermek ile önemliye öncelik vermek arasında ne kaybedilir?','What do we trade between giving everyone a turn and favouring the important jobs?'),
  steps:[
   {t:_('Round Robin: sırayla dilim','Round Robin: take turns'),body:[
     _('**Round Robin** (RR), FCFS’e zaman dilimi ekler. Süreç en çok q birim çalışır; bitmediyse zaman kesmesiyle durdurulup kuyruğun sonuna geçer.','**Round Robin** (RR) adds a time quantum to FCFS. A process runs for at most q units; if unfinished, a timer interrupt stops it and it goes to the back of the queue.'),
     _('Burada q=2 ve P1–P4’ün patlamaları 7, 3, 5, 2; hepsi t=0’da numara sırasıyla hazır. Dilimden erken biten süreç işlemciyi hemen bırakır.','Here q=2 and P1–P4 have bursts 7, 3, 5 and 2, all ready at t=0 in number order. A process that finishes early gives up the CPU at once.')],
    frames:[F(_('P1 ilk dilimi alır.','P1 gets the first quantum.'),view(rr,0,'RR q=2')),
     F(_('t=2: P1’in 5 birimi kaldı, kuyruğun sonuna gider. Sıra P2’de.','t=2: P1 has 5 left and goes to the back. P2 is next.'),view(rr,2,'RR q=2')),
     F(_('t=6: ilk turda herkes en çok 6 birimde CPU gördü.','t=6: in the first round nobody waited more than 6 units for the CPU.'),view(rr,6,'RR q=2')),
     F(_('t=8: P4 tek dilimde bitti, sıra yeniden P1’de.','t=8: P4 finished in one quantum; P1 is up again.'),view(rr,8,'RR q=2')),
     F(_('t=11: P2 son 1 birimini kullanıp erken çıktı.','t=11: P2 used its last unit and left early.'),view(rr,11,'RR q=2')),
     F(_(`Ortalama bekleme (${rr.res.map(x=>x.w).join(' + ')})/4 = ${fmt(rr.aw)}.`,`Average waiting (${rr.res.map(x=>x.w).join(' + ')})/4 = ${fmt(rr.aw)}.`),view(rr,rr.end,'RR q=2'))]},
   {t:_('Küçük q mu, büyük q mu?','Small or large quantum?'),cam:[18,48],body:[
     _(`q en uzun patlamadan büyükse kimse kesilmez ve RR, FCFS’e dönüşür. Burada q=${BQ} bunu sağlar.`,`If q exceeds the longest burst, nobody is preempted and RR turns into FCFS. Here q=${BQ} does that.`),
     _('Küçük q yanıt süresini kısaltır ama ortalama beklemeyi iyileştirmek zorunda değildir ve bağlam değiştirmeyi artırır. RR’de en kötü ilk yanıt (n−1)·q kadardır.','A small q shortens response time, but need not improve average waiting, and it adds context switches. In RR the worst first response is (n−1)·q.')],
    frames:[F(_(`q=${Q}: ${rr.cs} bağlam değiştirme, ortalama yanıt ${fmt(rr.ar)}.`,`q=${Q}: ${rr.cs} context switches, average response ${fmt(rr.ar)}.`),compare(0)),
     F(_(`q=${BQ}: ${big.cs} bağlam değiştirme, ortalama yanıt ${fmt(big.ar)}.`,`q=${BQ}: ${big.cs} context switches, average response ${fmt(big.ar)}.`),compare(1)),
     F(_(`Bekleme q=${BQ}’de daha az (${fmt(big.aw)} < ${fmt(rr.aw)}), yanıt q=${Q}’de çok daha iyi.`,`Waiting is lower with q=${BQ} (${fmt(big.aw)} < ${fmt(rr.aw)}); response is far better with q=${Q}.`),compare(2))],key:2},
   {t:_('Bağlam değiştirmenin payı','The cost of context switching'),cam:[14,46],body:[
     _('Her dilimin sonunda s süresi bağlam değiştirmeye gider. Süreçler hep dilimi doldurursa kayıp oranı s / (q + s) olur.','After each quantum, s time goes into a context switch. If processes always use the full quantum, the fraction lost is s / (q + s).'),
     _('q çok büyük olmamalı, s’den de çok büyük olmalı. Yaygın bir pratik kural: CPU patlamalarının yaklaşık %80’i q’dan kısa olsun.','q should be much larger than s without being huge. A common rule of thumb is that about 80% of CPU bursts should be shorter than q.')],
    frames:[F(_(`q=10 ms, s=0,1 ms: kayıp ${pct(share(10))}.`,`q=10 ms, s=0.1 ms: ${pct(share(10))} is lost.`),cost(0)),
     F(_(`q=1 ms: kayıp ${pct(share(1))}.`,`q=1 ms: ${pct(share(1))} is lost.`),cost(1)),
     F(_(`q=0,1 ms: dilim anahtarlama kadar kısa, işlemcinin ${pct(share(0.1))} kadarı boşa gider.`,`q=0.1 ms: the quantum is as short as the switch, so ${pct(share(0.1))} of the CPU is wasted.`),cost(2))]},
   {t:_('Öncelik zamanlaması','Priority scheduling'),body:[
     _('**Öncelik zamanlamasında** her sürece bir sayı verilir ve en öncelikli hazır süreç çalışır. Bu derste küçük sayı yüksek önceliktir; bazı sistemlerde tersidir, soruda kontrol et.','In **priority scheduling** each process has a number and the highest-priority ready process runs. Here a smaller number means higher priority; some systems do the opposite, so check.'),
     _('SJF de bir öncelik zamanlamasıdır: öncelik, tahmin edilen patlama süresidir. Aşağıda kesintili sürüm var; köşeli parantez içindeki sayı önceliktir.','SJF is itself priority scheduling, with the predicted burst as the priority. The preemptive version is shown; the number in brackets is the priority.')],
    frames:[F(_('t=0: yalnız P1 [3] var.','t=0: only P1 [3] is here.'),view(pr,0,_('Öncelik','Priority'),1)),
     F(_('t=1: P2 [1] gelir ve P1’i keser.','t=1: P2 [1] arrives and preempts P1.'),view(pr,1,_('Öncelik','Priority'),1)),
     F(_('t=5: P2 bitti. Kuyrukta en öncelikli P4 [2].','t=5: P2 is done. P4 [2] has the highest priority.'),view(pr,5,_('Öncelik','Priority'),1)),
     F(_('t=8: P1 [3], P3’ten [4] önce gelir.','t=8: P1 [3] goes ahead of P3 [4].'),view(pr,8,_('Öncelik','Priority'),1)),
     F(_(`t=${pr.end}. Bekleme ${pr.res.map(x=>x.w).join(', ')}; ortalama ${fmt(pr.aw)}.`,`t=${pr.end}. Waiting ${pr.res.map(x=>x.w).join(', ')}; average ${fmt(pr.aw)}.`),view(pr,pr.end,_('Öncelik','Priority'),1))],key:1},
   {t:_('Açlık ve yaşlandırma','Starvation and aging'),cam:[14,40],body:[
     _('Yüksek öncelikli işler gelmeye devam ederse düşük öncelikli süreç hiç çalışamayabilir. Buna **açlık** (starvation) denir.','If high-priority work keeps arriving, a low-priority process may never run. This is **starvation**.'),
     _(`Çözüm **yaşlandırma** (aging): bekleyen sürecin önceliği zamanla yükseltilir. Burada her ${STEP} birimde sayı 1 azalır; eşitlikte önce gelen seçilir.`,`The fix is **aging**: raise the priority of a process the longer it waits. Here its number drops by 1 every ${STEP} units; ties go to the earlier arrival.`)],
    frames:[F(_('D [6] bekliyor; her 3 birimde bir Y [2] işi geliyor.','L [6] is waiting while an H [2] job arrives every 3 units.'),ladder(0,0)),
     F(_(`Yaşlandırma yoksa t=${H} olduğunda D hâlâ hiç çalışmadı.`,`Without aging, L still has not run at t=${H}.`),ladder(no.length-1,0)),
     F(_('Yaşlandırma ile D’nin sayısı bekledikçe küçülür.','With aging, L’s number shrinks as it waits.'),ladder(2,1)),
     F(_(`t=${lowAt}: D’nin önceliği 2 oldu, daha önce geldiği için seçilir.`,`t=${lowAt}: L has reached priority 2 and, having arrived earlier, is picked.`),ladder(ag.findIndex(x=>x.low),1)),
     F(_(`D ${lowAt} birim bekleyip çalıştı. Açlık sınırlandı.`,`L ran after waiting ${lowAt} units. Starvation is bounded.`),ladder(ag.length-1,1))],key:3}],
  quiz:{q:_('RR’de 5 süreç hazır ve q = 4 ms. Bağlam değiştirme süresi yok sayılırsa bir süreç bir sonraki dilimi için en çok ne kadar bekler?','Five processes are ready under RR with q = 4 ms. Ignoring switch time, what is the longest a process waits for its next quantum?'),
   a:['20 ms','16 ms','4 ms'],ok:1,why:_('Öteki 4 süreç en çok birer dilim kullanır: (5 − 1) × 4 = 16 ms.','Each of the other 4 uses at most one quantum: (5 − 1) × 4 = 16 ms.')}};
});
