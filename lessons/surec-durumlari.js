lesson(()=>{
  /* 1-2: beş durumlu makine. Jeton durumdan duruma kayar */
  const ST={new:[-8,0],ready:[-3.4,0],run:[2.2,0],end:[7,0],wait:[-.6,4.6]};
  const names=()=>({new:_('yeni','new'),ready:_('hazır','ready'),run:_('çalışıyor','running'),end:_('sonlandı','terminated'),wait:_('bekliyor','waiting')});
  const machine=(at,arc,o={})=>{
    const n=names();
    const A={adm:[[[-6.5,.3,0],[-5,.3,0]],_('kabul','admit'),-5.8,-1.3],
      dis:[[[-1.9,.3,-.6],[.7,.3,-.6]],_('dağıtım','dispatch'),-.6,-1.7],
      int:[[[.7,.3,.6],[-1.9,.3,.6]],_('kesme','interrupt'),-.6,1.5],
      ext:[[[3.8,.3,0],[5.5,.3,0]],_('çıkış','exit'),4.7,-1.3],
      io:[[[2.2,.3,1.4],[2.2,.3,4.6],[1,.3,4.6]],_('G/Ç ya da olay bekle','wait for I/O or event'),4.6,4.2],
      done:[[[-2.2,.3,4.6],[-3.4,.3,4.6],[-3.4,.3,1.4]],_('G/Ç bitti','I/O done'),-5.3,4.2]};
    return[Object.keys(ST).map(k=>[P('s'+k,ST[k][0],ST[k][1],3,2.6,'',{hot:at===k}),T('n'+k,ST[k][0]+.5,1.9,ST[k][1]-.9,n[k],{fs:.56,pill:1,c:at===k?'accent':'ink'})]),
      Object.entries(A).map(([k,[pts,l,tx,tz]])=>[L('a'+k,pts,{c:arc===k?'accent':'muted',flow:arc===k,th:arc===k?.1:.06}),T('t'+k,tx,.5,tz,l,{fs:.4,c:arc===k?'accent':'muted'})]),
      K('tok',ST[at][0],.45,ST[at][1],o.tok||'P1',{rad:.5})]};

  /* 3: PCB kulesi ve işlemci */
  const pcb=(o)=>{
    const rows=[['pid','PID: 7'],['st',_('durum: ','state: ')+o.state],['pc',_('program sayacı: ','program counter: ')+o.pc],['reg',_('yazmaçlar: ','registers: ')+o.reg],
      ['sch',_('öncelik ve kuyruk bilgisi','priority and queue links')],['mem',_('bellek sınırları / sayfa tablosu','memory limits / page table')],['io',_('açık dosyalar, aygıtlar','open files, devices')]];
    return[P('pp',-2.5,0,7,3,_('PCB (çekirdek belleğinde)','PCB (in kernel memory)')),
      rows.map(([k,s],i)=>B('f'+k,-2.5,.45+(6-i)*.72,0,6.2,.66,1.6,s,{c:['p1','p4','p5','p2','p3','p6','idle'][i],face:'front',flat:1,hot:o.hot===k,mono:i<4,fs:.36})),
      P('pc',5.6,0,3.4,3.4,_('İşlemci','Processor')),M('cpu','cpu',5.6,.45,0,{label:'CPU',hot:o.cpu}),
      T('cr',5.6,2.2,0,'PC='+o.cpc+'  R1='+o.cr,{mono:1,pill:1,c:o.cpu?'accent':'muted'}),
      o.dir&&L('mv',o.dir>0?[[4.4,.75,0],[3.3,.75,0],[3.3,2.7,0],[.9,2.7,0]]:[[.9,2.7,0],[3.3,2.7,0],[3.3,.75,0],[4.4,.75,0]],{c:'accent',flow:1,th:.09})]};

  /* 4: hazır kuyruğu, işlemci ve disk kuyruğu */
  const slot={cpu:[5,.45,-3],r0:[1.2,.45,-3],r1:[-.9,.45,-3],r2:[-3,.45,-3],d0:[1.2,.45,3],d1:[-.9,.45,3],dsk:[5,.45,3]};
  const queues=(pos,o={})=>[P('rq',-.9,-3,6.6,2.4,_('Hazır kuyruğu','Ready queue')),P('cp',5.2,-3,3,2.8,_('İşlemci','CPU'),{hot:o.hot==='cpu'}),
    P('dq',.15,3,4.5,2.4,_('Disk bekleme kuyruğu','Disk wait queue')),P('dk',5.2,3,3,2.8,_('Disk aygıtı','Disk device'),{hot:o.hot==='dsk'}),
    M('disk','disk',6.2,.45,2.4,{s:.8}),
    pos.map((p,i)=>{const[x,y,z]=slot[p];return B('p'+(i+1),p==='dsk'?4.6:x,y,p==='dsk'?3.4:z,1.6,1.1,1.4,'P'+(i+1),{c:'p'+(i+1),hot:p==='cpu'||p==='dsk',flat:1,fs:.6,in:1})}),
    o.path&&L('mv',o.path,{c:'accent',flow:1,th:.08})];

  /* 5: tek işlemcide üç sürecin zaman çizelgesi (FCFS ile hesaplanır). burst: CPU, G/Ç, CPU */
  const jobs=[[2,4,2],[3,2,1],[2,3,1]];
  const sim=()=>{
    const p=jobs.map(b=>({b:[...b],i:0,left:b[0],st:'R',row:[]}));let q=[0,1,2],run=null;
    for(let t=0;t<30&&p.some(x=>x.st!=='X');t++){
      if(run===null&&q.length){run=q.shift();p[run].st='C'}
      p.forEach(x=>x.row.push(x.st));
      const woke=[];
      p.forEach((x,j)=>{if(x.st!=='C'&&x.st!=='W')return;if(--x.left>0)return;
        if(x.st==='C'){run=null;x.i++;if(x.i<x.b.length){x.st='W';x.left=x.b[x.i]}else x.st='X'}else{x.i++;x.st='R';x.left=x.b[x.i];woke.push(j)}});
      q.push(...woke);
    }
    return p.map(x=>x.row);
  };
  const rows=sim(),len=rows[0].length;
  const count=(t,s)=>rows.filter(r=>r[t]===s).length;
  const table=(upto)=>{
    const col={C:'ok',R:'gold',W:'p4',X:'idle'},lt={C:_('Ç','Ru'),R:_('H','Re'),W:_('B','W'),X:''},w=Math.min(1,12/len),x=t=>-5.2+t*w;
    return[B('base',-5.7+len*w/2,0,0,len*w+4,.2,5.6,'',{c:'idle'}),
      rows.map((r,i)=>[T('l'+i,x(0)-1.3,.7,(i-1)*1.5,'P'+(i+1),{c:'p'+(i+1),fs:.55}),r.map((s,t)=>t<=upto&&s!=='X'&&B(`c${i}_${t}`,x(t),.2,(i-1)*1.5,w*.9,s==='C'?.7:.3,1.2,lt[s],{c:col[s],flat:1,hot:s==='C',fs:.42,in:1}))]),
      Array.from({length:len},(_u,t)=>T('n'+t,x(t),.4,2.45,String(t),{fs:.36,c:t===upto?'accent':'muted',mono:1}))]};
  const cap=t=>_(`t=${t}: ${count(t,'C')} süreç çalışıyor, ${count(t,'R')} hazır, ${count(t,'W')} G/Ç bekliyor.`,`t=${t}: ${count(t,'C')} running, ${count(t,'R')} ready, ${count(t,'W')} waiting for I/O.`);
  const firstIdle=[...Array(len).keys()].find(t=>count(t,'C')===0);
  const busy=[...Array(len).keys()].filter(t=>count(t,'C')>0).length;

  return{id:'surec-durumlari',goal:_('Bir süreç hangi durumlardan geçer ve çekirdek onu nasıl takip eder?','Which states does a process go through, and how does the kernel keep track of it?'),
  steps:[
   {t:_('Beş durum','Five states'),cam:[14,48],key:2,body:[
     _('Bir süreç her an tek bir **durumdadır**: yeni (oluşturuluyor), hazır (işlemci bekliyor), çalışıyor, bekliyor (bir olay bekliyor) ya da sonlandı.','At any moment a process is in exactly one **state**: new (being created), ready (waiting for a CPU), running, waiting (for an event) or terminated.'),
     _('Bir işlemci çekirdeğinde aynı anda yalnız bir süreç çalışır. Hazır ve bekleyen süreç sayısı ise çok olabilir.','Only one process runs on a CPU core at a time. Many can be ready or waiting.')],
    frames:[F(_('P1 oluşturuluyor: durumu yeni.','P1 is being created: its state is new.'),machine('new')),
     F(_('Çekirdek onu kabul eder ve hazır durumuna alır.','The kernel admits it and it becomes ready.'),machine('ready','adm')),
     F(_('Zamanlayıcı P1\'i seçer: işlemci artık onun.','The scheduler picks P1, so the CPU is now its own.'),machine('run','dis')),
     F(_('İşi biten süreç exit ile sonlanır.','When its work is done the process ends with exit.'),machine('end','ext'))]},
   {t:_('Geçişleri ne tetikler?','What triggers a transition?'),cam:[14,48],key:3,body:[
     _('Çalışan süreç işlemciyi iki yoldan bırakır: zaman dilimi dolar (hazıra döner) ya da G/Ç ister (bekliyora geçer).','A running process leaves the CPU in two ways: its time slice expires (back to ready) or it asks for I/O (it starts waiting).'),
     _('Sık hata: G/Ç bitince süreç doğrudan çalışmaya geçmez. Önce **hazır** olur ve yeniden seçilmeyi bekler.','A common mistake: when I/O completes the process does not go straight to running. It becomes **ready** first and waits to be picked again.')],
    frames:[F(_('P1 çalışırken zamanlayıcı kesmesi gelir.','A timer interrupt arrives while P1 is running.'),machine('run')),
     F(_('Süresi dolan P1 hazıra döner. Hiçbir şey beklemiyor, sırasını bekliyor.','Its slice used up, P1 returns to ready. It awaits only its turn.'),machine('ready','int')),
     F(_('Yeniden seçilir.','It is dispatched again.'),machine('run','dis')),
     F(_('Diskten okuma ister: veri gelene kadar bekliyor durumunda.','It asks for a disk read, so it waits until the data arrives.'),machine('wait','io')),
     F(_('Okuma bitti: P1 çalışmaya değil, hazıra geçer.','The read is done: P1 goes to ready, not to running.'),machine('ready','done'))]},
   {t:_('Süreç denetim bloğu','Process control block'),cam:[14,20],key:2,body:[
     _('Çekirdek her süreç için bir **süreç denetim bloğu** (PCB) tutar: kimlik, durum, program sayacı, yazmaçlar, zamanlama, bellek ve dosya bilgisi.','The kernel keeps a **process control block** (PCB) for each process: ID, state, program counter, registers, scheduling, memory and file information.'),
     _('Süreç işlemciden alınırken yazmaç değerleri PCB\'ye yazılır, geri döndüğünde oradan yüklenir. Linux\'ta bu yapının adı task_struct\'tır.','When a process is taken off the CPU its register values are written into the PCB, and loaded back later. In Linux this structure is called task_struct.')],
    frames:[F(_('P7 çalışıyor. Güncel değerler işlemcinin yazmaçlarında.','P7 is running. The current values are in the CPU registers.'),pcb({state:_('çalışıyor','running'),pc:'100',reg:'R1=0',cpc:120,cr:5,cpu:1,hot:'st'})),
     F(_('Kesme gelir: program sayacı PCB\'ye kaydedilir.','An interrupt arrives: the program counter is saved into the PCB.'),pcb({state:_('çalışıyor','running'),pc:'120',reg:'R1=0',cpc:120,cr:5,cpu:1,hot:'pc',dir:1})),
     F(_('Yazmaçlar da kaydedilir.','The registers are saved too.'),pcb({state:_('çalışıyor','running'),pc:'120',reg:'R1=5',cpc:120,cr:5,cpu:1,hot:'reg',dir:1})),
     F(_('Durum alanı hazır olur. İşlemci başka sürece verilebilir.','The state field becomes ready. The CPU can go to another process.'),pcb({state:_('hazır','ready'),pc:'120',reg:'R1=5',cpc:900,cr:77,hot:'st'})),
     F(_('Sırası gelince değerler geri yüklenir ve P7 120. adresten sürer.','On its next turn the values are reloaded and P7 resumes at 120.'),pcb({state:_('çalışıyor','running'),pc:'120',reg:'R1=5',cpc:120,cr:5,cpu:1,hot:'pc',dir:-1}))]},
   {t:_('Kuyruklar','Queues'),cam:[14,44],key:2,body:[
     _('Hazır süreçlerin PCB\'leri **hazır kuyruğunda** birbirine bağlanır. Her aygıt ya da olay için ayrı bir **bekleme kuyruğu** vardır.','PCBs of ready processes are linked in the **ready queue**. Each device or event has its own **wait queue**.'),
     _('Zamanlayıcı yalnız hazır kuyruğundan seçer. Bekleyen süreç, olayı gerçekleşmeden işlemci alamaz.','The scheduler picks only from the ready queue. A waiting process gets no CPU until its event happens.')],
    frames:[F(_('P1 işlemcide, P2 ve P3 hazır kuyruğunda.','P1 is on the CPU, P2 and P3 are in the ready queue.'),queues(['cpu','r0','r1'],{hot:'cpu'})),
     F(_('P1 diskten okuma ister: disk onunla uğraşmaya başlar.','P1 requests a disk read and the disk starts serving it.'),queues(['dsk','r0','r1'],{hot:'dsk',path:[[5,.7,-1.4],[5,.7,1.4]]})),
     F(_('Boşalan işlemciye kuyruğun başındaki P2 geçer.','P2, at the head of the queue, takes the free CPU.'),queues(['dsk','cpu','r0'],{hot:'cpu'})),
     F(_('P2 de disk ister. Disk meşgul, P2 bekleme kuyruğuna girer.','P2 also wants the disk. It is busy, so P2 joins the wait queue.'),queues(['dsk','d0','cpu'],{hot:'cpu'})),
     F(_('P1\'in okuması biter: hazır kuyruğuna döner, disk P2\'ye geçer.','P1\'s read completes: it returns to the ready queue and the disk serves P2.'),queues(['r0','dsk','cpu'],{hot:'dsk',path:[[3.6,.7,2],[1.4,.7,-1.6]]}))]},
   {t:_('Sayarak izleyelim','Count it through'),cam:[8,46],body:[
     _(`Üç süreç tek işlemcide çalışıyor, her biri işlemci, G/Ç, işlemci sırasıyla. Süreler: ${jobs.map((j,i)=>'P'+(i+1)+' '+j.join('-')).join(', ')}. Sıra ilk gelene göre.`,`Three processes share one CPU, each doing CPU, I/O, then CPU. Durations: ${jobs.map((j,i)=>'P'+(i+1)+' '+j.join('-')).join(', ')}. First come, first served.`),
     _(`Ç çalışıyor, H hazır, B bekliyor. ${busy===len?`İşlemci ${len} birim boyunca hiç boş kalmıyor.`:`İşlemci ${len} birimin ${busy} tanesinde dolu.`} G/Ç'ler ayrı aygıtlarda sayıldı, birbirini bekletmiyor.`,`Ru running, Re ready, W waiting. ${busy===len?`The CPU is never idle during the ${len} time units.`:`The CPU is busy for ${busy} of ${len} time units.`} Each I/O uses its own device, so none queues.`)],
    frames:[...new Set([0,2,5,firstIdle??8,len-1])].map(t=>F(cap(t),table(t)))}],
  quiz:{q:_('G/Ç işlemi tamamlanan bir süreç hangi duruma geçer?','Which state does a process enter when its I/O completes?'),
   a:[_('Çalışıyor','Running'),_('Hazır','Ready'),_('Sonlandı','Terminated')],ok:1,
   why:_('Olay gerçekleşti ama işlemci o anda başkasında olabilir. Süreç hazır kuyruğuna girer ve zamanlayıcının seçmesini bekler.','The event has happened, but the CPU may be in use. The process enters the ready queue and waits for the scheduler.')}};
});
