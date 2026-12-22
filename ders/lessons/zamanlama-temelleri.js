lesson(()=>{
  const fmt=x=>{const s=String(Math.round(x*100)/100);return LANG==='tr'?s.replace('.',','):s};
  const pct=x=>LANG==='tr'?'%'+fmt(x):fmt(x)+'%';

  /* patlama benzetimi: tek CPU (sırayla), her sürecin kendi G/Ç aygıtı. p = [CPU,G/Ç,CPU,...] */
  const bursts=ps=>{
    const st=ps.map(p=>({i:0,left:p[0]})),q=ps.map((_p,i)=>i),cpu=[],io=ps.map(()=>[]);let run=null,t=0;
    const add=(a,p,t)=>{const l=a[a.length-1];if(l&&l.p===p&&l.e===t)l.e++;else a.push({p,s:t,e:t+1})};
    while(st.some((s,i)=>s.i<ps[i].length)){
      if(run===null&&q.length)run=q.shift();
      const wake=[];
      st.forEach((s,i)=>{if(s.i<ps[i].length&&s.i%2){add(io[i],i,t);if(--s.left===0){s.i++;s.left=ps[i][s.i];wake.push(i)}}});
      if(run!==null){const s=st[run];add(cpu,run,t);if(--s.left===0){s.i++;s.left=ps[run][s.i];run=null}}
      q.push(...wake);t++;
    }
    return{cpu,io,end:t,busy:cpu.reduce((a,x)=>a+x.e-x.s,0)};
  };
  const PS=[[3,5,2,4,1],[4,4,3]];
  const alone=bursts([PS[0]]),both=bursts(PS);
  const ua=100*alone.busy/alone.end,ub=100*both.busy/both.end;

  /* sahne 1: üç ray (CPU, disk, ağ) */
  const lanes=(sim,t,two)=>{
    const u=.8,x0=-5,X=v=>x0+v*u,lz=[-2.4,0,2.4],n=[];
    n.push(M('cpu','cpu',-6.9,0,lz[0],{s:.75,label:'CPU',hot:1}),M('disk','dsk',-6.9,0,lz[1],{s:.85}),M('nic','net',-6.9,0,lz[2],{s:1.1}),
      T('ld',-6.9,1.75,lz[1],'Disk'),T('ln',-6.9,1.4,lz[2],_('Ağ','Network')));
    lz.forEach((z,i)=>n.push(B('r'+i,x0+6,0,z,12.3,.2,1.3,'',{c:'dark'})));
    const put=(a,z,pre)=>a.forEach((g,i)=>{if(g.s>=t)return;const e=Math.min(g.e,t);
      n.push(B(pre+g.p+'_'+g.s,X((g.s+e)/2),.2,z,(e-g.s)*u-.06,pre==='c'?.75:.45,1.1,'P'+(g.p+1),{c:'p'+(g.p+1),hot:e===t,flat:1}))});
    put(sim.cpu,lz[0],'c');put(sim.io[0],lz[1],'d');if(two)put(sim.io[1],lz[2],'e');
    [0,3,8,11,15].forEach(v=>v<=t&&n.push(T('tk'+v,X(v),.3,3.6,String(v),{mono:1,c:'muted'})));
    n.push(T('now',X(t),1.9,lz[0],'t='+t,{pill:1,c:'accent',mono:1}));
    return n;
  };

  /* sahne 2: karar anları */
  const states=(at,hi,o={})=>{
    const S={run:[0,-2.6],rdy:[-4.6,1.8],wt:[4.6,1.8],end:[4.6,-3.2]};
    const nm={run:_('Çalışıyor','Running'),rdy:_('Hazır','Ready'),wt:_('Bekliyor','Waiting'),end:_('Bitti','Terminated')};
    const path={1:[[1.8,.25,-1.4],[4,.25,.4]],2:[[-1.8,.25,-2.2],[-4.6,.25,.2]],3:[[2.7,.25,1.8],[-2.7,.25,1.8]],4:[[1.9,.25,-3],[3,.25,-3.1]],d:[[-3,.25,.3],[-1.2,.25,-.9]]};
    return[Object.keys(S).map(k=>P('s'+k,S[k][0],S[k][1],k==='end'?3:3.6,2.4,nm[k],{hot:k===at})),
      M('cpu','cpu',0,.45,-2.9,{s:.7}),
      B('p1',S[at][0]-(at==='run'?0:.6),at==='run'?.9:.45,S[at][1]-(at==='run'?.4:.2),1.1,.6,.9,'P1',{c:'p1',hot:1,in:1,flat:1}),
      B('p2',at==='run'?-3.9:o.p2run?0:-3.9,o.p2run?.9:.45,at==='run'?1.6:o.p2run?-2.9:1.6,1.1,.6,.9,'P2',{c:'p2',in:1,flat:1,hot:o.p2run}),
      Object.keys(path).map(k=>L('a'+k,path[k],{c:String(hi)===k?'accent':'line',flow:String(hi)===k,th:String(hi)===k?.09:.045})),
      hi&&hi!=='d'&&T('num',{1:3.5,2:-3.8,3:0,4:2.6}[hi],1,{1:-.6,2:-1.3,3:1.8,4:-3}[hi],_('karar ','decision ')+hi,{pill:1,c:'accent'})];
  };

  /* sahne 3: dağıtıcı */
  const D=1,BL=4,NJ=4;
  const dsegs=[];{let t=0;for(let i=0;i<NJ;i++){dsegs.push({p:0,s:t,e:t+D});t+=D;dsegs.push({p:i+1,s:t,e:t+BL});t+=BL}}
  const dEnd=dsegs[dsegs.length-1].e,dUse=100*NJ*BL/dEnd;
  const disp=(k,phase)=>{
    const u=14/dEnd,X=v=>-7+v*u,n=[B('rail',0,0,3,14.4,.2,1.7,'',{c:'dark'}),
      P('pc',0,-1.6,3.4,3,_('İşlemci','Processor')),M('cpu','cpu',0,.45,-1.6,{label:'CPU',hot:!phase}),
      P('a',-5,-1.6,3.2,3,'PCB P1'),P('b',5,-1.6,3.2,3,'PCB P2'),
      B('s1',phase==='save'?-5:phase?-5:0,phase?.45:1.07,-1.6,1.7,.5,1.3,_('P1 durumu','P1 state'),{c:'p1',in:1,flat:1,hot:phase==='save'}),
      B('s2',phase==='load'||phase==='mode'||phase==='jump'?0:5,phase==='load'||phase==='mode'||phase==='jump'?1.07:.45,-1.6,1.7,.5,1.3,_('P2 durumu','P2 state'),{c:'p2',in:1,flat:1,hot:phase==='load'}),
      phase==='save'&&L('mv',[[-1.8,.3,-1.6],[-3.3,.3,-1.6]],{c:'accent',flow:1,th:.09}),
      phase==='load'&&L('mv',[[3.3,.3,-1.6],[1.8,.3,-1.6]],{c:'accent',flow:1,th:.09}),
      T('md',0,2.6,-1.6,phase==='save'||phase==='load'?_('çekirdek modu','kernel mode'):_('kullanıcı modu','user mode'),{pill:1,c:phase==='save'||phase==='load'?'kern':'usr'})];
    dsegs.slice(0,k).forEach((g,i)=>n.push(B('g'+i,X((g.s+g.e)/2),.2,3,(g.e-g.s)*u-.06,g.p?.75:.5,1.4,g.p?'P'+g.p:'D',{c:g.p?'p'+g.p:'hw',hot:i===k-1,flat:1})));
    n.push(T('te',X(dsegs[k-1].e),.3,4.3,String(dsegs[k-1].e),{mono:1,c:'muted'}),T('t0',-7,.3,4.3,'0',{mono:1,c:'muted'}));
    return n;
  };

  /* FCFS örneği */
  const J=[{id:1,a:0,b:6},{id:2,a:2,b:3},{id:3,a:4,b:5},{id:4,a:5,b:2}];
  const R=[];{let t=0;J.forEach(j=>{const s=Math.max(t,j.a),f=s+j.b;R.push({...j,s,f,tat:f-j.a,w:f-j.a-j.b,r:s-j.a});t=f})}
  const end=R[R.length-1].f,avg=k=>R.reduce((a,x)=>a+x[k],0)/R.length;
  const gantt=t=>{
    const u=14/end,X=v=>-7+v*u,n=[B('rail',0,0,3,14.4,.2,1.7,'',{c:'dark'}),
      P('q',-3.5,-1.4,7,2.6,_('Hazır kuyruğu','Ready queue')),P('pc',2.8,-1.4,3.2,2.8,_('İşlemci','Processor')),P('dn',6.3,-1.4,2.6,2.8,_('Biten','Done')),
      M('cpu','cpu',2.8,.45,-1.6,{s:.95})];
    let qi=0,di=0;
    R.forEach(x=>{const lab='P'+x.id,o={c:'p'+x.id,in:1,flat:1};
      if(x.a>t)return;
      if(x.f<=t){n.push(B('j'+x.id,6.3,.45+di*.5,-1.6,1.5,.45,1.2,lab,o));di++}
      else if(x.s<=t)n.push(B('j'+x.id,2.8,1.04,-1.6,1.4,.6,1.2,lab+'\n'+(x.f-t),{...o,hot:1}));
      else{n.push(B('j'+x.id,-1.1-qi*1.7,.45,-1.6,1.5,.7,1.3,lab+'\n'+x.b,o));qi++}
      if(x.s<t){const e=Math.min(x.f,t);n.push(B('g'+x.id,X((x.s+e)/2),.2,3,(e-x.s)*u-.06,.75,1.4,lab,{c:'p'+x.id,flat:1,hot:x.f===t}),T('t'+x.id,X(x.s),.3,4.3,String(x.s),{mono:1,c:'muted'}))}
    });
    n.push(T('now',X(t),1.9,3,'t='+t,{pill:1,c:'accent',mono:1}));
    return n;
  };

  const head=[_('Süreç','Process'),_('Geliş','Arrival'),_('Patlama','Burst'),_('Bitiş','Finish'),_('Dönüş','Turnaround'),_('Bekleme','Waiting')];
  const table=(rows,cols,sum)=>{
    const n=[];const X=c=>-5.75+c*2.3,Z=r=>-3+r*1.2;
    head.forEach((h,c)=>n.push(B('h'+c,X(c),0,Z(0),2.15,.25,1,h,{c:'kern',fs:.36,hot:c===cols-1&&rows===4&&!sum})));
    R.forEach((x,r)=>['P'+x.id,x.a,x.b,x.f,x.tat,x.w].forEach((v,c)=>{
      const known=c<3||c<cols-1||(c===cols-1&&r<rows);
      n.push(B(`c${r}_${c}`,X(c),0,Z(r+1),2.15,known?.4:.2,1,known?String(v):'?',{c:c===0?'p'+x.id:c<3?'idle':c===3?'p5':c===4?'p3':'p4',hot:known&&c===cols-1&&r===rows-1&&!sum,mono:1,flat:1}))}));
    if(sum){n.push(B('avl',X(2.5),0,3.1,4.4,.3,1,_('Ortalama','Average'),{c:'kern'}),B('av4',X(4),0,3.1,2.15,.6,1,fmt(avg('tat')),{c:'p3',hot:1,mono:1,flat:1}),B('av5',X(5),0,3.1,2.15,.6,1,fmt(avg('w')),{c:'p4',hot:1,mono:1,flat:1}))}
    return n;
  };

  return{id:'zamanlama-temelleri',goal:_('İşlemci sırayı kime verir, iyi bir seçim nasıl ölçülür?','Who gets the CPU next, and how do we measure a good choice?'),
  steps:[
   {t:_('CPU ve G/Ç patlamaları','CPU and I/O bursts'),cam:[20,42],body:[
     _('Bir süreç hesap yapar, sonra G/Ç bekler ve bu döngü sürer. Kesintisiz hesap dilimine **CPU patlaması**, bekleme dilimine **G/Ç patlaması** denir.','A process computes, then waits for I/O, and repeats. An uninterrupted stretch of computing is a **CPU burst**; the wait is an **I/O burst**.'),
     _('CPU ağırlıklı süreçlerin patlamaları uzundur, G/Ç ağırlıklı süreçlerinki kısa ve sıktır. Çoklu programlama, biri beklerken ötekini çalıştırarak işlemciyi dolu tutar.','CPU-bound processes have long bursts; I/O-bound ones have short, frequent bursts. Multiprogramming keeps the CPU busy by running one while another waits.')],
    frames:[F(_('P1 tek başına: 3 birim hesap yapıyor.','P1 alone: it computes for 3 units.'),lanes(alone,3,0)),
     F(_('P1 diski beklerken işlemci boş duruyor.','While P1 waits for the disk, the CPU sits idle.'),lanes(alone,8,0)),
     F(_(`Tek süreçle CPU ${alone.end} birimin ${alone.busy} biriminde çalışır: kullanım ${pct(ua)}.`,`With one process the CPU works ${alone.busy} of ${alone.end} units: ${pct(ua)} utilisation.`),lanes(alone,alone.end,0)),
     F(_('Şimdi P2 de var: P1 diske gidince CPU P2’ye geçiyor.','Now P2 is here too: when P1 goes to disk, the CPU switches to P2.'),lanes(both,7,1)),
     F(_('P1 diskte, P2 ağda bekliyor. Aygıtlar aynı anda çalışabilir.','P1 waits on disk, P2 on the network. The devices work in parallel.'),lanes(both,11,1)),
     F(_(`İki süreçle kullanım ${both.busy}/${both.end}, yani ${pct(ub)}.`,`With two processes utilisation is ${both.busy}/${both.end}, that is ${pct(ub)}.`),lanes(both,both.end,1))]},
   {t:_('Kesintili mi, kesintisiz mi?','Preemptive or not?'),body:[
     _('Zamanlayıcı dört anda karar verebilir: çalışan süreç beklemeye geçer (1), hazıra alınır (2), bekleyen bir süreç hazır olur (3) ya da çalışan biter (4).','The scheduler may decide at four moments: the running process blocks (1), is moved back to ready (2), a waiting one becomes ready (3), or the running one exits (4).'),
     _('Yalnız 1 ve 4’te karar veriliyorsa zamanlama **kesintisizdir**. 2 ve 3’te de işlemci geri alınabiliyorsa **kesintilidir**; paylaşılan veri o zaman korunmalıdır.','If it decides only at 1 and 4, scheduling is **nonpreemptive**. If it can also take the CPU away at 2 and 3, it is **preemptive**, and shared data then needs protection.')],
    frames:[F(_('P1 çalışıyor, P2 hazır bekliyor.','P1 is running and P2 is ready.'),states('run')),
     F(_('1: P1 G/Ç ister ve bekler. Başka süreç seçmek zorunlu.','1: P1 requests I/O and blocks. Another process has to be picked.'),states('wt',1,{p2run:1})),
     F(_('3: P1’in G/Ç’si biter. Kesintili sistem işlemciyi ona verebilir.','3: P1’s I/O completes. A preemptive system may hand it the CPU.'),states('rdy',3,{p2run:1})),
     F(_('Zamanlayıcı P1’i seçer ve yeniden çalıştırır.','The scheduler picks P1 and it runs again.'),states('run','d')),
     F(_('2: Zaman kesmesi P1’i çalışırken hazıra indirir. Bu yalnız kesintilide olur.','2: A timer interrupt moves running P1 to ready. Only preemption does this.'),states('rdy',2,{p2run:1})),
     F(_('4: Süreç biterse her iki türde de yeni bir seçim yapılır.','4: When a process exits, both kinds must choose again.'),states('end',4,{p2run:1}))],key:4},
   {t:_('Dağıtıcı ve gecikmesi','The dispatcher and its latency'),body:[
     _('Zamanlayıcı seçer, **dağıtıcı** uygular: bağlamı değiştirir, kullanıcı moduna geçer ve sürecin kaldığı komuta atlar.','The scheduler chooses and the **dispatcher** carries it out: it switches context, changes to user mode and jumps to where the process left off.'),
     _('Bir süreci durdurup ötekini başlatana kadar geçen süre **dağıtım gecikmesidir**. Bu sürede yararlı iş yapılmaz; gerçekte mikrosaniyeler düzeyindedir, burada görünsün diye büyütüldü.','The time taken to stop one process and start another is the **dispatch latency**. No useful work happens then. Real values are in microseconds; here it is enlarged so you can see it.')],
    frames:[F(_('Dağıtım (D) bitti, P1 çalıştı. Durumu işlemcide.','Dispatch (D) is done and P1 has run. Its state is in the CPU.'),disp(2)),
     F(_('Sıra P2’de: önce P1’in yazmaçları PCB’sine kaydedilir.','P2 is next: first P1’s registers are saved into its PCB.'),disp(3,'save')),
     F(_('P2’nin durumu PCB’sinden işlemciye yüklenir.','P2’s state is loaded from its PCB into the CPU.'),disp(3,'load')),
     F(_('Kullanıcı moduna geçilir, P2 kaldığı yerden sürer.','The CPU drops to user mode and P2 resumes.'),disp(4,'jump')),
     F(_(`${NJ} iş × ${BL} birim, her birinden önce ${D} birim D: kullanım ${NJ*BL}/${dEnd} = ${pct(dUse)}.`,`${NJ} jobs × ${BL} units, ${D} unit of D before each: utilisation ${NJ*BL}/${dEnd} = ${pct(dUse)}.`),disp(dsegs.length,'jump'))]},
   {t:_('Neyi ölçeriz?','What do we measure?'),body:[
     _('**CPU kullanımı** ve **iş çıkarma oranı** (birim zamanda biten iş) büyük olsun isteriz. **Dönüş**, **bekleme** ve **yanıt** süreleri küçük olsun isteriz.','We want high **CPU utilisation** and **throughput** (jobs finished per unit of time). We want low **turnaround**, **waiting** and **response** times.'),
     _('Dönüş süresi gelişten bitişe kadardır, bekleme hazır kuyruğunda geçen toplam süredir. Yanıt süresi gelişten ilk kez CPU alınana kadardır.','Turnaround runs from arrival to completion; waiting is the total time spent in the ready queue. Response time runs from arrival to the first time on the CPU.')],
    frames:[F(_('P1 t=0’da geldi ve hemen CPU’ya girdi.','P1 arrived at t=0 and went straight to the CPU.'),gantt(0)),
     F(_('P2 ve P3 geldi, kuyrukta bekliyorlar. Sıra geliş sırası (FCFS).','P2 and P3 have arrived and queue up, in arrival order (FCFS).'),gantt(4)),
     F(_(`P1 bitti. P2 CPU’da: yanıt süresi ${R[1].s} − ${R[1].a} = ${R[1].r}.`,`P1 is done. P2 is on the CPU: response time ${R[1].s} − ${R[1].a} = ${R[1].r}.`),gantt(R[1].s)),
     F(_(`P3 başladı; P4 ${R[3].a}. anda gelmişti, hâlâ bekliyor.`,`P3 starts; P4 arrived at time ${R[3].a} and is still waiting.`),gantt(R[2].s)),
     F(_('Son iş, P4, CPU’ya giriyor.','The last job, P4, takes the CPU.'),gantt(R[3].s)),
     F(_(`${R.length} iş ${end} birimde bitti: iş çıkarma ${R.length}/${end} = ${fmt(R.length/end)} iş/birim.`,`${R.length} jobs finished in ${end} units: throughput ${R.length}/${end} = ${fmt(R.length/end)} jobs/unit.`),gantt(end))]},
   {t:_('Sayısal örnek','Worked example'),cam:[8,52],body:[
     _('İki formül yeter: **dönüş = bitiş − geliş**, **bekleme = dönüş − patlama**. G/Ç beklemesi olsaydı onu da ayrıca düşmek gerekirdi.','Two formulas do it: **turnaround = finish − arrival** and **waiting = turnaround − burst**. If there were I/O time, it would be subtracted too.'),
     _('Sık yapılan hata, geliş zamanını unutup bitiş süresini dönüş sanmaktır. G/Ç yapmayan, tek CPU patlamalı süreçlerde FCFS’te yanıt süresi beklemeye eşittir; kesintili algoritmalarda ayrılabilir.','A common mistake is forgetting the arrival time and reporting the finish time as turnaround. Under FCFS, for processes with one CPU burst and no I/O, response equals waiting; with preemption they can differ.')],
    frames:[F(_('Geliş ve patlama verilir; bitiş Gantt çizelgesinden okunur.','Arrival and burst are given; finish times are read off the Gantt chart.'),table(4,4)),
     F(_(`P1 ve P2 dönüş: ${R[0].f}−${R[0].a} = ${R[0].tat}, ${R[1].f}−${R[1].a} = ${R[1].tat}.`,`Turnaround of P1 and P2: ${R[0].f}−${R[0].a} = ${R[0].tat}, ${R[1].f}−${R[1].a} = ${R[1].tat}.`),table(2,5)),
     F(_(`P3 ve P4 dönüş: ${R[2].f}−${R[2].a} = ${R[2].tat}, ${R[3].f}−${R[3].a} = ${R[3].tat}.`,`Turnaround of P3 and P4: ${R[2].f}−${R[2].a} = ${R[2].tat}, ${R[3].f}−${R[3].a} = ${R[3].tat}.`),table(4,5)),
     F(_(`Bekleme = dönüş − patlama: ${R.map(x=>x.w).join(', ')}.`,`Waiting = turnaround − burst: ${R.map(x=>x.w).join(', ')}.`),table(4,6)),
     F(_(`Ortalama dönüş ${fmt(avg('tat'))}, ortalama bekleme ${fmt(avg('w'))} birim.`,`Average turnaround ${fmt(avg('tat'))}, average waiting ${fmt(avg('w'))} units.`),table(4,6,1))]}],
  quiz:{q:_('Bir süreç t=3’te geliyor, 4 birim CPU istiyor ve t=15’te bitiyor. G/Ç yapmıyor. Bekleme süresi kaçtır?','A process arrives at t=3, needs 4 units of CPU and finishes at t=15, with no I/O. What is its waiting time?'),
   a:['11','8','12'],ok:1,why:_('Dönüş 15 − 3 = 12, bekleme 12 − 4 = 8.','Turnaround is 15 − 3 = 12, so waiting is 12 − 4 = 8.')}};
});
