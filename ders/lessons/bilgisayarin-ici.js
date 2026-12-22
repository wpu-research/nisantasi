lesson(()=>{
  /* 1: anakart */
  const board=(hot,at)=>{
    const dx=[-4.2,0,4.2],nm=['Disk',_('Klavye','Keyboard'),_('Ekran','Display')],kd=['disk','keys','screen'];
    return[B('pcb',0,0,-1,12.4,.22,6.2,'',{c:'kern',r:.3}),B('bus',0,.22,.35,11,.12,.5,_('veri yolu','bus'),{c:'gold',fs:.32,in:1,flat:1}),
      M('cpu','cpu',-3.4,.22,-2.2,{label:'CPU',hot:hot==='cpu'}),M('ram','ram1',2.6,.22,-2.6,{hot:hot==='ram'}),M('ram','ram2',2.6,.22,-1.9,{hot:hot==='ram'}),T('rt',2.6,1.95,-2.6,_('Bellek','Memory')),
      dx.map((x,i)=>[B('ct'+i,x,.22,1.45,1.9,.35,.8,_('denetleyici','controller'),{c:'p5',hot:hot==='ct'+i,fs:.28,flat:1}),L('w'+i,[[x,.12,2.1],[x,.12,3.4]],{plain:1,c:'dark',th:.08}),
        P('pf'+i,x,4.6,3,2.4,nm[i]),M(kd[i],'dv'+i,x,.45,4.6,{hot:hot==='dv'+i})]),
      at&&K('pk',at[0],at[1],at[2])]};

  /* 2: hiyerarşi piramidi */
  const TIERS=[[_('Yazmaçlar','Registers'),'< 1 ns','p2'],[_('Önbellek','Cache'),'1–10 ns','p5'],[_('Ana bellek','Main memory'),'~100 ns','p3'],['SSD','~100 µs','p1'],[_('Sabit disk','Hard disk'),'~10 ms','p4']];
  const tier=(h,at)=>[TIERS.map(([s,t,c],i)=>{const w=2.6+i*1.5,y=(4-i)*.95;return[B('t'+i,0,y,0,w,.95,w,s,{c,face:'front',hot:i===h,fs:.42,flat:1}),T('n'+i,w/2+1.1,y+.5,-w/2-.4,t,{mono:1,c:i===h?'accent':'muted',fs:.38})]}),
    K('data',(2.6+at*1.5)/2+.4,(4-at)*.95+.3,(2.6+at*1.5)/2+.4,'',{rad:.3})];

  /* 3: önbellek. 3 gözlü, en eskiyi atan küçük bir benzetim */
  const REQ=['A','B','A','C','B'],TC=2,TM=100;
  const RUN=(()=>{const c=[];return REQ.map(a=>{const hit=c.includes(a);if(!hit){c.push(a);if(c.length>3)c.shift()}return{a,hit,c:c.slice()}})})();
  const hits=RUN.filter(r=>r.hit).length;
  const eat=h=>TC+(1-h)*TM;
  const CC={A:'p1',B:'p2',C:'p3',D:'p4',E:'p5',F:'p6'};
  const cache=(i,o={})=>{
    const st=i<0?{a:'',hit:false,c:[]}:RUN[i],have=o.before?(i>0?RUN[i-1].c:[]):st.c;
    return[P('pc',-6,0,3,3,_('İşlemci','Processor')),M('cpu','cpu',-6,.45,0,{label:'CPU',hot:o.on==='cpu'}),
      P('pk',-.8,0,3,5,_('Önbellek','Cache'),{hot:o.on==='hit'}),[0,1,2].map(k=>B('slot'+k,-.8,.45,-1.5+k*1.5,1.8,.12,1.2,'',{c:'hw',ghost:1})),
      have.map((a,k)=>B('c'+a,-.8,.57,-1.5+k*1.5,1.6,.7,1.1,a,{c:CC[a],hot:a===st.a&&o.on==='hit',fs:.55,flat:1,in:1})),
      P('pm',5.2,0,4.6,5.4,_('Ana bellek','Main memory'),{hot:o.on==='mem'}),['A','B','C','D','E','F'].map((a,k)=>B('m'+a,4.2+(k%2)*2,.45,-1.6+Math.floor(k/2)*1.6,1.6,.55,1.2,a,{c:CC[a],hot:o.on==='mem'&&a===st.a,fs:.5,flat:1})),
      o.on==='cpu'&&L('r1',[[-4.4,.5,0],[-2.5,.5,0]],{c:'accent',flow:1,th:.09}),
      o.on==='mem'&&L('r2',[[2.8,.5,0],[.9,.5,0]],{c:'bad',flow:1,th:.09}),
      o.on==='hit'&&L('r3',[[-2.5,.5,0],[-4.4,.5,0]],{c:'ok',flow:1,th:.09}),
      st.a&&K('q',o.on==='mem'?2:-3.5,2,0,st.a,{c:CC[st.a]}),
      o.msg&&T('msg',-.8,3.1,-1,o.msg,{pill:1,c:o.good?'ok':'bad',fs:.4})]};

  /* 4: DMA. moved = belleğe geçen parça sayısı */
  const dma=(o)=>{
    const n=o.moved||0;
    return[P('pc',-5.6,-2.4,3.2,3,_('İşlemci','Processor')),M('cpu','cpu',-5.6,.45,-2.4,{label:'CPU',hot:o.cpu}),T('st',-5.6,2,-2.4,o.say,{pill:1,c:o.cpu?'accent':'muted',fs:.38}),
      P('pm',4.6,-2.4,5.2,3,_('Bellek','Memory'),{hot:o.on==='mem'}),[0,1,2,3].map(i=>B('cell'+i,2.8+i*1.2,.45,-2.4,1,.2,1.4,'',{c:'hw',ghost:1})),
      P('pct',-1,2.6,4.6,2.6,_('Disk denetleyicisi','Disk controller'),{hot:o.on==='ctl'}),
      P('pd',-6,2.6,2.6,2.6,'Disk'),M('disk','dsk',-6,.45,2.6,{hot:o.on==='disk'}),L('dw',[[-4.7,.25,2.6],[-3.3,.25,2.6]],{c:'dark',plain:1,th:.08}),
      [0,1,2,3].map(i=>{const inMem=i<n,x=inMem?2.8+i*1.2:o.viaCpu===i?-3.3:-2.5+i*1,y=inMem?.65:o.viaCpu===i?.45:o.buf?.45:.0,z=inMem?-2.4:o.viaCpu===i?-.9:2.6;
        return(o.buf||inMem)&&B('d'+i,x,y,z,.85,.6,.85,String(i+1),{c:'p1',fs:.4,flat:1,in:1,hot:o.viaCpu===i})}),
      o.irq&&L('irq',[[-1,.8,1.1],[-1,.8,-.6],[-3.8,.8,-2.4]],{c:'bad',flow:1,th:.09}),o.irq&&T('it',-1,1.7,.3,_('kesme','interrupt'),{c:'bad',pill:1}),
      o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09}),
      o.cmd&&L('cmd',[[-4.4,.5,-1.2],[-2,.5,1.3]],{c:'p5',flow:1,th:.09})]};

  /* 5: çok çekirdek */
  const CX=[-3.9,-1.3,1.3,3.9];
  const multi=(o)=>[B('chip',0,0,-.4,11.4,.3,6,'',{c:'dark',r:.3}),
    CX.map((x,i)=>[B('core'+i,x,.3,-2,2.2,.7,1.8,_('Çekirdek ','Core ')+i,{c:o.run>i?'p'+(i+1):'idle',hot:o.hot===i,fs:.36,flat:1,in:1}),
      B('l1'+i,x,.3,.1,2.2,.3,1.2,o.x&&o.x[i]!==undefined&&o.x[i]!==null?'x = '+o.x[i]:'L1',{c:o.stale===i?'bad':'p5',mono:1,fs:.36,flat:1,ghost:o.x&&o.x[i]===null,in:1})]),
    B('l2',0,.3,1.8,10,.45,1.2,o.l2||_('paylaşılan L2 / L3 önbellek','shared L2 / L3 cache'),{c:'gold',hot:o.hot==='l2',fs:.4,flat:1,in:1}),
    P('pm',0,5.2,6,2.2,_('Ana bellek','Main memory')),M('ram','ram1',-1.4,.45,5.2),M('ram','ram2',1.4,.45,5.2),
    L('bus',[[0,.3,2.5],[0,.3,4]],{c:o.hot==='bus'?'accent':'muted',flow:o.hot==='bus',th:.1,plain:1}),
    o.inv&&L('inv',[[CX[0],.75,.95],[CX[1],.75,.95]],{c:'bad',flow:1,th:.08}),
    o.msg&&T('mm',0,2.4,-2.6,o.msg,{pill:1,c:o.bad?'bad':'accent',fs:.4})];

  return{id:'bilgisayarin-ici',goal:_('İşletim sisteminin yönettiği donanım hangi parçalardan oluşur ve veri aralarında nasıl akar?','What parts make up the hardware an OS manages, and how does data move between them?'),steps:[
   {t:_('Veri yolu ve denetleyiciler','The bus and the controllers'),body:[
     _('İşlemci, bellek ve aygıtlar ortak bir **veri yolu** (bus) üzerinden haberleşir. Her aygıtın başında küçük bir **aygıt denetleyicisi** (device controller) bulunur.','The CPU, memory and devices communicate over a shared **bus**. Each device is run by a small **device controller**.'),
     _('Denetleyicinin kendi yazmaçları ve tamponu vardır. İşletim sistemi onunla, **sürücü** (driver) denen yazılım aracılığıyla konuşur.','A controller has its own registers and buffer. The OS talks to it through a piece of software called a **driver**.')],
    frames:[F(_('Bütün parçalar aynı yola bağlı.','Every part hangs off the same bus.'),board()),
     F(_('Sürücü kodunu çalıştıran işlemci, disk denetleyicisine komut yollar.','Running the driver code, the CPU sends a command to the disk controller.'),board('cpu',[-3.4,.75,.35])),
     F(_('Denetleyici diski okur, veriyi kendi tamponunda toplar.','The controller reads the disk and collects the data in its own buffer.'),board('ct0',[-4.2,.85,1.45])),
     F(_('Veri tampondan yola çıkar.','The data leaves the buffer and goes onto the bus.'),board('ct0',[0,.75,.35])),
     F(_('Veri bellekte. İşlemci artık onu kullanabilir.','The data is in memory, where the CPU can use it.'),board('ram',[2.6,1.7,-2]))]},
   {t:_('Bellek hiyerarşisi','The storage hierarchy'),cam:[36,26],key:2,body:[
     _('Hızlı bellek pahalı ve küçüktür, büyük bellek ucuz ve yavaştır. Bu yüzden depolama katman katman kurulur: yukarı çıktıkça hız artar, sığa azalır.','Fast storage is small and expensive, large storage is cheap and slow. So storage is built in tiers: going up, speed rises and capacity falls.'),
     _('Yazmaç, önbellek ve ana bellek **geçicidir** (volatile): elektrik kesilince silinir. SSD ve sabit disk kalıcıdır.','Registers, cache and main memory are **volatile**: their contents vanish without power. SSDs and hard disks keep them.')],
    frames:[F(_('Yazmaçlar işlemcinin içindedir: en hızlı, en küçük.','Registers live inside the CPU: the fastest and the smallest.'),tier(0,0)),
     F(_('Önbellek, ana belleğe gitme ihtiyacını azaltır.','Cache reduces the trips to main memory.'),tier(1,1)),
     F(_('Ana bellek: çalışan programların durduğu yer.','Main memory is where running programs live.'),tier(2,2)),
     F(_('SSD kalıcıdır ama ana bellekten yaklaşık bin kat yavaştır.','An SSD keeps data, but is roughly a thousand times slower than main memory.'),tier(3,3)),
     F(_('Sabit diskte kafa fiziksel olarak hareket eder: milisaniyeler sürer.','A hard disk moves a physical arm, and that takes milliseconds.'),tier(4,4))]},
   {t:_('Önbellek: ıska ve isabet','Cache: miss and hit'),key:5,body:[
     _('**Önbellekleme** (caching), kullanılan veriyi daha hızlı bir katmana kopyalamaktır. Aranan veri oradaysa **isabet** (hit), değilse **ıska** (miss) olur.','**Caching** means copying data in use into a faster tier. If the wanted data is there it is a **hit**, otherwise a **miss**.'),
     _('Ortalama erişim = önbellek süresi + ıska oranı × bellek süresi. 2 ns ve 100 ns için %90 isabette '+Math.round(eat(.9))+' ns, %99 isabette '+Math.round(eat(.99))+' ns çıkar.','Average access = cache time + miss rate × memory time. With 2 ns and 100 ns, a 90% hit rate gives '+Math.round(eat(.9))+' ns and 99% gives '+Math.round(eat(.99))+' ns.')],
    frames:[F(_('A isteniyor. Önbellek boş: ıska.','A is requested. The cache is empty: a miss.'),cache(0,{on:'cpu',before:1,msg:_('ıska','miss')})),
     F(_('A ana bellekten getirilir ve kopyası önbelleğe konur.','A is fetched from main memory and a copy goes into the cache.'),cache(0,{on:'mem',msg:_('~100 ns','~100 ns')})),
     F(_('B de ilk kez isteniyor: yine ıska, yine bellek.','B is also new: another miss, another trip to memory.'),cache(1,{on:'mem',msg:_('ıska','miss')})),
     F(_('A yeniden isteniyor. Önbellekte var: isabet, ~2 ns.','A is requested again. It is cached: a hit, about 2 ns.'),cache(2,{on:'hit',msg:_('isabet','hit'),good:1})),
     F(_('C ıska olur ve üçüncü gözü doldurur.','C misses and fills the third slot.'),cache(3,{on:'mem',msg:_('ıska','miss')})),
     F(_('B isabet. Toplam '+REQ.length+' istekte '+hits+' isabet, '+(REQ.length-hits)+' ıska.','B hits. Over '+REQ.length+' requests: '+hits+' hits and '+(REQ.length-hits)+' misses.'),cache(4,{on:'hit',msg:_('isabet','hit'),good:1}))]},
   {t:_('DMA: işlemciyi aradan çıkarmak','DMA: taking the CPU out of the loop'),key:4,body:[
     _('Veriyi parça parça işlemci taşırsa her kelime için zaman harcar. 4 KB’lik bir blok, 4 baytlık kelimelerle '+(4096/4)+' aktarım demektir.','If the CPU moves data piece by piece, it spends time on every word. A 4 KB block in 4-byte words means '+(4096/4)+' transfers.'),
     _('**Doğrudan bellek erişimi** (DMA) ile işlemci yalnız adresi ve uzunluğu bildirir. Denetleyici bloğu kendisi belleğe yazar ve sonunda tek bir kesme yollar.','With **direct memory access** (DMA) the CPU just supplies the address and length. The controller writes the block to memory itself and sends one interrupt at the end.')],
    frames:[F(_('DMA’sız yol: veri denetleyicinin tamponunda bekliyor.','Without DMA: the data waits in the controller’s buffer.'),dma({buf:1,on:'ctl',say:_('başka iş','other work')})),
     F(_('İşlemci her parçayı kendisi alıp belleğe yazar; başka iş yapamaz.','The CPU carries each piece to memory itself and can do nothing else.'),dma({buf:1,moved:1,viaCpu:1,cpu:1,say:_('taşıyor','copying'),path:[[-2,.6,1.4],[-5,.6,-1]]})),
     F(_('DMA ile: işlemci adres ve uzunluğu yazar, işine döner.','With DMA: the CPU writes the address and length, then carries on.'),dma({cmd:1,on:'ctl',cpu:1,say:_('komut ver','give order')})),
     F(_('Denetleyici diskten tamponunu doldurur; işlemci başka süreç çalıştırır.','The controller fills its buffer from disk while the CPU runs another process.'),dma({buf:1,on:'disk',cpu:1,say:_('başka süreç','other process')})),
     F(_('Parçalar işlemciye uğramadan doğrudan belleğe akar.','The pieces flow straight to memory without passing through the CPU.'),dma({buf:1,moved:4,on:'mem',cpu:1,say:_('başka süreç','other process'),path:[[.8,.6,1.6],[2.8,.6,-.8]]})),
     F(_('Blok bitti: tek kesme. İşlemci yalnız başta ve sonda uğraştı.','The block is done: one interrupt. The CPU was involved only at the start and end.'),dma({buf:1,moved:4,irq:1,cpu:1,say:_('blok hazır','block ready')}))]},
   {t:_('Çok çekirdek','Multiple cores'),cam:[28,40],key:2,body:[
     _('**Çok çekirdekli** (multicore) işlemcide tek yongada birkaç işlem birimi vardır. Her çekirdeğin kendi yazmaçları ve L1 önbelleği olur; alt düzey önbellek çoğunlukla paylaşılır.','A **multicore** processor puts several processing units on one chip. Each core has its own registers and L1 cache; a lower cache level is usually shared.'),
     _('Buradaki “çekirdek” donanımdır, işletim sistemi çekirdeği (kernel) değil. Aynı verinin kopyalarını tutarlı tutmak donanımın işidir: **önbellek tutarlılığı**.','A “core” here is hardware, not the OS kernel. Keeping copies of the same data consistent is the hardware’s job: **cache coherence**.')],
    frames:[F(_('Tek çekirdek meşgul, diğerleri boş.','One core is busy and the others are idle.'),multi({run:1,hot:0})),
     F(_('Dört iş dört çekirdekte gerçekten aynı anda çalışır.','Four jobs on four cores truly run at the same time.'),multi({run:4,msg:_('paralel','parallel')})),
     F(_('İki çekirdek de x’i okur; her birinin L1’inde bir kopya oluşur.','Two cores both read x, so each gets a copy in its L1.'),multi({run:2,x:[5,5,null,null],l2:'L2: x = 5'})),
     F(_('Çekirdek 0 x’i 9 yapar. Öteki kopya artık eskidi.','Core 0 changes x to 9. The other copy is now out of date.'),multi({run:2,x:[9,5,null,null],hot:0,stale:1,l2:'L2: x = 5',msg:_('eski kopya','stale copy'),bad:1})),
     F(_('Donanım eski kopyayı geçersiz kılar.','The hardware invalidates the stale copy.'),multi({run:2,x:[9,null,null,null],hot:0,inv:1,l2:'L2: x = 5',msg:_('geçersiz kıl','invalidate'),bad:1})),
     F(_('Çekirdek 1 yeniden okuyunca güncel değeri alır.','When core 1 reads again, it gets the current value.'),multi({run:2,x:[9,9,null,null],hot:1,l2:'L2: x = 9',msg:_('güncel','up to date')}))]}],
  quiz:{q:_('4 KB’lik bir blok DMA ile aktarılırken işlemci ne yapar?','What does the CPU do while a 4 KB block is moved by DMA?'),
   a:[_('Her baytı tek tek belleğe kopyalar','It copies every byte to memory itself'),_('Aktarımı başlatır, başka iş yapar, sonda bir kesme alır','It starts the transfer, does other work and takes one interrupt at the end'),_('Aktarım bitene kadar durur','It halts until the transfer finishes')],ok:1,
   why:_('DMA denetleyicisi veriyi işlemciye uğratmadan belleğe yazar; işlemci yalnız başlangıçta ve bitişte devrededir.','The DMA controller writes to memory without going through the CPU, which is involved only at the start and the end.')}};
});
