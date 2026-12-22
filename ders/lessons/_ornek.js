lesson(()=>{
  /* 1: şehir planı. Ortada çekirdek kulesi, çevresinde kaynaklar */
  const hub=(app,res,ph,lab)=>{
    const A=[_('Tarayıcı','Browser'),_('Müzik','Music'),_('Editör','Editor')],ax=[-2.1,0,2.1];
    return[P('ua',0,5.4,7.4,2.2,_('Uygulamalar','Applications')),A.map((s,i)=>M('app','app'+i,ax[i],.45,5.3,{label:s,hot:i===app})),
      P('osb',0,0,3.6,3.6,_('Çekirdek','Kernel'),{hot:app>=0}),B('os1',0,.45,0,2.9,.5,2.9,'',{c:'kern'}),B('os2',0,.95,0,2.5,.7,2.5,_('İşletim\nsistemi','Operating\nsystem'),{c:'kern',hot:app>=0,fs:.46,flat:1}),
      P('pc',-6,-1.4,3.4,3.4,_('İşlemci','Processor')),M('cpu','cpu',-6,.45,-1.4,{label:'CPU',hot:res===0}),
      P('pm',0,-5.6,3.8,2.6,_('Bellek','Memory')),M('ram','ram1',0,.45,-5.9,{hot:res===1}),M('ram','ram2',0,.45,-5.2,{hot:res===1}),
      P('pd',6,-1.4,3.4,3.4,_('Depolama','Storage')),M('disk','dsk',6,.45,-1.4,{hot:res===2}),
      ph>0&&L('q1',[[ax[app],.3,4.3],[ax[app]*.6,.3,1.9]],{c:'accent',flow:1,th:.09}),
      ph>1&&L('q2',[[[-1.9,.3,-.4],[-4.2,.3,-1.1]],[[0,.3,-1.9],[0,.3,-4.2]],[[1.9,.3,-.4],[4.2,.3,-1.1]]][res],{c:'accent',flow:1,th:.09}),
      lab&&T('lb',ax[app],2.3,5.3,lab,{pill:1,c:'accent'})]};

  /* 2: anakart */
  const board=(hot,at)=>{
    const dx=[-4.2,0,4.2],nm=['Disk',_('Klavye','Keyboard'),_('Ekran','Display')],kd=['disk','keys','screen'];
    return[B('pcb',0,0,-1,12.4,.22,6.2,'',{c:'kern',r:.3}),B('bus',0,.22,.35,11,.12,.5,_('veri yolu','bus'),{c:'gold',hot:0,fs:.32}),
      M('cpu','cpu',-3.4,.22,-2.2,{label:'CPU',hot:hot==='cpu'}),M('ram','ram1',2.6,.22,-2.6,{hot:hot==='ram'}),M('ram','ram2',2.6,.22,-1.9,{hot:hot==='ram'}),T('rt',2.6,1.95,-2.6,_('Bellek','Memory')),
      dx.map((x,i)=>[B('ct'+i,x,.22,1.45,1.9,.35,.8,_('denetleyici','controller'),{c:'p5',hot:hot==='ct'+i,fs:.28}),L('w'+i,[[x,.12,2.1],[x,.12,3.4]],{plain:1,c:'dark',th:.08}),
        P('pf'+i,x,4.6,3,2.4,nm[i]),M(kd[i],'dv'+i,x,.45,4.6,{hot:hot==='dv'+i})]),
      at&&K('pk',at[0],at[1]??.4,at[2])]};

  /* 3: kesme. Komut bandı CPU'nun önünde kayar */
  const irq=(o)=>{
    const ins=['load','add','cmp','mov','store','jmp'],pc=o.pc;
    return[P('pcpu',0,0,3.6,3.4,_('İşlemci','Processor')),M('cpu','cpu',0,.45,0,{label:'CPU',hot:o.on==='prog'||o.on==='hnd'}),
      B('belt',-.3,0,3.4,8.2,.2,1.5,'',{c:'dark'}),ins.map((s,i)=>B('in'+i,-3.7+i*1.36,.2,3.4,1.2,.35,1.1,s,{c:'usr',mono:1,hot:o.on==='prog'&&i===pc,dim:i<pc,fs:.34})),T('bt',-4.4,.9,4.9,_('Kullanıcı programı','User program')),
      P('pd',6.4,0,3,3,'Disk'),M('disk','dsk',6.4,.45,0,{hot:o.on==='disk'}),L('wire',[[4.8,.25,0],[1.9,.25,0]],{c:o.on==='disk'?'bad':'line',flow:o.on==='disk',th:.09,plain:o.on!=='disk'}),
      o.on==='disk'&&T('irq',3.4,1,0,'IRQ 14',{c:'bad',pill:1,mono:1}),
      B('vb',0,0,-4,4.6,.2,1.6,'',{c:'dark'}),[12,13,14,15].map((v,i)=>B('v'+v,-1.65+i*1.1,.2,-4,1,.35,1.2,String(v),{c:'p5',mono:1,hot:o.on==='vec'&&v===14})),T('vt',0,1.3,-4.5,_('Kesme vektörü','Interrupt vector')),
      P('ph',6.4,-4,3,2.6,_('Disk işleyicisi','Disk handler')),M('gear','gr',6.4,.45,-4,{s:1.2,hot:o.on==='hnd'}),
      P('ps',-6.4,0,3,2.6,_('Saklanan durum','Saved state')),B('sv',-6.4,.45,0,1.9,.6,1.5,'PC = 3',{c:'p4',mono:1,ghost:!o.saved,hot:o.on==='sav',fs:.36}),
      o.on==='sav'&&L('mv',[[-1.9,.25,0],[-4.8,.25,0]],{c:'p4',flow:1,th:.09}),o.on==='res'&&L('mv',[[-4.8,.25,0],[-1.9,.25,0]],{c:'p4',flow:1,th:.09}),
      o.on==='vec'&&L('mv2',[[0,.25,-1.8],[0,.25,-3.1]],{c:'p5',flow:1,th:.09}),o.on==='hnd'&&L('mv3',[[2.4,.25,-4],[4.8,.25,-4]],{c:'accent',flow:1,th:.09})]};

  /* 4: hiyerarşi: basamaklı piramit */
  const tier=h=>[[_('Yazmaçlar','Registers'),'0.3 ns','p2'],[_('Önbellek','Cache'),'1–10 ns','p5'],[_('Ana bellek','Main memory'),'~100 ns','p3'],['SSD','~100 µs','p1'],[_('Sabit disk','Hard disk'),'~10 ms','p4']].map(([s,t,c],i)=>{
    const w=2.6+i*1.5,y=(4-i)*.95;return[B('t'+i,0,y,0,w,.95,w,s,{c,face:'front',hot:i===h,fs:.42,flat:1}),T('n'+i,w/2+1.1,y+.5,-w/2-.4,t,{mono:1,c:i===h?'accent':'muted',fs:.38})]});

  /* 5: iki mod: duvar ve kapı */
  const mode=(bit,pos,o={})=>[P('U',0,3.6,10,4,_('Kullanıcı modu','User mode')),P('Kp',0,-3.6,10,4,_('Çekirdek modu','Kernel mode'),{hot:bit===0}),
    B('w1',-3.2,0,0,4.6,1.5,.4,'',{c:'hw'}),B('w2',3.2,0,0,4.6,1.5,.4,'',{c:'hw'}),B('gt',0,1.5,0,2.4,.35,.6,_('sistem çağrısı','system call'),{c:o.open?'ok':'gold',face:'front',hot:o.open,flat:1,fs:.24}),
    M('app','ap',-2.6,.45,3.8,{label:_('Uygulama','App'),hot:pos==='u'}),B('kc',-2.4,.45,-3.8,2.4,.8,1.8,_('Çekirdek\nkodu','Kernel\ncode'),{c:'kern',hot:pos==='k'}),
    M('gear','gr',2.6,.45,-3.8,{s:1.3,hot:o.priv}),T('gl',2.6,1.8,-3.8,_('Ayrıcalıklı komutlar','Privileged instructions'),{fs:.32}),
    B('bit',6.4,0,0,1.5,1,1.5,String(bit),{c:bit?'usr':'kern',hot:1,fs:1,mono:1,flat:1}),T('bl',6.4,1.7,0,_('mod biti','mode bit')),
    o.path&&L('mv',o.path,{c:o.bad?'bad':'accent',flow:1,th:.09}),o.bad&&T('no',2.5,2.3,.4,_('engellendi','blocked'),{c:'bad',pill:1})];

  return{id:'intro',week:1,part:0,title:_('Giriş: İşletim Sistemi Ne Yapar?','Introduction: What Does an OS Do?'),
  goal:_('Donanımı kim paylaştırır, programlar neden donanıma doğrudan dokunmaz?','Who shares out the hardware, and why can programs not touch it directly?'),
  steps:[
   {t:_('Aradaki yönetici','The manager in the middle'),body:[
     _('Bilgisayarında aynı anda onlarca program açık, ama işlemci, bellek ve disk ortak. **İşletim sistemi** bu ortak kaynakları dağıtan yazılımdır.','Dozens of programs are open at once, yet they share one set of hardware. The **operating system** is the software that hands those shared resources out.'),
     _('İki rolü vardır: **kaynak dağıtıcı** olarak kimin neyi ne kadar kullanacağına karar verir, **denetim programı** olarak hatalı kullanımı engeller.','It plays two roles: as a **resource allocator** it decides who gets what and for how long, and as a **control program** it prevents misuse.')],
    frames:[F(_('Önde üç uygulama, arkada donanım. Aralarındaki tek yol işletim sisteminden geçer.','Three applications in front, hardware behind. The only way between them goes through the OS.'),hub(-1,-1,0)),
     F(_('Tarayıcı bir şey hesaplamak istiyor: işlemci zamanı ister.','The browser wants to compute something, so it asks for CPU time.'),hub(0,-1,1,_('işlemci zamanı?','CPU time?'))),
     F(_('İşletim sistemi ona kısa bir işlemci dilimi verir.','The OS grants it a short slice of the CPU.'),hub(0,0,2)),
     F(_('Müzik uygulaması için bellekte yer ayrılır.','The music app gets its own area of memory.'),hub(1,1,2,_('bellek?','memory?'))),
     F(_('Editör dosyayı kaydeder; diske yazan yine işletim sistemidir.','The editor saves a file, and it is still the OS that writes to the disk.'),hub(2,2,2,_('kaydet','save')))]},
   {t:_('Bilgisayarın iskeleti','The skeleton of a computer'),body:[
     _('İşlemci, bellek ve aygıtlar ortak bir **veri yolu** üzerinden konuşur. Her aygıtın başında küçük bir **aygıt denetleyicisi** bulunur.','The CPU, memory and devices talk over a shared **bus**. Each device is run by a small **device controller**.'),
     _('Denetleyicinin kendi tamponu vardır. Bu sayede aygıt yavaş yavaş çalışırken işlemci başka işlere devam eder.','A controller has its own buffer, so the CPU can carry on with other work while the device takes its time.')],
    frames:[F(_('Bütün parçalar aynı yola bağlı.','Every part hangs off the same bus.'),board()),
     F(_('İşlemci disk denetleyicisine bir komut yollar.','The CPU sends a command towards the disk controller.'),board('cpu',[-3.4,.4,.35])),
     F(_('Denetleyici diski okur, veriyi kendi tamponunda toplar.','The controller reads the disk and collects the data in its own buffer.'),board('ct0',[-4.2,.6,1.45])),
     F(_('Veri yola çıkar.','The data goes out onto the bus.'),board('ct0',[2.6,.4,.35])),
     F(_('Veri bellekte. İşlemci artık onu kullanabilir.','The data is in memory, where the CPU can use it.'),board('ram',[2.6,.4,-1.2]))]},
   {t:_('Kesmeler: “bana bak!”','Interrupts: “look at me!”'),body:[
     _('Disk işini bitirdiğinde işlemcinin haberi nasıl olur? Donanım bir **kesme** gönderir. İşlemci elindeki işi yarıda bırakır, ama kaldığı yeri saklar.','How does the CPU learn that the disk has finished? The hardware raises an **interrupt**. The CPU pauses what it is doing, but saves its place first.'),
     _('**Kesme vektörü**, her kesme numarası için çalıştırılacak **işleyicinin** adresini tutan bir tablodur. İşleyici kısa olmalıdır.','The **interrupt vector** is a table holding the address of the **handler** for each interrupt number. Handlers should be short.')],
    frames:[F(_('Program komut komut ilerliyor, disk arka planda okuyor.','The program advances one instruction at a time while the disk reads in the background.'),irq({on:'prog',pc:1})),
     F(_('Sıradaki komut çalışıyor.','The next instruction runs.'),irq({on:'prog',pc:2})),
     F(_('Disk bitirdi: kesme hattına sinyal verir.','The disk is done and signals the interrupt line.'),irq({on:'disk',pc:3})),
     F(_('Durum saklanır: program sayacı ve yazmaçlar.','State is saved: the program counter and the registers.'),irq({on:'sav',pc:3,saved:1})),
     F(_('14 numaralı kesme için vektöre bakılır.','The CPU looks up interrupt 14 in the vector.'),irq({on:'vec',pc:3,saved:1})),
     F(_('Disk işleyicisi çalışır ve veriyi teslim alır.','The disk handler runs and takes delivery of the data.'),irq({on:'hnd',pc:3,saved:1})),
     F(_('Saklanan durum geri yüklenir.','The saved state is restored.'),irq({on:'res',pc:3,saved:1})),
     F(_('Program tam kaldığı komuttan, hiçbir şey olmamış gibi sürer.','The program goes on from the same instruction, as if nothing happened.'),irq({on:'prog',pc:3}))]},
   {t:_('Bellek hiyerarşisi','The storage hierarchy'),cam:[36,26],body:[
     _('Hızlı bellek pahalı ve küçüktür, büyük bellek ucuz ve yavaştır. Bu yüzden sistemler katman katman kurulur.','Fast storage is small and expensive, large storage is cheap and slow. So systems are built in tiers.'),
     _('**Önbellekleme**, sık kullanılan veriyi bir üst katmana kopyalamaktır. Programlar aynı veriye tekrar tekrar döndüğü için bu işe yarar.','**Caching** means copying frequently used data one tier up. It works because programs keep returning to the same data.')],
    frames:[_('Yazmaçlar işlemcinin içindedir: en hızlı, en küçük.','Registers live inside the CPU: the fastest and the smallest.'),_('Önbellek, ana belleğe gitme ihtiyacını azaltır.','Cache reduces the trips to main memory.'),_('Ana bellek: programların çalışırken durduğu yer. Elektrik gidince silinir.','Main memory holds running programs. It is lost when the power goes.'),_('SSD kalıcıdır ama bellekten yüzlerce kat yavaştır.','An SSD keeps its data, but is hundreds of times slower than memory.'),_('Sabit diskte kafa fiziksel olarak hareket eder: milisaniyeler sürer.','A hard disk moves a physical arm, and that takes milliseconds.')].map((c,i)=>F(c,tier(i)))},
   {t:_('İki mod, bir bit','Two modes, one bit'),body:[
     _('Her program her komutu çalıştırabilseydi tek bir hata tüm makineyi durdururdu. Donanım bunu tek bir **mod biti** ile önler: 1 kullanıcı, 0 çekirdek.','If any program could run any instruction, one bug could stop the whole machine. Hardware prevents this with a single **mode bit**: 1 for user, 0 for kernel.'),
     _('Bir programın işlemciyi sonsuza dek tutmasını da **zamanlayıcı** engeller: süre dolunca kesme gelir ve denetim çekirdeğe döner.','A **timer** stops a program from keeping the CPU forever: when time is up an interrupt fires and control returns to the kernel.')],
    frames:[F(_('Uygulama kullanıcı modunda çalışıyor, bit 1.','The application runs in user mode, so the bit is 1.'),mode(1,'u')),
     F(_('Ayrıcalıklı bir komutu doğrudan denerse donanım izin vermez.','If it tries a privileged instruction directly, the hardware refuses.'),mode(1,'u',{bad:1,path:[[-1.6,.9,3.6],[2.4,.9,.4]]})),
     F(_('Doğru yol: sistem çağrısı. Bit 0 olur, çekirdek devreye girer.','The proper way is a system call. The bit becomes 0 and the kernel takes over.'),mode(0,'k',{open:1,path:[[-1.8,.7,3.4],[0,.7,1.4],[0,.7,-1.4],[-1.4,.7,-2.8]]})),
     F(_('Çekirdek, ayrıcalıklı işi uygulama adına yapar.','The kernel does the privileged work on the application’s behalf.'),mode(0,'k',{priv:1,path:[[-1.1,.8,-3.8],[1.7,.8,-3.8]]})),
     F(_('İş bitince bit yeniden 1 olur ve uygulamaya dönülür.','When the work is done the bit goes back to 1 and the application resumes.'),mode(1,'u',{open:1,path:[[-1.4,.7,-2.8],[0,.7,-1.4],[0,.7,1.4],[-1.8,.7,3.4]]}))]}],
  quiz:{q:_('Bir kullanıcı programı sonsuz döngüye girerse işletim sistemi işlemciyi nasıl geri alır?','A user program enters an infinite loop. How does the OS get the CPU back?'),
   a:[_('Program kendisi bırakana kadar bekler','It waits until the program gives up'),_('Zamanlayıcı kesmesi gelince denetimi alır','A timer interrupt returns control to it'),_('Belleği silerek','By erasing memory')],ok:1,
   why:_('Program hiç sistem çağrısı yapmasa bile zamanlayıcı donanımı kesme üretir ve çekirdek çalışır.','Even if the program never makes a system call, the timer hardware raises an interrupt and the kernel runs.')}};
});
