lesson(()=>{
  /* 1: monolitik. Hepsi tek çekirdek alanında */
  const MP=[[_('zamanlayıcı','scheduler'),'p1',-3.4,-1.6],[_('bellek','memory'),'p2',0,-1.6],[_('dosya\nsistemi','file\nsystem'),'p3',3.4,-1.6],[_('ağ','network'),'p5',-1.7,.8],[_('sürücüler','drivers'),'p4',1.7,.8]];
  const mono=(o={})=>[P('U',0,5,11,2.4,_('Kullanıcı modu','User mode')),M('app','ap',0,.45,4.8,{s:1.4,hot:o.hi===-1}),
    P('K',0,-.4,11,5,_('Çekirdek modu: tek program','Kernel mode: one program'),{hot:!!o.crash}),
    MP.map(([s,c,x,z],i)=>B('m'+i,x,.45,z,2.8,.8,1.7,s,{c:o.crash?'bad':c,face:'front',hot:o.hi===i||!!o.crash,fs:.42,flat:1,in:1})),
    o.path&&L('mv',o.path,{c:o.bad?'bad':'accent',flow:1,th:.09}),
    o.say&&T('say',0,3,-1,o.say,{pill:1,c:o.bad?'bad':'accent',fs:.46})];

  /* 2: katmanlı */
  const LY=[[_('0: donanım','0: hardware'),'hw'],[_('1: zamanlama','1: scheduling'),'p1'],[_('2: bellek','2: memory'),'p2'],[_('3: G/Ç','3: I/O'),'p4'],[_('4: dosya sistemi','4: file system'),'p3'],[_('5: kullanıcı programları','5: user programs'),'usr']];
  const layers=(h,o={})=>[LY.map(([s,c],i)=>B('ly'+i,0,i*.85,0,8-i*.7,.85,5-i*.5,s,{c:o.ok>i?'ok':c,face:'front',hot:i===h,flat:1,fs:.4})),
    o.at!==undefined&&K('tk',4.4-o.at*.35,o.at*.85+.4,2.4-o.at*.2,''),
    o.say&&T('say',-6,3,1,o.say,{pill:1,c:o.bad?'bad':'accent',fs:.44}),
    o.no&&[L('jump',[[4.6,4.4,1],[5.6,3,1.4],[4.8,1.2,1.8]],{c:'bad',th:.08}),T('nx',6,3.4,1.4,_('yasak','not allowed'),{pill:1,c:'bad'})]];

  /* 3: mikroçekirdek */
  const NODE=[[_('uygulama','app'),'usr',-5.4],[_('dosya\nsunucusu','file\nserver'),'p3',-1.8],[_('disk\nsürücüsü','disk\ndriver'),'p4',1.8],[_('ağ\nsunucusu','network\nserver'),'p5',5.4]];
  const hop=(a,b)=>[[NODE[a][2],.9,1.6],[NODE[a][2],.9,-1.9],[NODE[b][2],.9,-1.9],[NODE[b][2],.9,1.6]];
  const micro=(o={})=>[P('U',0,2.6,14.6,3,_('Kullanıcı modu','User mode')),P('K',0,-3,14.6,3.4,'',{hot:!!o.k}),T('kt',0,.7,-4.6,_('Mikroçekirdek: ileti, zamanlama, adres alanı','Microkernel: messages, scheduling, address spaces'),{fs:.46}),
    NODE.map(([s,c],i)=>B('n'+i,NODE[i][2],.45,2.4,2.8,o.dead===i?.3:.9,1.8,o.dead===i?_('çöktü','crashed'):s,{c:o.dead===i?'bad':c,face:o.dead===i?'top':'front',hot:o.hi===i||o.dead===i,fs:.4,flat:1,in:1})),
    o.hop&&L('mv',hop(o.hop[0],o.hop[1]),{c:o.back?'ok':'accent',flow:1,th:.09}),
    o.env!==undefined&&K('env',o.env<0?0:NODE[o.env][2],1.7,o.env<0?-1.9:2.4,''),
    o.say&&T('say',0,3.2,-.4,o.say,{pill:1,c:o.bad?'bad':'accent',fs:.46})];

  /* 4: modüler ve hibrit */
  const MD=[[_('USB\nsürücüsü','USB\ndriver'),'p4'],[_('dosya\nsistemi','file\nsystem'),'p3'],[_('ağ\nprotokolü','network\nprotocol'),'p5']];
  const modu=(in_,o={})=>[P('K',0,-1,8,4.4,_('Çekirdek modu','Kernel mode'),{hot:!!o.hot}),
    B('core',0,.45,-2,6.6,.8,1.6,_('temel çekirdek','core kernel'),{c:'kern',fs:.5,flat:1,in:1,hot:o.core}),
    P('store',0,5,11,2.4,_('Diskteki modüller','Modules on disk')),
    MD.map(([s,c],i)=>{const on=in_.includes(i);return B('md'+i,on?-2.3+i*2.3:-3.4+i*3.4,.45,on?0:5,2,.8,1.5,s,{c,hot:o.hi===i,fs:.38,flat:1,in:1})}),
    [0,1,2].map(i=>B('slot'+i,-2.3+i*2.3,.45,0,2.1,.1,1.6,'',{c:'hw',ghost:1})),
    o.say&&T('say',0,3,-2,o.say,{pill:1,c:'accent',fs:.44})];
  const hyb=(o={})=>[P('U',0,4.4,12,2.4,_('Kullanıcı modu','User mode')),B('sub',-3,.45,4.2,3.6,.8,1.6,_('bazı alt\nsistemler','some\nsubsystems'),{c:'usr',fs:.4,flat:1,in:1}),M('app','ap',2.6,.45,4.2,{s:1.3}),
    P('K',0,-1,12,5.4,_('Çekirdek modu (hibrit)','Kernel mode (hybrid)'),{hot:1}),
    B('mk',0,.45,-2.2,10,.8,1.8,_('küçük temel: zamanlama, ileti','small base: scheduling, messages'),{c:'kern',fs:.46,flat:1,in:1,hot:o.hi===0}),
    [[_('dosya\nsistemi','file\nsystem'),'p3'],[_('sürücüler','drivers'),'p4'],[_('ağ','network'),'p5']].map(([s,c],i)=>B('h'+i,-3.4+i*3.4,.45,.2,2.8,.8,1.7,s,{c,fs:.42,flat:1,in:1,hot:o.hi===1})),
    o.say&&T('say',0,3,-2,o.say,{pill:1,c:'accent',fs:.44})];

  /* 5: sayım. Bir dosya okumanın adımları listeden hesaplanır */
  const CHAIN=[[0,1],[1,2],[2,1],[1,0]];
  const MONO_SW=2,msgs=CHAIN.length,MICRO_SW=msgs*2;
  const count=(n,o={})=>{
    const col=(id,x,v,show,c,lab)=>[B(id,x,0,0,2.4,show?.25+v*.55:.15,2,show?String(v):'',{c,ghost:!show,fs:.7,mono:1,flat:1,hot:o.hi===id}),T(id+'l',x,0,3.6,lab,{fs:.4})];
    return[col('a',-5.4,MONO_SW,n>0,'ok',_('monolitik:\nmod geçişi','monolithic:\nmode switches')),col('b',-1.8,0,n>0,'idle',_('monolitik:\nileti','monolithic:\nmessages')),
      col('c',1.8,msgs,n>1,'p4',_('mikro:\nileti','micro:\nmessages')),col('d',5.4,MICRO_SW,n>2,'bad',_('mikro:\nmod geçişi','micro:\nmode switches')),
      T('hd',0,6,0,_('Bir dosya okuma isteği','One file read request'),{pill:1}),
      o.say&&T('say',0,4.6,0,o.say,{pill:1,c:'accent',fs:.44,mono:1})]};

  return{id:'cekirdek-tasarimlari',goal:_('Çekirdeğin içine ne konmalı; bu karar hızı ve sağlamlığı nasıl etkiler?','What should go inside the kernel, and how does that choice affect speed and robustness?'),steps:[
   {t:_('Monolitik çekirdek','The monolithic kernel'),cam:[14,46],key:2,body:[
     _('**Monolitik çekirdekte** zamanlayıcı, bellek yönetimi, dosya sistemi ve sürücüler tek adres alanında, çekirdek modunda çalışır. Linux bu ailedendir.','In a **monolithic kernel** the scheduler, memory management, file systems and drivers run in one address space in kernel mode. Linux belongs to this family.'),
     _('Parçalar birbirini doğrudan işlev çağrısıyla kullandığı için hızlıdır. Bedeli: bir sürücüdeki hata bütün çekirdeği çökertebilir.','It is fast because the parts use each other through direct function calls. The price: a bug in one driver can bring down the whole kernel.')],
    frames:[F(_('Tek büyük program: bütün hizmetler çekirdeğin içinde.','One large program: every service lives inside the kernel.'),mono()),
     F(_('Uygulama tek sistem çağrısıyla dosya sistemine ulaşır.','One system call takes the application to the file system.'),mono({hi:2,path:[[0,1.6,4.4],[3.4,1.6,-1.6]]})),
     F(_('Dosya sistemi sürücüyü doğrudan işlev çağrısıyla kullanır.','The file system calls the driver directly, as a function.'),mono({hi:4,path:[[3.4,1.6,-1.6],[1.7,1.6,.8]],say:_('işlev çağrısı','function call')})),
     F(_('Sonuç aynı yoldan döner; arada ileti yok.','The result returns the same way, with no messages in between.'),mono({hi:-1,path:[[1.7,1.6,.8],[0,1.6,4.4]]})),
     F(_('Sürücüdeki bir hata bütün çekirdeği durdurabilir.','A bug in a driver can stop the whole kernel.'),mono({crash:1,bad:1,say:_('çökme','crash')}))]},
   {t:_('Katmanlı yapı','The layered structure'),cam:[30,24],key:2,body:[
     _('**Katmanlı yaklaşımda** sistem düzeylere bölünür; her katman yalnız altındaki katmanların hizmetlerini kullanır. En altta donanım vardır.','In the **layered approach** the system is split into levels, and each layer uses only the services of those below it. Hardware is at the bottom.'),
     _('Alttan başlayarak tek tek sınanabilir. Zorluk, katmanları doğru sıralamak ve her isteğin birçok katmandan geçmesinin getirdiği yüktür.','It can be tested one layer at a time from the bottom. The hard parts are ordering the layers and the cost of each request crossing many of them.')],
    frames:[F(_('Altı katman; her biri altındakine yaslanır.','Six layers, each resting on the one below.'),layers(-1)),
     F(_('Sınama alttan başlar: alt katman doğruysa üstü denenir.','Testing starts at the bottom: once a layer is right, the next is tried.'),layers(2,{ok:2,say:_('sırayla sına','test in order')})),
     F(_('Bir istek yukarıdan katman katman iner.','A request comes down from the top layer by layer.'),layers(4,{at:4})),
     F(_('Her geçiş küçük bir yük ekler.','Each crossing adds a little overhead.'),layers(1,{at:1,say:_('yük birikir','overhead adds up')})),
     F(_('Alt katman üsttekini çağıramaz; sıralamayı zorlaştıran bu.','A lower layer cannot call a higher one, which makes ordering hard.'),layers(2,{no:1}))]},
   {t:_('Mikroçekirdek','The microkernel'),cam:[10,46],key:2,body:[
     _('**Mikroçekirdek** yalnız vazgeçilmezleri çekirdek modunda tutar: ileti aktarımı, temel zamanlama ve adres alanı yönetimi. Dosya sistemi ve sürücüler kullanıcı modunda **sunucu** olarak çalışır.','A **microkernel** keeps only the essentials in kernel mode: message passing, basic scheduling and address space management. File systems and drivers run as user-mode **servers**.'),
     _('Bir sunucu çökerse yalnız o yeniden başlatılabilir; genişletmek ve taşımak kolaydır. Karşılığında parçalar arası her istek iletiyle gider. MINIX 3, QNX ve L4 örnektir.','A crashed server can be restarted on its own, and the system is easier to extend and port. In exchange, requests between parts travel as messages. MINIX 3, QNX and L4 are examples.')],
    frames:[F(_('Çekirdek küçük; hizmetler kullanıcı modunda ayrı süreçler.','The kernel is small; services are separate user-mode processes.'),micro({env:0})),
     F(_('Uygulama dosya sunucusuna ileti yollar; ileti çekirdekten geçer.','The app sends the file server a message, which passes through the kernel.'),micro({env:-1,hop:[0,1],k:1,say:_('ileti 1','message 1')})),
     F(_('Dosya sunucusu disk sürücüsüne ileti yollar.','The file server sends a message to the disk driver.'),micro({env:2,hop:[1,2],k:1,hi:2,say:_('ileti 2','message 2')})),
     F(_('Disk sürücüsünün yanıtı dosya sunucusuna döner.','The disk driver’s reply goes back to the file server.'),micro({env:1,hop:[2,1],k:1,hi:1,back:1,say:_('ileti 3','message 3')})),
     F(_('Dosya sunucusu veriyi uygulamaya yollar.','The file server sends the data to the application.'),micro({env:0,hop:[1,0],k:1,hi:0,back:1,say:_('ileti 4','message 4')})),
     F(_('Disk sürücüsü çökse de diğerleri çalışır; yalnız o yeniden başlatılır.','If the disk driver crashes, the rest keeps running; only it is restarted.'),micro({env:0,dead:2,bad:1,say:_('yalnız sürücü','driver only')}))]},
   {t:_('Modüler ve hibrit','Modular and hybrid'),cam:[14,44],key:2,body:[
     _('**Yüklenebilir çekirdek modülleri** ile kod, gerektiğinde çalışan çekirdeğe eklenir ve çıkarılır. Modül çekirdek modunda çalışır; iletiye gerek yoktur, ama hatası yine tehlikelidir.','With **loadable kernel modules**, code is added to and removed from a running kernel as needed. A module runs in kernel mode: no messages needed, but its bugs are still dangerous.'),
     _('Gerçek sistemler çoğunlukla **hibrit**tir: yaklaşımları karıştırır. Windows ve macOS çekirdekleri bu gruba sayılır; macOS’un çekirdeği Mach ile BSD parçalarını birleştirir.','Real systems are mostly **hybrid**, mixing approaches. The Windows and macOS kernels are usually placed here; the macOS kernel combines Mach and BSD parts.')],
    frames:[F(_('Temel çekirdek yüklü; modüller diskte bekliyor.','The core kernel is loaded and the modules wait on disk.'),modu([],{core:1})),
     F(_('USB aygıtı takıldı: sürücü modülü yüklenir.','A USB device is plugged in, so its driver module is loaded.'),modu([0],{hi:0,say:_('yükle','load')})),
     F(_('Gerektikçe başka modüller de eklenir.','More modules are added as they are needed.'),modu([0,1,2],{hot:1})),
     F(_('Kullanılmayan modül yeniden başlatmadan çıkarılır.','An unused module is removed without a reboot.'),modu([1,2],{hi:0,say:_('çıkar','unload')})),
     F(_('Hibrit: küçük temel var ama çoğu hizmet yine çekirdekte.','Hybrid: there is a small base, yet most services stay in the kernel.'),hyb({hi:1})),
     F(_('Bazı alt sistemler ise kullanıcı modunda tutulur.','Some subsystems, though, are kept in user mode.'),hyb({say:_('karışım','a mix')}))]},
   {t:_('Sayalım: ileti ve mod geçişi','Counting messages and mode switches'),cam:[8,20],body:[
     _('Monolitik çekirdekte dosya okumak bir sistem çağrısıdır: girişte ve dönüşte '+MONO_SW+' mod geçişi. Örnek mikroçekirdekte '+msgs+' ileti, her biri için çekirdeğe giriş ve çıkış olmak üzere '+MICRO_SW+' geçiş gerekir.','In a monolithic kernel a file read is one system call: '+MONO_SW+' mode switches, in and out. In our microkernel example it takes '+msgs+' messages and, with an entry and exit for each, '+MICRO_SW+' switches.'),
     _('Bu kaba bir sayımdır; iyi tasarlanmış mikroçekirdekler iletiyi birleştirip ucuzlatır. Sınavda ödünleşimi söyle: yalıtım ve sağlamlık karşısında ek yük.','This is a rough count; well-designed microkernels combine and cheapen messaging. In an exam, state the trade-off: isolation and robustness against overhead.')],
    frames:[F(_('Aynı istek, iki tasarım.','The same request, two designs.'),count(0)),
     F(_('Monolitik: '+MONO_SW+' mod geçişi, hiç ileti yok.','Monolithic: '+MONO_SW+' mode switches and no messages.'),count(1,{hi:'a'})),
     F(_('Mikroçekirdek: istek, sürücü isteği ve iki yanıt, '+msgs+' ileti.','Microkernel: the request, the driver request and two replies, '+msgs+' messages.'),count(2,{hi:'c'})),
     F(_('Her ileti '+2+' geçiş ister: toplam '+MICRO_SW+'.','Each message needs 2 switches: '+MICRO_SW+' in total.'),count(3,{hi:'d',say:msgs+' × 2 = '+MICRO_SW})),
     F(_('Bu sayımda '+MICRO_SW/MONO_SW+' kat fazla geçiş; karşılığı hata yalıtımı.','By this count '+MICRO_SW/MONO_SW+' times more switches, bought for fault isolation.'),count(3,{say:MICRO_SW+' / '+MONO_SW+' = '+MICRO_SW/MONO_SW}))]}],
  quiz:{q:_('Mikroçekirdekte disk sürücüsü neden çökse de sistem ayakta kalabilir?','Why can a microkernel system survive a crashing disk driver?'),
   a:[_('Sürücü hiç hata yapmaz','The driver never has bugs'),_('Sürücü kullanıcı modunda ayrı bir süreçtir','The driver is a separate process in user mode'),_('Sürücü donanımın içindedir','The driver lives inside the hardware')],ok:1,
   why:_('Ayrı adres alanında ve kullanıcı modunda çalıştığı için hatası çekirdeğin belleğine dokunamaz; süreç yeniden başlatılabilir.','Running in its own address space in user mode, its bug cannot touch kernel memory, and the process can be restarted.')}};
});
