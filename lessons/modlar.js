lesson(()=>{
  /* 1 ve 3: iki mod, duvar ve kapı */
  const mode=(bit,pos,o={})=>[P('U',0,3.6,10,4),P('Kp',0,-3.6,10,4,'',{hot:bit===0}),T('um',-7.2,.5,3.6,_('Kullanıcı modu','User mode'),{c:bit?'accent':'muted',fs:.46}),T('km',-7.2,.5,-3.6,_('Çekirdek modu','Kernel mode'),{c:bit?'muted':'accent',fs:.46}),
    B('w1',-3.2,0,0,4.6,.8,.4,'',{c:'hw'}),B('w2',3.2,0,0,4.6,.8,.4,'',{c:'hw'}),B('gt',0,.8,0,2,.3,.6,'',{c:o.open?'ok':'gold',hot:o.open,flat:1}),T('gn',1.8,1.4,.3,o.gate||_('kapı','gate'),{pill:1,c:o.open?'ok':'muted',fs:.36}),
    M('app','ap',-2.6,.45,3.8,{s:1.35,hot:pos==='u'}),T('apl',-2.6,2.6,3.8,_('Uygulama','App'),{fs:.42}),B('kc',-2.4,.45,-3.8,2.4,.8,1.8,_('Çekirdek\nkodu','Kernel\ncode'),{c:'kern',hot:pos==='k'}),
    M('gear','gr',2.6,.45,-3.8,{s:1.3,hot:o.priv}),T('gl',2.6,1.8,-3.8,_('Ayrıcalıklı işler','Privileged work'),{fs:.32}),
    B('bit',6.4,0,0,1.5,1,1.5,String(bit),{c:bit?'usr':'kern',hot:1,fs:1,mono:1,flat:1}),T('bl',6.4,2.3,0,_('mod biti','mode bit')),
    o.path&&L('mv',o.path,{c:o.bad?'bad':'accent',flow:1,th:.09}),o.bad&&T('no',4.2,1.4,1.4,_('engellendi','blocked'),{c:'bad',pill:1})];
  const IN=[[-1.8,.7,3.4],[0,.7,1.4],[0,.7,-1.4],[-1.4,.7,-2.8]],OUT=IN.slice().reverse();

  /* 2: komut ayıklama. Her komut doğrudan çalışır ya da tuzağa düşer */
  const CMD=[['add',false],['load',false],[_('G/Ç','I/O'),true],[_('kesme\nkapat','disable\nirq'),true],[_('sayfa\ntablosu','page\ntable'),true]];
  const run=(i,ph,o={})=>{
    const x=k=>-5.2+k*2.6,pr=i>=0&&CMD[i][1];
    return[P('U',0,3.2,13.6,3.2,_('Kullanıcı modu (bit 1)','User mode (bit 1)')),P('Kp',0,-3.6,13.6,3.6,_('Çekirdek modu (bit 0)','Kernel mode (bit 0)'),{hot:ph===2}),
      B('w',0,0,-.2,13.6,.6,.35,'',{c:'hw'}),
      CMD.map(([s],k)=>B('c'+k,x(k),.45,3,2.1,.7,1.4,s,{c:'usr',hot:k===i,fs:.38,flat:1,in:1})),
      M('cpu','cpu',-3.6,.45,-3.8,{label:'CPU',hot:i>=0&&!pr}),
      B('os',2.6,.45,-3.8,3.6,.8,1.8,_('tuzak\nişleyicisi','trap\nhandler'),{c:'kern',face:'front',hot:ph===2,fs:.4,flat:1,in:1}),
      i>=0&&K('tk',ph===2?2.6:x(i),ph===0?1.7:ph===1&&!pr?2.3:ph===1?1.2:1.8,ph===0?3:ph===2?-3.8:pr?.3:3,''),
      ph===1&&pr&&L('mv',[[x(i),.9,2.2],[x(i),.9,.3]],{c:'bad',flow:1,th:.09}),
      ph===2&&L('mv',[[x(i),.9,2.2],[2.6,.6,-2]],{c:'bad',flow:1,th:.09}),
      o.say&&T('say',-8.4,1.2,0,o.say,{pill:1,c:o.ok?'ok':'bad',fs:.44})]};

  /* 3: üç giriş, tek kapı */
  const door=(src,o={})=>{
    const S=[['int / syscall',_('sistem çağrısı','system call')],[_('aygıt','device'),_('donanım kesmesi','hardware interrupt')],[_('hata','fault'),_('istisna','exception')]];
    return[S.map(([a,b],k)=>[B('s'+k,-5,0,-3+k*3,3,.6,2,b,{c:['usr','p5','p4'][k],hot:src===k,fs:.38,flat:1,in:1})]),
      B('hw',0,0,0,2.6,1.2,7,_('donanım:\nbit = 0\nPC sakla','hardware:\nbit = 0\nsave PC'),{c:'gold',hot:o.ph>0,fs:.42,flat:1,in:1}),
      B('tb',4.4,0,0,2.2,.5,6.4,'',{c:'dark'}),[0,1,2].map(k=>B('v'+k,4.4,.5,-2+k*2,2,.4,1.5,['syscall','irq','fault'][k],{c:'p5',mono:1,hot:o.ph>1&&src===k,fs:.4,flat:1,in:1})),
      T('tl',4.4,1.5,-3.8,_('işleyici tablosu','handler table'),{pill:1}),
      B('kh',8.4,0,0,2.6,1,2.6,_('çekirdek\nişleyicisi','kernel\nhandler'),{c:'kern',hot:o.ph>2,fs:.4,flat:1}),
      src>=0&&o.ph>0&&L('a',[[-3.4,.5,-3+src*3],[-1.4,.5,-3+src*3]],{c:'accent',flow:1,th:.09}),
      o.ph>1&&L('b',[[1.4,.7,-2+src*2],[3.3,.7,-2+src*2]],{c:'accent',flow:1,th:.09}),
      o.ph>2&&L('c',[[5.6,.7,-2+src*2],[7,.7,0]],{c:'accent',flow:1,th:.09})]};

  /* 4: zamanlayıcı. Takvim hesaplanır */
  const Q=4,N=12;
  const sched=timer=>{const s=[];let cur=1,left=Q;for(let t=0;t<N;t++){s.push(cur);if(timer&&--left===0){cur=3-cur;left=Q}}return s};
  const S0=sched(false),S1=sched(true);
  const tim=(s,upto,o={})=>{
    const cur=upto>0?s[upto-1]:0;
    return[B('rail',0,0,1.6,N*.9+.4,.2,2,'',{c:'dark'}),
      s.slice(0,upto).map((p,i)=>B('g'+i,-4.95+i*.9,.2,1.6,.86,.7,1.7,'P'+p,{c:'p'+p,fs:.4,flat:1,in:1})),
      o.irq&&Array.from({length:Math.floor(upto/Q)},(_u,k)=>[L('ti'+k,[[-5.4+(k+1)*Q*.9,.15,3.8],[-5.4+(k+1)*Q*.9,.15,2.8]],{c:'bad',th:.07}),T('tt'+k,-5.4+(k+1)*Q*.9,.2,4.6,_('kesme','irq'),{c:'bad',fs:.34})]),
      P('pc',-3.4,-3,3.4,3,_('İşlemci','Processor')),M('cpu','cpu',-3.4,.45,-3,{label:cur?'P'+cur:'CPU',c:cur?'p'+cur:null,hot:!!cur}),
      M('clock','clk',1,0,-3,{s:1.6,hot:o.irq,t:(upto%Q)/Q}),T('cl',1,1.5,-3,o.on?_('zamanlayıcı: ','timer: ')+Q:_('zamanlayıcı kapalı','timer off'),{pill:1,c:o.on?'accent':'muted'}),
      B('p2w',5,0,-3,2.2,.8,1.8,_('P2 bekliyor','P2 waiting'),{c:'p2',hot:cur===2,fs:.34,flat:1})]};

  /* 5: iki kutu */
  const IT=[['add',0],[_('saati ayarla','set timer'),1],['load / store',0],['halt',1],[_('G/Ç komutu','I/O instruction'),1],['syscall',0]];
  const sort=n=>{
    const cnt=[0,0];
    return[P('L',-4,-1.6,5.6,4.6,_('Her modda çalışır','Runs in either mode')),P('R',4,-1.6,5.6,4.6,_('Yalnız çekirdek modunda','Kernel mode only'),{hot:n===IT.length}),
      IT.map(([s,p],i)=>{const done=i<n,j=done?cnt[p]++:0;return B('i'+i,done?(p?4:-4):-6+i*2.4,done?.45:0,done?-3+j*1.35:3.6,done?3.4:2.2,.5,done?1.1:1.4,s,{c:p?'kern':'usr',hot:i===n-1,fs:done?.4:.3,flat:1,in:1})})]};

  return{id:'modlar',goal:_('Donanım, bir programın tüm makineyi ele geçirmesini nasıl engeller?','How does the hardware stop one program from taking over the whole machine?'),steps:[
   {t:_('İki mod, bir bit','Two modes, one bit'),cam:[32,48],key:2,body:[
     _('Her program her komutu çalıştırabilseydi tek bir hata bütün makineyi durdurabilirdi. İşlemci bunun için iki mod tanır: **kullanıcı modu** ve **çekirdek modu**.','If any program could run any instruction, a single bug could stop the whole machine. So the processor has two modes: **user mode** and **kernel mode**.'),
     _('Hangi modda olunduğunu **mod biti** gösterir: 1 kullanıcı, 0 çekirdek. Buna **çift modlu çalışma** (dual-mode operation) denir.','The **mode bit** records the current mode: 1 for user, 0 for kernel. This is called **dual-mode operation**.')],
    frames:[F(_('Uygulama kullanıcı modunda çalışıyor, bit 1.','The application runs in user mode, so the bit is 1.'),mode(1,'u')),
     F(_('Ayrıcalıklı bir işi doğrudan denerse donanım izin vermez.','If it attempts privileged work directly, the hardware refuses.'),mode(1,'u',{bad:1,path:[[-1.6,.9,3.6],[2.4,.9,.4]]})),
     F(_('Doğru yol sistem çağrısıdır: bit 0 olur, çekirdek devreye girer.','The proper way is a system call: the bit becomes 0 and the kernel takes over.'),mode(0,'k',{open:1,gate:_('sistem çağrısı','system call'),path:IN})),
     F(_('Çekirdek ayrıcalıklı işi uygulama adına yapar.','The kernel does the privileged work on the application’s behalf.'),mode(0,'k',{priv:1,path:[[-1.1,.8,-3.8],[1.7,.8,-3.8]]})),
     F(_('İş bitince bit yeniden 1 olur ve uygulamaya dönülür.','When the work is done the bit returns to 1 and the application resumes.'),mode(1,'u',{open:1,path:OUT}))]},
   {t:_('Ayrıcalıklı komutlar','Privileged instructions'),cam:[14,40],key:3,body:[
     _('Makinenin bütününü etkileyen komutlar **ayrıcalıklı**dır: G/Ç yapmak, kesmeleri kapatmak, zamanlayıcıyı ya da sayfa tablosunu değiştirmek gibi.','Instructions that affect the whole machine are **privileged**: doing I/O, disabling interrupts, or changing the timer or the page table.'),
     _('Kullanıcı modunda denenirse komut çalışmaz; donanım tuzak üretir ve denetim çekirdeğe geçer. Çekirdek genellikle süreci sonlandırır.','Attempted in user mode, the instruction does not execute; the hardware traps and control passes to the kernel, which usually terminates the process.')],
    frames:[F(_('add sıradan bir komut: kullanıcı modunda doğrudan çalışır.','add is an ordinary instruction and runs directly in user mode.'),run(0,1,{say:_('çalıştı','executed'),ok:1})),
     F(_('load da izin verilen bellek alanında serbesttir.','load is also free to use, within the memory the process is allowed.'),run(1,1,{say:_('çalıştı','executed'),ok:1})),
     F(_('Program kesmeleri kapatmayı deniyor.','The program tries to disable interrupts.'),run(3,1,{say:_('ayrıcalıklı!','privileged!')})),
     F(_('Donanım komutu durdurur ve çekirdeğe tuzak atar.','The hardware stops the instruction and traps to the kernel.'),run(3,2,{say:_('tuzak','trap')})),
     F(_('Sayfa tablosunu değiştirmeye kalkmak da aynı sonu verir.','Trying to change the page table ends the same way.'),run(4,2,{say:_('tuzak','trap')}))]},
   {t:_('Çekirdeğe giriş yolları','The ways into the kernel'),cam:[10,46],key:3,body:[
     _('Çekirdek moduna yalnız üç olayla geçilir: **sistem çağrısı**, **donanım kesmesi** ve **istisna**. Üçünde de biti donanım 0 yapar.','Kernel mode is entered only through three events: a **system call**, a **hardware interrupt** or an **exception**. In each the hardware sets the bit to 0.'),
     _('Nereye atlanacağını program seçemez; adres, çekirdeğin açılışta hazırladığı tablodan gelir. Bit ile adres birlikte değiştiği için kullanıcı kodu çekirdek yetkisiyle çalışamaz.','The program cannot choose where to jump; the address comes from a table the kernel set up at boot. Bit and address change together, so user code never runs with kernel privilege.')],
    frames:[F(_('Üç kaynak da aynı donanım mekanizmasına varır.','All three sources lead to the same hardware mechanism.'),door(-1,{ph:0})),
     F(_('Sistem çağrısı: programın bilerek yaptığı giriş.','A system call: an entry the program makes on purpose.'),door(0,{ph:1})),
     F(_('Donanım biti 0 yapar, dönüş adresini saklar, tabloya bakar.','The hardware sets the bit to 0, saves the return address and consults the table.'),door(0,{ph:2})),
     F(_('İşlemci çekirdeğin belirlediği işleyiciye atlar.','The CPU jumps to the handler the kernel chose.'),door(0,{ph:3})),
     F(_('Aygıt kesmesi de aynı kapıdan, kendi girişiyle geçer.','A device interrupt uses the same door with its own table entry.'),door(1,{ph:3})),
     F(_('İstisna da öyle: hatalı komut çekirdeği çağırır.','So does an exception: the faulty instruction brings in the kernel.'),door(2,{ph:3}))]},
   {t:_('Zamanlayıcı','The timer'),cam:[16,38],key:4,body:[
     _('Sonsuz döngüdeki bir program sistem çağrısı yapmazsa çekirdek nasıl geri döner? Çekirdek, programa geçmeden önce donanım **zamanlayıcısını** (timer) kurar.','If a program loops for ever without making a system call, how does the kernel get back? Before switching to it, the kernel sets the hardware **timer**.'),
     _('Süre dolunca kesme gelir ve denetim çekirdeğe döner. Zamanlayıcıyı ayarlamak ayrıcalıklıdır; yoksa program süreyi kendisi uzatabilirdi.','When the time runs out an interrupt returns control to the kernel. Setting the timer is privileged; otherwise a program could extend its own time.')],
    frames:[F(_('Zamanlayıcı yok. P1 sonsuz döngüde.','No timer. P1 is in an endless loop.'),tim(S0,3)),
     F(_(N+' birim sonra hâlâ P1. P2 hiç çalışamadı.','After '+N+' units it is still P1. P2 has never run.'),tim(S0,N)),
     F(_('Zamanlayıcı '+Q+' birime kurulur ve P1 başlar.','The timer is set to '+Q+' units and P1 starts.'),tim(S1,2,{on:1})),
     F(_('Süre doldu: kesme gelir, çekirdek sırayı P2’ye verir.','Time is up: an interrupt fires and the kernel gives P2 the turn.'),tim(S1,Q+1,{on:1,irq:1})),
     F(_('P1 döngüde olsa da '+N+' birimde P2 '+S1.filter(p=>p===2).length+' birim çalıştı.','Though P1 loops, P2 got '+S1.filter(p=>p===2).length+' of the '+N+' units.'),tim(S1,N,{on:1,irq:1}))]},
   {t:_('Hangisi ayrıcalıklı?','Which ones are privileged?'),cam:[14,44],body:[
     _('Ölçüt şu: komut başka programları ya da makinenin denetimini etkileyebiliyorsa ayrıcalıklıdır. Yalnız kendi verisinde işlem yapıyorsa değildir.','The test: an instruction is privileged if it can affect other programs or control of the machine. If it only works on the program’s own data, it is not.'),
     _('Sık yapılan hata: **syscall** komutu ayrıcalıklı değildir. Kullanıcı modunda çalışmak zorundadır, çünkü işi çekirdeğe geçmektir.','A common mistake: the **syscall** instruction is not privileged. It has to work in user mode, because its job is to enter the kernel.')],
    frames:[F(_('Altı komut ayıklanacak.','Six instructions to sort.'),sort(0)),
     F(_('add yalnız kendi yazmaçlarında çalışır: serbest.','add only works on the program’s own registers: unrestricted.'),sort(1)),
     F(_('Zamanlayıcıyı ayarlamak ayrıcalıklıdır.','Setting the timer is privileged.'),sort(2)),
     F(_('load/store serbest; halt işlemciyi durdurduğu için ayrıcalıklı.','load/store are unrestricted; halt is privileged since it stops the processor.'),sort(4)),
     F(_('G/Ç komutu ayrıcalıklı, syscall ise herkese açık.','The I/O instruction is privileged, while syscall is open to all.'),sort(6))]}],
  quiz:{q:_('Aşağıdakilerden hangisi ayrıcalıklı bir komut olmalıdır?','Which of these must be a privileged instruction?'),
   a:[_('Sistem çağrısı komutu','The system call instruction'),_('Zamanlayıcıyı ayarlamak','Setting the timer'),_('İki yazmacı toplamak','Adding two registers')],ok:1,
   why:_('Program zamanlayıcıyı değiştirebilseydi işlemciyi hiç bırakmayabilirdi. Sistem çağrısı komutu ise kullanıcı modundan çalışmalıdır.','A program that could change the timer might never give up the CPU. The system call instruction, on the other hand, must work from user mode.')}};
});
