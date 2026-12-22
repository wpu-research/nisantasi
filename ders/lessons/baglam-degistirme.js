lesson(()=>{
  /* 1: iki PCB arasında işlemci. Yazmaç paketi taşınır */
  const sw=(o)=>{
    const pcb=(i,x)=>[P('pb'+i,x,0,3.6,3,'PCB'+i,{hot:o.pcb===i}),
      B('a'+i,x,.45,0,3,.8,1.6,'PC = '+o['pc'+i],{c:'p'+(i+1),face:'front',flat:1,mono:1,hot:o.pcb===i,fs:.4}),
      B('b'+i,x,1.25,0,3,.8,1.6,'SP = '+o['sp'+i],{c:'p'+(i+1),face:'front',flat:1,mono:1,hot:o.pcb===i,fs:.4}),
      T('st'+i,x,2.8,0,'P'+i+': '+o['s'+i],{pill:1,c:o['run']===i?'accent':'muted',fs:.4})];
    return[pcb(0,-5.6),pcb(1,5.6),P('pc',0,0,3.6,3.6,_('İşlemci','CPU'),{hot:o.kern}),M('cpu','cpu',0,.45,0,{label:o.run===0?'P0':o.run===1?'P1':_('çekirdek','kernel'),c:o.run===0?'p1':o.run===1?'p2':'kern',hot:o.run!==undefined,fs:.4}),
      T('cr',0,2.5,0,'PC='+o.cpc+'  SP='+o.csp,{mono:1,pill:1,c:'ink'}),
      o.save&&L('mv',[[-1.9,.9,.3],[-3.9,.9,.3]],{c:'accent',flow:1,th:.1}),
      o.load&&L('mv2',[[3.9,.9,.3],[1.9,.9,.3]],{c:'accent',flow:1,th:.1}),
      o.irq&&T('irq',0,3.7,0,o.irq,{pill:1,c:'bad',mono:1})]};

  /* 2: zaman çizelgesi */
  const seg=[['P0',3,'p1'],[_('kaydet\n0','save\n0'),2,'p4'],[_('yükle\n1','load\n1'),2,'p4'],['P1',3,'p2'],[_('kaydet\n1','save\n1'),2,'p4'],[_('yükle\n0','load\n0'),2,'p4'],['P0',2.4,'p1']];
  const line=(k)=>{
    let x=-8.2;const out=[B('base',0,0,0,17,.2,3,'',{c:'idle'})];
    seg.forEach(([s,w,c],i)=>{if(i<=k)out.push(B('g'+i,x+w/2,.2,0,w-.08,c==='p4'?.55:1,2,s,{c,hot:i===k,flat:1,fs:c==='p4'?.5:.6,in:1}));x+=w});
    let nx=-8.2;for(let i=0;i<k;i++)nx+=seg[i][1];
    out.push(K('now',nx+seg[k][1]/2,1.7,0,'',{rad:.3}),T('tl',-6.5,.3,2.4,_('zaman →','time →'),{fs:.46,c:'muted'}));
    if(k>=2)out.push(T('o1',-3.2,2.6,0,_('geçiş: ek yük','switch: overhead'),{pill:1,c:'bad',fs:.46}));
    if(k>=5)out.push(T('o2',3.8,2.6,0,_('geçiş: ek yük','switch: overhead'),{pill:1,c:'bad',fs:.46}));
    return out};

  /* 3: ek yük oranı hesaplanır */
  const C=10, Q=[10000,1000,100], ov=q=>C/(q+C)*100, fmt=q=>q>=1000?(q/1000)+' ms':q+' µs', pct=v=>{const s=v.toFixed(1);return LANG==='tr'?'%'+s.replace('.',','):s+'%'};
  const bars=(n,h)=>[B('base',0,0,0,13,.2,3.6,'',{c:'idle'}),
    Q.slice(0,n).map((q,i)=>{const x=-4+i*4,o=ov(q),ho=Math.max(.12,o/100*4*3),hu=4-ho/3;return[
      B('u'+i,x,.2,0,2.2,hu,2,_('iş','work'),{c:'ok',face:'front',flat:1,hot:i===h,fs:.5,in:1}),
      B('v'+i,x,.2+hu,0,2.2,ho,2,'',{c:'bad',flat:1,hot:1,in:1}),
      T('p'+i,x,.2+hu+ho+.6,0,pct(o),{pill:1,c:'bad',mono:1,fs:.5}),
      T('q'+i,x,.45,2.4,'q = '+fmt(q),{mono:1,fs:.46,c:i===h?'accent':'ink'})]}),
    T('cl',0,6.2,0,_(`geçiş süresi c = ${C} µs`,`switch time c = ${C} µs`),{pill:1,fs:.46})];

  /* 4: önbellek. 8 göz; renk hangi sürecin verisi */
  const cache=(cells,o={})=>[P('pc',-6,0,3.4,3.4,_('İşlemci','CPU')),M('cpu','cpu',-6,.45,0,{label:'P'+o.run,c:'p'+o.run,hot:1,fs:.5}),
    P('pk',0,0,6,4.4,_('Önbellek','Cache')),[...cells].map((c,i)=>B('s'+i,-1.95+(i%4)*1.3,.45,i<4?-.9:.9,1.15,c==='0'?.15:.7,1.3,c==='0'?'':'P'+c,{c:c==='0'?'idle':'p'+c,flat:1,hot:+c===o.run,fs:.42,in:1})),
    P('pm',6.4,0,3.4,3.4,_('Ana bellek','Main memory')),M('ram','r1',6.4,.45,-.5,{c:'p1'}),M('ram','r2',6.4,.45,.6,{c:'p2'}),
    o.miss&&[L('mv',[[4.6,.8,0],[3.1,.8,0]],{c:'bad',flow:1,th:.1}),T('ms',3.9,2,0,_('ıskalama','miss'),{pill:1,c:'bad'})],
    o.hit&&[L('mv',[[-2.9,.8,0],[-4.6,.8,0]],{c:'ok',flow:1,th:.1}),T('ms',-3.6,2,0,_('isabet','hit'),{pill:1,c:'ok'})]];

  /* 5: iş parçacığı geçişi ve süreç geçişi */
  const cmp=(k)=>{
    const side=(p,x,title,items)=>[P('p'+p,x,0,6,5.4,title,{hot:(p==='a'&&k===1)||(p==='b'&&k===2)}),
      items.map(([s,chg],i)=>B(p+i,x,.45+(items.length-1-i)*.85,0,5.2,.75,1.6,s,{c:chg?'bad':'idle',face:'front',flat:1,hot:chg&&k>0,fs:.4,in:1}))];
    return[side('a',-4,_('İş parçacığı geçişi','Thread switch'),[[_('yazmaçlar, PC','registers, PC'),1],[_('yığın işaretçisi','stack pointer'),1],[_('adres uzayı: aynı','address space: same'),0],[_('TLB: korunur','TLB: kept'),0]]),
      side('b',4,_('Süreç geçişi','Process switch'),[[_('yazmaçlar, PC','registers, PC'),1],[_('yığın işaretçisi','stack pointer'),1],[_('adres uzayı değişir','address space changes'),1],[_('TLB boşalabilir','TLB may be flushed'),1]]),
      k===3&&[T('wa',-4,4.6,0,_('daha ucuz','cheaper'),{pill:1,c:'ok',fs:.5}),T('wb',4,4.6,0,_('daha pahalı','dearer'),{pill:1,c:'bad',fs:.5})]]};

  const base={pc0:'...',sp0:'...',pc1:'500',sp1:'900',s0:_('çalışıyor','running'),s1:_('hazır','ready')};
  const after={pc0:'120',sp0:'700',pc1:'500',sp1:'900',s0:_('hazır','ready'),s1:_('hazır','ready')};

  return{id:'baglam-degistirme',goal:_('İşlemci bir süreçten ötekine geçerken ne saklanır ve bu geçiş neye mal olur?','What is saved when the CPU moves from one process to another, and what does that cost?'),
  steps:[
   {t:_('P0 bırakır, P1 devralır','P0 leaves, P1 takes over'),cam:[10,32],key:2,body:[
     _('**Bağlam**, bir sürecin işlemcideki anlık durumudur: program sayacı, yığın işaretçisi ve öteki yazmaçlar. **Bağlam değiştirme** bunu saklayıp başkasınınkini yüklemektir.','The **context** is the live CPU state of a process: program counter, stack pointer and other registers. A **context switch** saves it and loads another one.'),
     _('Sıra önemlidir: önce eski sürecin durumu PCB\'sine yazılır, sonra yeni sürecinki kendi PCB\'sinden okunur. İşi çekirdek yapar.','Order matters: first the old state is written to its PCB, then the new state is read from the other PCB. The kernel does the work.')],
    frames:[F(_('P0 çalışıyor. P1 hazır, durumu PCB1\'de duruyor.','P0 is running. P1 is ready and its state waits in PCB1.'),sw({...base,run:0,cpc:'120',csp:'700'})),
     F(_('Zamanlayıcı kesmesi: denetim çekirdeğe geçer.','A timer interrupt hands control to the kernel.'),sw({...base,cpc:'120',csp:'700',kern:1,irq:_('kesme','interrupt')})),
     F(_('P0\'ın yazmaçları PCB0\'a kaydedilir.','The registers of P0 are saved into PCB0.'),sw({...after,cpc:'120',csp:'700',kern:1,save:1,pcb:0})),
     F(_('P1\'in değerleri PCB1\'den işlemciye yüklenir.','The values of P1 are loaded from PCB1 into the CPU.'),sw({...after,cpc:'500',csp:'900',kern:1,load:1,pcb:1})),
     F(_('P1 500. adresten sürer. P0 hazır kuyruğunda bekler.','P1 resumes at address 500. P0 waits in the ready queue.'),sw({...after,s1:_('çalışıyor','running'),run:1,cpc:'500',csp:'900'}))]},
   {t:_('Geçiş boşa geçen zamandır','Switching is lost time'),cam:[8,36],body:[
     _('Kaydetme ve yükleme sırasında hiçbir kullanıcı işi ilerlemez. Bu süre **ek yük**tür (overhead).','No user work advances while state is saved and loaded. That time is pure **overhead**.'),
     _('Süresi donanıma bağlıdır ve genellikle mikrosaniyeler mertebesindedir. Yazmaç sayısı arttıkça kopyalanacak veri de artar.','It depends on the hardware and is typically on the order of microseconds. More registers mean more to copy.')],
    frames:[F(_('P0 kendi işini yapıyor.','P0 is doing its own work.'),line(0)),
     F(_('Çekirdek P0\'ın durumunu kaydediyor.','The kernel saves the state of P0.'),line(1)),
     F(_('Sonra P1\'inkini yüklüyor. Bu arada kimsenin işi ilerlemiyor.','Then it loads that of P1. Nobody\'s work moves in the meantime.'),line(2)),
     F(_('P1 çalışıyor.','P1 runs.'),line(3)),
     F(_('Dönüş yolunda aynı bedel bir daha ödenir.','Going back costs the same again.'),line(5)),
     F(_('P0 kaldığı yerden sürer.','P0 carries on from where it left off.'),line(6))]},
   {t:_('Sayısal örnek: ek yük oranı','Worked example: overhead ratio'),cam:[14,24],body:[
     _('Her **zaman dilimi** q sonunda süresi c olan bir geçiş yapılırsa, boşa giden oran c / (q + c) olur.','If every **time slice** q ends with a switch lasting c, the wasted fraction is c / (q + c).'),
     _('c burada varsayılan bir değerdir. Dilimi kısaltmak tepki süresini iyileştirir ama ek yükü büyütür. Kırmızı kısım görünsün diye üç kat abartıldı.','The value of c here is assumed. Shorter slices improve response time but raise the overhead. The red part is drawn three times too large to stay visible.')],
    frames:[F(_(`q = ${fmt(Q[0])}: kayıp yalnız ${pct(ov(Q[0]))}.`,`q = ${fmt(Q[0])}: only ${pct(ov(Q[0]))} is lost.`),bars(1,0)),
     F(_(`q = ${fmt(Q[1])}: kayıp ${pct(ov(Q[1]))} olur.`,`q = ${fmt(Q[1])}: the loss becomes ${pct(ov(Q[1]))}.`),bars(2,1)),
     F(_(`q = ${fmt(Q[2])}: kayıp ${pct(ov(Q[2]))}. Geçiş sıklığı pahalı.`,`q = ${fmt(Q[2])}: ${pct(ov(Q[2]))} lost. Frequent switching is costly.`),bars(3,2))]},
   {t:_('Soğuyan önbellek','The cache goes cold'),cam:[14,42],key:3,body:[
     _('Görünen ek yükün ardında gizli bir bedel vardır. Yeni süreç çalışmaya başladığında önbellekte hâlâ eskisinin verisi durur.','Behind the visible overhead lies a hidden cost. When the new process starts, the cache still holds the old one\'s data.'),
     _('Yeni süreç kendi verisini belleğe gide gide toplar. **Önbellek ısınana** kadar yavaş çalışır; eski süreç dönünce aynı şeyi yaşar.','The new process has to fetch its data from memory piece by piece. It runs slowly until the **cache warms up**, and the old one suffers the same on return.')],
    frames:[F(_('P1 uzun süredir çalışıyor: verisi önbellekte, isabet bol.','P1 has run for a while: its data is cached and hits are common.'),cache('11111111',{run:1,hit:1})),
     F(_('P2\'ye geçildi. Aradığı veri önbellekte yok.','Switch to P2. What it needs is not in the cache.'),cache('11111111',{run:2,miss:1})),
     F(_('Her ıskalamada bellekten bir parça gelir.','Each miss brings one more piece from memory.'),cache('22211111',{run:2,miss:1})),
     F(_('Önbellek ısındı: P2 artık hızlı çalışıyor.','The cache is warm and P2 now runs fast.'),cache('22222221',{run:2,hit:1})),
     F(_('P1 geri döner ve verisinin silindiğini görür.','P1 comes back and finds its data gone.'),cache('22222221',{run:1,miss:1}))]},
   {t:_('Süreç geçişi ve iş parçacığı geçişi','Process switch versus thread switch'),cam:[8,26],body:[
     _('Aynı sürecin iş parçacıkları adres uzayını paylaşır. Aralarında geçerken yazmaçlar ve yığın işaretçisi değişir, sayfa tablosu aynı kalır.','Threads of one process share an address space. Switching between them changes registers and the stack pointer, while the page table stays.'),
     _('Süreç geçişinde adres uzayı da değişir ve adres çevirilerini tutan **TLB** boşaltılabilir. Adres uzayı etiketi (ASID) olan işlemcilerde boşaltmak gerekmeyebilir.','A process switch also changes the address space, and the **TLB**, which caches address translations, may be flushed. CPUs with address space IDs (ASIDs) can avoid this.')],
    frames:[F(_('İki geçiş türünü yan yana koyalım.','Put the two kinds of switch side by side.'),cmp(0)),
     F(_('İş parçacığı geçişinde yalnız üstteki ikisi değişir.','A thread switch changes only the top two.'),cmp(1)),
     F(_('Süreç geçişinde dört satırın hepsi etkilenir.','A process switch touches all four rows.'),cmp(2)),
     F(_('Bu yüzden iş parçacığı geçişi genellikle daha ucuzdur.','That is why a thread switch is usually cheaper.'),cmp(3))]}],
  quiz:{q:_('Zaman dilimi 4 ms, bağlam değiştirme 10 µs ise ek yük yaklaşık ne kadardır?','With a 4 ms time slice and a 10 µs context switch, roughly what is the overhead?'),
   a:[_('%25','25%'),_('%2,5','2.5%'),_('%0,25','0.25%')],ok:2,
   why:_('10 µs / (4000 µs + 10 µs) ≈ 0,0025, yani %0,25.','10 µs / (4000 µs + 10 µs) ≈ 0.0025, which is 0.25%.')}};
});
