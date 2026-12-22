lesson(()=>{
  /* 1: güç ve firmware */
  const fw=o=>[B('pcb',0,0,0,12,.22,7.4,'',{c:'hw',r:.3}),
    B('pwr',-5,.22,2.6,1.3,.5,1.3,_('güç','power'),{c:o.on?'ok':'idle',hot:o.on,fs:.36,flat:1,in:1}),
    M('cpu','cpu',-1.6,.22,0,{label:'CPU',hot:o.cpu}),
    B('rom',-4.6,.22,-2.2,2.2,.6,1.6,_('firmware\n(flash)','firmware\n(flash)'),{c:'p4',hot:o.rom,fs:.36,flat:1,in:1}),
    M('ram','ram1',2.6,.22,-2.4,{hot:o.ram}),M('ram','ram2',2.6,.22,-1.7,{hot:o.ram}),T('rt',2.6,2,-2.4,o.ramt||_('RAM boş','RAM empty')),
    M('disk','dsk',4.6,.22,1.4,{hot:o.disk}),T('dt',4.6,2.2,1.4,_('disk','disk')),
    M('keys','ky',.8,.22,2.6,{hot:o.kb}),
    o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09}),
    o.say&&T('say',-1.6,2.6,0,o.say,{pill:1,c:'accent',fs:.42})];

  /* 2: BIOS ve UEFI. Disk bir şerit, iki ayrı düzen */
  const disks=o=>{
    const u=o.uefi;
    return[B('fwb',-6,0,-3,2.6,1,1.8,u?'UEFI':'BIOS',{c:'p4',hot:o.on==='fw',fs:.6,flat:1}),
      P('pm',4.4,-3,4.4,2.4,'RAM'),o.load&&B('ld',4.4,.45,-3,3,.6,1.4,_('önyükleyici','boot loader'),{c:'p5',hot:1,fs:.38,flat:1,in:1}),
      B('dk',0,0,1.6,15,.2,2.2,'',{c:'dark'}),T('dl',-6.2,.8,3.5,u?_('disk (GPT)','disk (GPT)'):_('disk (MBR)','disk (MBR)'),{pill:1}),
      u?[B('s0',-6,.2,1.6,2,.7,1.8,_('GPT\ntablosu','GPT\ntable'),{c:'idle',fs:.34,flat:1,hot:o.on==='tbl',in:1}),
         B('s1',-2.8,.2,1.6,3.8,.9,1.8,_('EFI sistem bölümü\nloader.efi','EFI system partition\nloader.efi'),{c:'p5',fs:.34,flat:1,hot:o.on==='esp',in:1}),
         B('s2',2.8,.2,1.6,6.8,.7,1.8,_('işletim sistemi bölümü','operating system partition'),{c:'kern',fs:.38,flat:1,in:1})]
       :[B('s0',-6,.2,1.6,2,.9,1.8,'MBR\n512 B',{c:'p5',fs:.36,flat:1,hot:o.on==='mbr',in:1}),
         B('s1',-3.6,.2,1.6,2.2,.7,1.8,_('önyükleyici\ndevamı','loader\nrest'),{c:'p5',fs:.3,flat:1,hot:o.on==='stage',in:1}),
         B('s2',2.2,.2,1.6,8.6,.7,1.8,_('işletim sistemi bölümü','operating system partition'),{c:'kern',fs:.38,flat:1,in:1})],
      o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09}),
      o.say&&T('say',0,2.8,-2,o.say,{pill:1,c:'accent',fs:.42})]};

  /* 3: diskten belleğe */
  const load=(n,o={})=>{
    const IT=[['ldr',_('önyükleyici','boot loader'),'p5'],['krn',_('çekirdek','kernel'),'kern'],['ird','initramfs','p3']];
    const Z=i=>-2.6+i*1.7;
    return[P('pd',-5,0,4.4,7.4,'Disk'),P('pm',4,0,4.4,7.4,'RAM'),
      IT.map(([id,s,c],i)=>[B('d'+id,-5,.45,Z(i),3.2,.8,1.3,s,{c,fs:.42,flat:1,in:1}),i<n&&B(id,4,.45,Z(i),3.2,.8,1.3,s,{c,hot:o.hi===i,fs:.42,flat:1,in:1})]),
      B('root',-5,.45,Z(3),3.2,.8,1.3,_('kök dosya\nsistemi','root file\nsystem'),{c:'p4',hot:o.root,fs:.38,flat:1,in:1}),
      o.root&&L('mr',[[-2.6,.8,Z(3)],[0,.8,Z(3)],[0,.8,-3.4]],{c:'p4',flow:1,th:.09}),
      o.path>=0&&L('mv',[[-2.6,.8,-2.6+o.path*1.7],[1.6,.8,-2.6+o.path*1.7]],{c:'accent',flow:1,th:.09}),
      M('cpu','cpu',-.4,0,-4.8,{label:'CPU',hot:o.cpu}),
      o.say&&T('say',-.4,2,-4.8,o.say,{pill:1,c:'accent',fs:.42})]};

  /* 4: süreç ağacı */
  const SV=[[_('günlük','logging'),'p1'],[_('ağ','network'),'p2'],[_('ses','audio'),'p3'],[_('oturum\nyöneticisi','login\nmanager'),'p4']];
  const tree=(n,o={})=>[B('k',0,0,-4,4,1,1.8,_('çekirdek','kernel'),{c:'kern',hot:o.hi==='k',fs:.5,flat:1}),
    n>0&&[B('init',0,0,-.8,4.4,1,1.8,'systemd (PID 1)',{c:'p5',hot:o.hi==='i',fs:.42,flat:1}),L('e0',[[0,.4,-3],[0,.4,-1.8]],{c:'accent',th:.08})],
    SV.map(([s,c],i)=>{const x=-5.1+i*3.4;return n>1&&(n>2||i<3)&&[B('s'+i,x,0,3,2.6,.9,1.8,s,{c,hot:o.hi==='s'||o.hi===i,fs:.42,flat:1}),L('e'+(i+1),[[x*.3,.4,.2],[x,.4,2]],{c:o.hi==='s'?'accent':'muted',flow:o.hi==='s',th:.07})]}),
    o.say&&T('say',5,1.8,-2.4,o.say,{pill:1,c:'accent',fs:.42})];

  /* 5: zincir */
  const CH=[['firmware','p4'],[_('önyükleyici','boot loader'),'p5'],[_('çekirdek','kernel'),'kern'],['init\nsystemd','p3'],[_('servisler','services'),'p1'],[_('oturum','session'),'usr']];
  const chain=(i,o={})=>[CH.map(([s,c],k)=>{const x=-6.5+k*2.6;return[B('st'+k,x,0,k*.25-.6,2.3,.5+k*.32,2.2,s,{c,hot:k===i,fs:.34,flat:1,in:1})]}),
    K('tk',-6.5+i*2.6,1.5+i*.32,i*.25-1.5,''),
    P('pu',5.2,5,4.6,2.4,_('Kullanıcı','User')),M('screen','scr',4.2,.45,5,{label:o.scr||'',hot:i===5}),M('keys','ky',6.3,.45,5.4,{hot:i===5})];

  return{id:'acilis',goal:_('Güç düğmesine bastıktan sonra işletim sistemi belleğe nasıl gelir ve kim kimi başlatır?','After you press the power button, how does the OS get into memory, and who starts whom?'),steps:[
   {t:_('Güç ve firmware','Power and firmware'),cam:[30,42],body:[
     _('Güç geldiğinde RAM boştur ve işletim sistemi diskte durur. İşlemci sabit bir adresten, anakarttaki kalıcı yongada duran **firmware** kodunu çalıştırmaya başlar.','At power-on the RAM is empty and the OS is still on disk. The CPU starts at a fixed address, running the **firmware** held in a non-volatile chip on the motherboard.'),
     _('Firmware önce donanımı sınar ve hazırlar (**POST**), sonra hangi aygıttan açılacağına bakar.','The firmware first tests and initialises the hardware (**POST**), then decides which device to boot from.')],
    frames:[F(_('Bilgisayar kapalı: RAM boş, işletim sistemi diskte.','The computer is off: RAM is empty and the OS is on disk.'),fw({})),
     F(_('Güç düğmesine basılır; işlemci sıfırlanmış durumda başlar.','The power button is pressed and the CPU starts from its reset state.'),fw({on:1,cpu:1,say:_('uyan','wake up')})),
     F(_('İlk komutlar firmware yongasından gelir.','The first instructions come from the firmware chip.'),fw({on:1,cpu:1,rom:1,path:[[-4.6,.9,-1.3],[-2.9,.9,-.3]]})),
     F(_('POST: bellek ve temel aygıtlar sınanır.','POST: memory and essential devices are tested.'),fw({on:1,cpu:1,ram:1,kb:1,say:'POST',ramt:_('sınanıyor','testing'),path:[[-.4,.8,-.6],[1.3,.8,-2]]})),
     F(_('Sırada önyükleme aygıtını seçmek var: genellikle disk.','Next comes choosing the boot device, usually the disk.'),fw({on:1,cpu:1,disk:1,say:_('nereden açayım?','boot from where?'),path:[[-.4,.8,.3],[3.8,.8,1.3]]}))]},
   {t:_('BIOS ve UEFI','BIOS and UEFI'),cam:[14,46],key:4,body:[
     _('Eski **BIOS** diskin ilk sektörünü (**MBR**, 512 bayt) belleğe yükleyip çalıştırır. Bu alan çok küçük olduğu için önyükleyici birkaç aşamada gelir.','The older **BIOS** loads the first sector of the disk (the **MBR**, 512 bytes) and runs it. It is so small that the boot loader has to arrive in stages.'),
     _('**UEFI** dosya sistemini okuyabilir: EFI sistem bölümündeki bir dosyayı yükler. **Güvenli önyükleme** (Secure Boot) açıksa dosyanın imzası da doğrulanır.','**UEFI** can read a file system: it loads a file from the EFI system partition. With **Secure Boot** on, it also verifies that file’s signature.')],
    frames:[F(_('BIOS yolu: diskin ilk 512 baytı okunur.','The BIOS route: the first 512 bytes of the disk are read.'),disks({on:'mbr',path:[[-6,1.3,.6],[-6,1.3,-2]],say:'MBR'})),
     F(_('O küçük kod, önyükleyicinin devamını bulup yükler.','That tiny code finds and loads the rest of the boot loader.'),disks({on:'stage',load:1,path:[[-3.6,1.2,.6],[2.2,1.2,-2.6]],say:_('aşama 2','stage 2')})),
     F(_('UEFI yolu: önce bölüm tablosu (GPT) okunur.','The UEFI route: first the partition table (GPT) is read.'),disks({uefi:1,on:'tbl',path:[[-6,1.3,.6],[-6,1.3,-2]],say:'GPT'})),
     F(_('EFI sistem bölümünde önyükleyici dosyası bulunur.','The boot loader file is found on the EFI system partition.'),disks({uefi:1,on:'esp',say:'loader.efi'})),
     F(_('Dosya doğrudan RAM’e yüklenir ve çalıştırılır.','The file is loaded straight into RAM and executed.'),disks({uefi:1,on:'esp',load:1,path:[[-2,1.3,.6],[2.2,1.3,-2.6]],say:_('çalıştır','execute')}))]},
   {t:_('Önyükleyici ve çekirdek','Boot loader and kernel'),cam:[26,40],key:3,body:[
     _('**Önyükleyici** (boot loader, örneğin GRUB) çekirdek imajını ve çoğunlukla **initramfs** denen küçük geçici dosya sistemini belleğe alır, sonra denetimi çekirdeğe verir.','The **boot loader** (GRUB, for example) brings the kernel image, and usually a small temporary file system called the **initramfs**, into memory, then hands control to the kernel.'),
     _('Çekirdek belleği, kesme tablosunu, zamanlayıcıyı ve sürücüleri hazırlar. initramfs, asıl kök dosya sistemine ulaşmak için gereken sürücüleri sağlar.','The kernel sets up memory, the interrupt table, the timer and drivers. The initramfs supplies the drivers needed to reach the real root file system.')],
    frames:[F(_('Önyükleyici RAM’de; çekirdek hâlâ diskte.','The boot loader is in RAM and the kernel is still on disk.'),load(1,{hi:0,cpu:1,path:-1,say:_('menü','menu')})),
     F(_('Çekirdek imajı belleğe kopyalanır.','The kernel image is copied into memory.'),load(2,{hi:1,path:1,cpu:1,say:_('yükle','load')})),
     F(_('initramfs de yüklenir.','The initramfs is loaded as well.'),load(3,{hi:2,path:2,cpu:1,say:_('yükle','load')})),
     F(_('Denetim çekirdeğe geçer; önyükleyicinin işi biter.','Control passes to the kernel and the boot loader is done.'),load(3,{hi:1,cpu:1,path:-1,say:_('çekirdek çalışıyor','kernel running')})),
     F(_('Çekirdek sürücüleri açar ve kök dosya sistemini bağlar.','The kernel starts drivers and mounts the root file system.'),load(3,{hi:1,cpu:1,root:1,path:-1,say:_('kök hazır','root mounted')}))]},
   {t:_('İlk süreç: init','The first process: init'),cam:[20,44],key:3,body:[
     _('Çekirdek hazır olunca ilk kullanıcı sürecini başlatır. Bu sürecin kimliği (PID) 1’dir; çoğu Linux dağıtımında adı **systemd**’dir.','Once ready, the kernel starts the first user process. Its process ID (PID) is 1, and on most Linux distributions it is **systemd**.'),
     _('init, arka plan hizmetlerini (**daemon**) bağımlılık sırasına göre, mümkün olanları aynı anda başlatır. Sahipsiz kalan süreçleri devralmak da onun işidir.','init starts the background services (**daemons**) in dependency order, in parallel where possible. It also adopts processes whose parent has exited.')],
    frames:[F(_('Yalnız çekirdek çalışıyor.','Only the kernel is running.'),tree(0,{hi:'k'})),
     F(_('Çekirdek PID 1’i yaratır. Sonrası kullanıcı modunda sürer.','The kernel creates PID 1. From here on, work continues in user mode.'),tree(1,{hi:'i',say:'PID 1'})),
     F(_('systemd bağımsız hizmetleri birlikte başlatır.','systemd starts independent services together.'),tree(2,{hi:'s',say:_('paralel','in parallel')})),
     F(_('Oturum yöneticisi, ihtiyaç duyduğu hizmetlerden sonra gelir.','The login manager comes after the services it depends on.'),tree(3,{hi:3,say:_('sırayla','in order')}))]},
   {t:_('Oturum ve bütün zincir','Login and the whole chain'),cam:[14,36],body:[
     _('Giriş ekranında kimliğin doğrulanır, sana ait bir **oturum** açılır ve kabuk ya da masaüstü başlar. Bundan sonra açtığın programlar bu oturumun süreçleridir.','At the login screen your identity is checked, a **session** is opened for you and a shell or desktop starts. The programs you open afterwards are processes of that session.'),
     _('Sınav için sıra: firmware, önyükleyici, çekirdek, init, hizmetler, oturum. Her halka bir sonrakini belleğe getirir ya da başlatır.','The order to remember: firmware, boot loader, kernel, init, services, session. Each link loads or starts the next one.')],
    frames:[F(_('Firmware donanımı hazırlar, önyükleyiciyi çalıştırır.','The firmware prepares the hardware and runs the boot loader.'),chain(0)),
     F(_('Önyükleyici çekirdeği belleğe getirir.','The boot loader brings the kernel into memory.'),chain(1)),
     F(_('Çekirdek donanımı devralır ve init’i başlatır.','The kernel takes over the hardware and starts init.'),chain(2)),
     F(_('init hizmetleri ayağa kaldırır.','init brings up the services.'),chain(4)),
     F(_('Giriş ekranı gelir; parolan doğrulanınca oturum açılır.','The login screen appears, and once your password checks out, a session opens.'),chain(5,{scr:_('giriş','login')}))]}],
  quiz:{q:_('Önyükleme sırasında PID 1 sürecini kim başlatır?','During boot, who starts the process with PID 1?'),
   a:[_('Firmware','The firmware'),_('Çekirdek','The kernel'),_('Oturum yöneticisi','The login manager')],ok:1,
   why:_('Çekirdek kendini hazırladıktan sonra ilk kullanıcı süreci olan init’i yaratır; diğer süreçler ondan türer.','After setting itself up, the kernel creates init, the first user process; the others descend from it.')}};
});
