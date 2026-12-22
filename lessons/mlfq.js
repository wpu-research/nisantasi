lesson(()=>{
  const QQ=[2,4,Infinity],NM=['A','B','C'];

  /* birim adımlı MLFQ: p = [CPU,G/Ç,CPU,...], S = yükseltme aralığı (0: yok) */
  const sim=(jobs,S)=>{
    const st=jobs.map(j=>({i:0,left:j.p[0],lv:0,used:0,state:'no',io:0})),q=[[],[],[]],log=[],fin=[],first=[];let cur=null,t=0;
    for(;;t++){
      jobs.forEach((j,i)=>{if(j.a===t){st[i].state='rdy';q[0].push(i)}});
      st.forEach((s,i)=>{if(s.state==='io'&&s.io===0){s.state='rdy';q[s.lv].push(i)}});
      if(cur!==null&&st[cur].used>=QQ[st[cur].lv]){const s=st[cur];s.lv=Math.min(2,s.lv+1);s.used=0;q[s.lv].push(cur);cur=null}
      const boost=S>0&&t>0&&t%S===0&&st.some(s=>s.state!=='done');
      if(boost){q[0]=[...(cur!==null?[cur]:[]),...q[0],...q[1],...q[2]];q[1]=[];q[2]=[];cur=null;st.forEach(s=>{s.lv=0;s.used=0})}
      const top=q.findIndex(x=>x.length);
      if(cur!==null&&top>=0&&top<st[cur].lv){q[st[cur].lv].unshift(cur);cur=null}
      if(cur===null&&top>=0)cur=q[top].shift();
      log.push({run:cur,q:q.map(x=>[...x]),lv:st.map(s=>s.lv),left:st.map(s=>s.left),io:st.map(s=>s.state==='io'),done:st.map(s=>s.state==='done'),boost});
      if(st.every(s=>s.state==='done'))break;
      st.forEach(s=>{if(s.state==='io')s.io--});
      if(cur!==null){const s=st[cur],p=jobs[cur].p;if(first[cur]===undefined)first[cur]=t;s.left--;s.used++;
        if(s.left===0){s.used=0;if(++s.i>=p.length){s.state='done';fin[cur]=t+1}else{s.io=p[s.i];s.left=p[++s.i];s.state='io'}cur=null}}
    }
    const segs=[];
    log.slice(0,t).forEach((l,i)=>{if(l.run===null)return;const lv=l.lv[l.run],s=segs[segs.length-1];if(s&&s.j===l.run&&s.lv===lv&&s.e===i)s.e++;else segs.push({j:l.run,lv,s:i,e:i+1})});
    return{jobs,log,segs,end:t,fin,resp:jobs.map((j,i)=>first[i]-j.a)};
  };
  const rep=(n,c,io)=>{const p=[c];for(let k=1;k<n;k++)p.push(io,c);return p};
  /* 1. küme: hesapçı A, etkileşimli B, orta boy C */
  const X1=sim([{a:0,p:[13]},{a:0,p:rep(5,1,3)},{a:5,p:[5]}],0);
  /* 2. küme: A ve CPU'yu hiç boş bırakmayan iki etkileşimli iş */
  const J2=[{a:0,p:[8]},{a:0,p:rep(12,1,1)},{a:0,p:rep(12,1,1)}],BS=10,N=sim(J2,0),Y=sim(J2,BS);
  const second=(S,j)=>S.segs.filter(g=>g.j===j)[1].s;
  const firstA=second(N,0),boostA=second(Y,0);

  const qz=[-4.6,-2.4,-.2],qn=['Q0 · q=2','Q1 · q=4','Q2 · FCFS'];
  const view=(S,t,o={})=>{
    const u=14/S.end,X=v=>-7+v*u,l=S.log[t],n=[B('rail',0,0,3,14.4,.2,1.7,'',{c:'dark'}),
      qz.map((z,i)=>[P('q'+i,-3.8,z,5.6,1.8,'',{hot:l.run!==null&&l.lv[l.run]===i}),T('qn'+i,-8.3,.7,z,qn[i],{pill:1,fs:.4,c:l.run!==null&&l.lv[l.run]===i?'accent':'ink'})]),
      P('pc',1.3,-2.4,3,2.8,_('İşlemci','Processor')),M('cpu','cpu',1.3,.45,-2.4,{s:.9}),
      P('io',5.6,-3.8,3.6,2.3,_('G/Ç bekliyor','Waiting on I/O')),P('dn',5.6,-.6,3.6,2.3,_('Biten','Done'))];
    let ni=0,nd=0;
    S.jobs.forEach((j,i)=>{if(j.a>t)return;const id='j'+i,lab=NM[i],st={c:'p'+(i+1),in:1,flat:1};
      if(l.done[i])n.push(B(id,4.6+nd++*1.3,.45,-.8,1.1,.45,1,lab,st));
      else if(l.io[i])n.push(B(id,4.6+ni++*1.3,.45,-4,1.1,.6,1,lab,st));
      else if(l.run===i)n.push(B(id,1.3,1,-2.4,1.3,.6,1.1,lab+' · '+l.left[i],{...st,hot:1}));
      else{const lv=l.lv[i],k=l.q[lv].indexOf(i);n.push(B(id,-1.9-k*1.6,.45,qz[lv],1.4,.6,1.3,lab+' · '+l.left[i],st))}
    });
    /* o.merge: B ile C'nin birer birimlik uzun nöbetleşmesi tek blokta toplanır */
    const bars=[];S.segs.forEach(g=>{if(g.s>=t)return;const e=Math.min(g.e,t),last=bars[bars.length-1],bc=o.merge&&g.j>0;
      if(bc&&last&&last.bc&&last.e===g.s)last.e=e;else bars.push({...g,e,bc})});
    bars.forEach((g,i)=>n.push(B('g'+i,X((g.s+g.e)/2),.2,3,(g.e-g.s)*u-.05,g.bc?.75:[1.1,.75,.4][g.lv],1.4,g.bc?_('B ve C sırayla','B and C in turn'):NM[g.j],{c:g.bc?'p5':'p'+(g.j+1),flat:1,hot:g.e===t})));
    for(let v=0;v<S.end;v+=5)if(v<=t&&S.end-v>2)n.push(T('s'+v,X(v),.3,4.3,String(v),{mono:1,c:'muted'}));
    if(t===S.end)n.push(T('te',X(t),.3,4.3,String(t),{mono:1,c:'muted'}));
    n.push(T('now',-8.3,.5,3,'t='+t,{pill:1,c:'accent',mono:1}));
    if(l.boost)n.push(T('bo',-3.8,2.4,-4.6,_('yükseltme: herkes Q0’a','boost: everyone to Q0'),{pill:1,c:'bad',fs:.42}));
    return n;
  };

  /* her kuyruk için ayrı ray: parçanın hangi katta çalıştığı */
  const lanes=(t,stats)=>{
    const S=X1,u=13/S.end,X=v=>-5+v*u,n=[];
    qz.forEach((_z,i)=>{const z=-3+i*2.4;n.push(B('rl'+i,1.5,0,z,13.4,.2,1.7,'',{c:'dark'}),P('qn'+i,-7.2,z,3.6,1.7,qn[i]))});
    S.segs.forEach((g,i)=>{if(g.s>=t)return;const e=Math.min(g.e,t);
      n.push(B('g'+i,X((g.s+e)/2),.2,-3+g.lv*2.4,(e-g.s)*u-.05,.7,1.4,NM[g.j],{c:'p'+(g.j+1),flat:1,hot:e===t}))});
    for(let v=0;v<S.end;v+=5)n.push(T('s'+v,X(v),.3,3.2,String(v),{mono:1,c:'muted'}));
    n.push(T('te',X(S.end),.3,3.2,String(S.end),{mono:1,c:'muted'}),T('now',X(t),2,-3,'t='+t,{pill:1,c:'accent',mono:1}));
    if(stats)S.jobs.forEach((j,i)=>n.push(B('st'+i,-3+i*4.6,0,5.2,4.2,.35,1.5,NM[i]+': '+_('yanıt ','response ')+S.resp[i]+'\n'+_('dönüş ','turnaround ')+(S.fin[i]-j.a),{c:'p'+(i+1),flat:1,fs:.44})));
    return n;
  };

  return{id:'mlfq',goal:_('Patlama süresini bilmeden kısa ve etkileşimli işler nasıl öne alınır?','How can short, interactive jobs go first without knowing burst lengths?'),
  steps:[
   {t:_('Üç katlı kuyruk','Three levels of queues'),cam:[22,40],body:[
     _('**Çok düzeyli geri beslemeli kuyrukta** (MLFQ) birkaç hazır kuyruğu vardır ve süreç davranışına göre kuyruk değiştirir. Hep en üstteki dolu kuyruk çalışır.','A **multilevel feedback queue** (MLFQ) keeps several ready queues and moves processes between them according to how they behave. The highest non-empty queue always runs.'),
     _('Burada Q0’ın dilimi 2, Q1’in 4; Q2 FCFS. Yeni gelen süreç Q0’a girer. A uzun hesap (13), B kısa patlamalarla G/Ç (5 × 1), C ise t=5’te gelen 5 birimlik iş.','Here Q0 has a quantum of 2 and Q1 of 4; Q2 is FCFS. New processes enter Q0. A is long computation (13), B does I/O between short bursts (5 × 1), and C is a 5-unit job arriving at t=5.')],
    frames:[F(_('t=0: A ve B Q0’da. Önce A başlar.','t=0: A and B enter Q0. A starts first.'),view(X1,0)),
     F(_('t=2: A dilimini bitirdi, Q1’e iner. Sıra B’de.','t=2: A used up its quantum and drops to Q1. B runs.'),view(X1,2)),
     F(_('t=3: B 1 birim sonra G/Ç istedi. A, Q1’de 4 birimlik dilim alır.','t=3: B asks for I/O after 1 unit. A gets a 4-unit quantum in Q1.'),view(X1,3))],key:1},
   {t:_('CPU ağırlıklı iş aşağı iner','CPU-bound work sinks'),cam:[22,40],body:[
     _('Dilimini sonuna kadar kullanan süreç bir alt kuyruğa iner. Aşağıda dilim uzar, böylece uzun işler daha seyrek bağlam değiştirir.','A process that uses its whole quantum moves down one queue. Quanta grow further down, so long jobs switch context less often.'),
     _('Üst kuyruğa yeni süreç gelirse alttaki hemen kesilir. Kesilen süreç alçalmaz; kalan dilimiyle kendi kuyruğunun başında bekler.','When a process arrives in a higher queue, the lower one is preempted at once. It is not demoted: it waits at the head of its queue with the rest of its quantum.')],
    frames:[F(_('t=5: C, Q0’a gelir ve A’yı keser.','t=5: C arrives in Q0 and preempts A.'),view(X1,5)),
     F(_('t=8: A, Q1’deki diliminin kalan 2 birimini kullanır.','t=8: A uses the 2 units left of its Q1 quantum.'),view(X1,8)),
     F(_('t=10: A’nın 4 birimi doldu, Q2’ye iner. Q1’de C var.','t=10: A has used all 4 and drops to Q2. C is waiting in Q1.'),view(X1,10)),
     F(_('t=14: üstteki kuyruklar boşalınca A, Q2’de sürer.','t=14: with the upper queues empty, A carries on in Q2.'),view(X1,14))],key:2},
   {t:_('G/Ç yapan yukarıda kalır','I/O-bound work stays high'),cam:[22,40],body:[
     _('Dilimi dolmadan işlemciyi bırakan süreç aynı kuyrukta kalır. Etkileşimli işler böyle davrandığı için hep üstte durur ve hemen yanıt alır.','A process that gives up the CPU before its quantum ends stays in the same queue. Interactive jobs behave like this, so they stay on top and respond quickly.'),
     _('MLFQ patlama süresini bilmez; geçmişe bakarak tahmin eder. Sonuç, SJF’ye yaklaşan bir davranıştır.','MLFQ does not know burst lengths; it infers them from past behaviour. The result approximates SJF.')],
    frames:[F(_('t=7: B’nin G/Ç’si bitmişti; yine Q0’da ve öne geçer.','t=7: B’s I/O has finished; it is still in Q0 and goes first.'),view(X1,7)),
     F(_('t=11: B döner dönmez Q1’de çalışan C’yi keser.','t=11: the moment B returns, it preempts C running in Q1.'),view(X1,11)),
     F(_('t=15: C bitti. B yine Q0’dan, A’nın önüne geçer.','t=15: C has finished. B again jumps ahead of A from Q0.'),view(X1,15)),
     F(_('t=19: B’nin son patlaması. A her seferinde bekletiliyor.','t=19: B’s last burst. A is held back every time.'),view(X1,19))],key:1},
   {t:_('Açlık ve periyodik yükseltme','Starvation and the periodic boost'),cam:[22,40],body:[
     _('Üst kuyruklar hiç boşalmazsa alttaki iş **açlık** çeker. Burada B ve C sırayla 1 birim hesaplayıp 1 birim G/Ç yapıyor, işlemci hep dolu kalıyor.','If the upper queues never empty, the job at the bottom **starves**. Here B and C take turns, 1 unit of CPU and 1 of I/O, so the processor is always taken.'),
     _('Çare **periyodik yükseltme** (priority boost): her S birimde bütün süreçler Q0’a alınır. S çok büyükse açlık sürer, çok küçükse uzun işler etkileşimli işleri yavaşlatır.','The cure is a **priority boost**: every S units all processes go back to Q0. Too large an S leaves starvation; too small an S lets long jobs slow down the interactive ones.')],
    frames:[F(_('Yükseltme yok. A ilk dilimden sonra Q1’e indi.','No boost. A dropped to Q1 after its first quantum.'),view(N,2,{merge:1})),
     F(_('t=20: B ve C dönüp duruyor, A t=2’den beri çalışmadı.','t=20: B and C keep cycling; A has not run since t=2.'),view(N,20,{merge:1})),
     F(_(`A ancak t=${firstA}’da, ötekiler bitince CPU bulur.`,`A gets the CPU again only at t=${firstA}, once the others are done.`),view(N,firstA,{merge:1})),
     F(_(`Şimdi S=${BS}. t=${BS}: herkes Q0’a döner.`,`Now S=${BS}. At t=${BS} everyone returns to Q0.`),view(Y,BS,{merge:1})),
     F(_(`t=${boostA}: A yeniden çalışıyor, ${firstA} yerine ${boostA}. anda.`,`t=${boostA}: A is running again, at time ${boostA} instead of ${firstA}.`),view(Y,boostA,{merge:1})),
     F(_('A her yükseltmeden sonra pay alır ve açlık biter.','A gets a share after every boost, so it no longer starves.'),view(Y,Y.end,{merge:1}))],key:4},
   {t:_('Özet: kim nerede çalıştı?','Summary: who ran where?'),cam:[14,48],body:[
     _('MLFQ’nun ayarları: kuyruk sayısı, her kuyruğun algoritması ve dilimi, alçaltma ve yükseltme kuralı, yeni sürecin gireceği kuyruk.','MLFQ is tuned by the number of queues, each queue’s algorithm and quantum, the demotion and boost rules, and the queue a new process enters.'),
     _('Bir süreç dilimi dolmadan hemen önce G/Ç yaparak hep üstte kalmaya çalışabilir. Gerçek tasarımlar bu yüzden kuyrukta harcanan **toplam** süreyi sayar.','A process could game the rules by doing I/O just before its quantum ends. Real designs therefore count the **total** time spent at a level.')],
    frames:[F(_('İlk küme: başta herkes Q0’dan geçer.','First job set: everyone starts in Q0.'),lanes(7)),
     F(_('A ve C dilimlerini tüketince alt kuyruklara indi.','A and C moved down as they used up their quanta.'),lanes(14)),
     F(_('B sonuna kadar Q0’da kaldı; A Q2’de bitirdi.','B stayed in Q0 to the end; A finished in Q2.'),lanes(X1.end)),
     F(_(`Dönüş süreleri: A ${X1.fin[0]}, B ${X1.fin[1]}, C ${X1.fin[2]-X1.jobs[2].a}. Kısa işler oyalanmadı.`,`Turnaround: A ${X1.fin[0]}, B ${X1.fin[1]}, C ${X1.fin[2]-X1.jobs[2].a}. Short jobs were not held up.`),lanes(X1.end,1))]}],
  quiz:{q:_('MLFQ’da Q0’daki (q=2) bir süreç 1 birim çalışıp G/Ç isterse, dönünce hangi kuyruğa girer?','In MLFQ, a process in Q0 (q=2) runs 1 unit and then requests I/O. Which queue does it join on return?'),
   a:['Q1','Q0','Q2'],ok:1,why:_('Dilimini bitirmeden işlemciyi bıraktığı için seviyesi değişmez.','It released the CPU before its quantum ended, so its level does not change.')}};
});
