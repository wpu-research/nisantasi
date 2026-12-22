lesson(()=>{
  const KOMUT=4096;
  /* 1: işlemci, veri yolu, denetleyici yazmaçları, aygıt */
  const ctl=(o={})=>{
    const R=[['st',_('Durum','Status'),o.st??'busy=0',-1.15,-1.05,'p2'],['cm',_('Komut','Command'),o.cm??'-',1.15,-1.05,'p4'],['di',_('Veri giriş','Data in'),o.di??'-',-1.15,1.05,'p3'],['dt',_('Veri çıkış','Data out'),o.dt??'-',1.15,1.05,'p5']];
    return[P('pc',-6.2,0,3,3.4,_('İşlemci','Processor')),M('cpu','cpu',-6.2,.45,0,{label:'CPU',hot:o.cpu}),
      P('pk',0,0,5.2,4.8,_('Aygıt denetleyicisi','Device controller')),
      R.map(([id,n,v,x,z,c])=>B(id,x,.45,z,2,.4,1.7,n+'\n'+v,{c,hot:o.hot===id,flat:1,fs:.36})),
      P('pd',5.8,0,2.8,3,_('Aygıt','Device')),M('screen','dev',5.8,.45,0,{hot:o.hot==='dev',label:o.scr||''}),
      L('bus',[[-4.6,.25,0],[-2.7,.25,0]],{plain:1,c:o.bus?'accent':'dark',flow:o.bus,back:o.back,th:.11}),
      L('dl',[[2.7,.25,0],[4.3,.25,0]],{plain:1,c:o.out?'accent':'dark',flow:o.out,th:.09}),
      o.pk&&K('tok',o.pk[0],1.15,o.pk[1],o.pk[2])]};

  /* 2: iki adres alanı */
  const adres=(o={})=>{
    const mm=o.mm, seg=mm?['RAM','RAM','RAM',_('Aygıt\nyazmacı','Device\nregister'),'ROM']:['RAM','RAM','RAM','RAM','ROM'];
    return[M('cpu','cpu',-7,.3,0,{label:'CPU',hot:o.cpu}),
      T('mt',0,1.5,-3.4,_('Bellek adres alanı','Memory address space'),{pill:1}),
      seg.map((s,i)=>B('m'+i,-3.6+i*1.9,0,-2,1.75,.6,1.8,s,{c:mm&&i===3?'p4':i===4?'hw':'p3',hot:o.mhit===i,fs:.34})),
      !mm&&[B('pt0',-.6,0,2.4,1.75,.6,1.8,_('port\n0x3F8','port\n0x3F8'),{c:'p4',hot:o.phit,mono:1,fs:.34}),B('pt1',1.3,0,2.4,1.75,.6,1.8,'port\n0x3F9',{c:'p4',mono:1,fs:.34}),B('pt2',3.2,0,2.4,1.75,.6,1.8,'…',{c:'hw'}),
        T('pt',2.2,.1,5,_('Ayrı G/Ç port alanı','Separate I/O port space'),{pill:1})],
      P('pd',7.4,0,2.6,3,_('Seri port','Serial port')),B('dr',7.4,.45,0,1.8,.7,1.8,_('yazmaç','register'),{c:'p4',hot:o.dev,fs:.34}),
      o.ins&&T('ins',-7,2.3,0,o.ins,{pill:1,c:'accent',mono:1}),
      o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09}),
      o.pk&&K('tok',o.pk[0],o.pk[1],o.pk[2],"'A'")]};

  /* 3: yoklama */
  const poll=(n,busy,o={})=>[...ctl({cpu:o.cpu,st:'busy='+busy,cm:o.cm,dt:o.dt,hot:o.hot,bus:o.bus,back:o.back,out:o.out,scr:o.scr,pk:o.pk}),
    B('cnt',-6.2,.0,3.6,2.8,.4,1.4,_('boş okuma: ','wasted reads: ')+n,{c:n?'bad':'ok',hot:n>0,flat:1,fs:.34})];

  /* 4: kesme: CPU zaman çizelgesi */
  const irq=(k,o={})=>{
    const seg=[[_('A: komutu ver','A: issue'),1.8,'p1'],[_('B süreci çalışır','process B runs'),4.4,'p2'],[_('işleyici','handler'),1.6,'kern'],[_('A sürer','A resumes'),2.4,'p1']];
    let x=-5.4;
    return[T('lc',-7.4,.7,0,'CPU',{pill:1}),T('ld',-7.4,.7,3,_('Aygıt','Device'),{pill:1}),
      seg.map(([s,w,c],i)=>{const cx=x+w/2;x+=w+.08;return B('s'+i,cx,0,0,w,.6,1.6,i<k?s:'',{c,hot:i===k-1,ghost:i>=k,flat:1,fs:.34})}),
      B('io',-5.4+1.88+2.2,0,3,4.4,.45,1.2,k<2?'':_('aktarım yapıyor','transferring'),{c:'p5',hot:o.io,ghost:k<2,flat:1,fs:.34}),
      o.irq&&L('ir',[[1.1,.6,2.4],[1.1,.6,1]],{c:'bad',flow:1,th:.09}),o.irq&&T('it',2.6,.5,2.6,_('kesme','interrupt'),{c:'bad',pill:1}),
      P('pd',0,-4,3,2.6,_('Aygıt denetleyicisi','Device controller')),M('disk','dsk',0,.45,-4,{hot:o.io})]};

  /* 5: DMA */
  const dma=(o={})=>{
    const n=o.done||0;
    return[P('pc',-5.6,-2.6,3.2,3,_('İşlemci','Processor')),M('cpu','cpu',-5.6,.45,-2.6,{label:'CPU',hot:o.cpu}),
      P('pm',5,-2.6,5,3,_('Ana bellek','Main memory')),
      [0,1,2,3].map(i=>B('mb'+i,3.35+i*1.1,.45,-2.6,1,.5,1.8,i<n?'1 KiB':'',{c:'p3',hot:i===n-1,ghost:i>=n,flat:1,fs:.3})),
      P('pa',-5.6,3,3.4,3,_('DMA denetleyicisi','DMA controller')),
      B('dr',-5.6,.45,3,2.6,.5,2.2,o.reg||_('hedef: -\nsayaç: -','dest: -\ncount: -'),{c:'p4',hot:o.dmaHot,mono:1,flat:1,fs:.34}),
      P('pd',5,3,3,3,'Disk'),M('disk','dsk',5,.45,3,{hot:o.disk}),
      L('b1',[[-3.9,.25,-2.6],[-1,.25,-2.6],[-1,.25,3],[-3.8,.25,3]],{plain:1,c:o.prog?'accent':'line',flow:o.prog,th:.09}),
      L('b2',[[3.4,.25,3],[1,.25,3],[1,.25,-2.6],[2.4,.25,-2.6]],{c:o.xfer?'accent':'line',plain:!o.xfer,flow:o.xfer,th:.09}),
      o.irq&&L('ir',[[-6.9,1.4,1.4],[-6.9,1.4,-1.2]],{c:'bad',flow:1,th:.09}),o.irq&&T('it',-8.6,1.2,.4,_('tek kesme','one interrupt'),{c:'bad',pill:1}),
      o.busy&&T('bz',-8.3,1,-2.6,o.busy,{pill:1,c:'ok'})]};

  return{id:'aygitlarla-konusmak',goal:_('İşlemci bir aygıta nasıl emir verir ve işin bittiğini nasıl öğrenir?','How does the CPU give a device orders, and how does it learn the work is done?'),
  steps:[
   {t:_('Denetleyicinin yazmaçları','The controller registers'),body:[
     _('İşlemci aygıtın motoruna ya da ekranına doğrudan dokunmaz. Aygıtın **denetleyicisi** ile konuşur ve onun birkaç yazmacını okuyup yazar.','The CPU never touches a device’s motor or panel directly. It talks to the **device controller** by reading and writing a few registers.'),
     _('Tipik dörtlü: **durum** (meşgul mü, hata var mı), **komut** (ne yapılacak), **veri giriş** (aygıttan gelen), **veri çıkış** (aygıta giden).','The usual four are **status** (busy? error?), **command** (what to do), **data in** (from the device) and **data out** (to the device).')],
    frames:[F(_('Denetleyicide dört yazmaç var; aygıtı denetleyici yönetir.','The controller has four registers, and it is the controller that drives the device.'),ctl()),
     F(_('İşlemci önce durum yazmacını okur: aygıt boşta mı?','The CPU first reads the status register: is the device idle?'),ctl({cpu:1,hot:'st',bus:1,back:1,pk:[-1.15,-1.05,'?']})),
     F(_('Göndereceği baytı veri çıkış yazmacına yazar.','It writes the byte to send into the data-out register.'),ctl({cpu:1,hot:'dt',dt:"'A'",bus:1,pk:[1.15,1.05,'A']})),
     F(_('Komut yazmacına “yaz” komutunu koyar ve işi denetleyiciye bırakır.','It puts “write” in the command register and leaves the job to the controller.'),ctl({cpu:1,hot:'cm',cm:'write',dt:"'A'",bus:1,pk:[1.15,-1.05,'W']})),
     F(_('Denetleyici meşgul bitini kaldırır ve baytı aygıta sürer.','The controller raises the busy bit and drives the byte to the device.'),ctl({hot:'dev',st:'busy=1',cm:'write',dt:"'A'",out:1,scr:'A',pk:[3.5,0,'A']}))]},
   {t:_('Port mu, bellek adresi mi?','A port or a memory address?'),body:[
     _('**Port eşlemeli G/Ç** yazmaçları ayrı bir adres alanına koyar ve özel komutlarla (x86’da in ve out) erişir.','**Port-mapped I/O** puts the registers in a separate address space, reached with special instructions (in and out on x86).'),
     _('**Bellek eşlemeli G/Ç** yazmaçları bellek adres alanının bir parçasına yerleştirir; sıradan yükle ve sakla komutları yeter. Sık hata: bu adresleri RAM sanmak.','**Memory-mapped I/O** places the registers in part of the memory address space, so ordinary loads and stores work. Common mistake: thinking those addresses are RAM.')],
    frames:[F(_('Port eşlemeli düzen: bellek ayrı, port numaraları ayrı.','Port-mapped layout: memory on one side, port numbers on the other.'),adres()),
     F(_('Port numarası DX’e konur, out baytı o porta yazar; bellek işe karışmaz.','The port number goes into DX and out writes the byte there; memory is not involved.'),adres({cpu:1,phit:1,ins:'mov dx, 0x3F8\nout dx, al',path:[[-5.6,.4,.4],[-2,.4,2.4]],pk:[-.6,1.2,2.4]})),
     F(_('Bayt porttan seri port yazmacına ulaşır.','The byte travels from the port to the serial port register.'),adres({phit:1,dev:1,path:[[.4,.9,2.4],[6.3,.9,.4]],pk:[7.4,1.6,0]})),
     F(_('Bellek eşlemeli düzen: adres alanının bir dilimi aygıta ayrılmış.','Memory-mapped layout: one slice of the address space belongs to the device.'),adres({mm:1})),
     F(_('Sıradan bir sakla komutu o adrese yazınca değer aygıta gider.','An ordinary store to that address sends the value to the device.'),adres({mm:1,cpu:1,mhit:3,ins:'mov [adr], al',path:[[-5.6,.9,-.4],[1.4,.9,-1.6]],pk:[2.1,1.3,-2]})),
     F(_('Veri RAM’e yazılmadı: adres çözümleme onu aygıta yöneltti.','Nothing went into RAM: address decoding routed it to the device.'),adres({mm:1,mhit:3,dev:1,path:[[2.9,.9,-1.6],[6.3,.9,-.2]],pk:[7.4,1.6,0]}))]},
   {t:_('Yoklama: “bitti mi?”','Polling: “are you done?”'),body:[
     _('**Yoklama** (polling), işlemcinin meşgul biti sıfırlanana kadar durum yazmacını tekrar tekrar okumasıdır.','**Polling** means the CPU reads the status register again and again until the busy bit clears.'),
     _('Aygıt çok hızlıysa ucuzdur. Yavaş aygıtta işlemci boşa döner; buna **meşgul bekleme** denir.','It is cheap when the device is very fast. With a slow device the CPU spins uselessly, which is called **busy waiting**.')],
    frames:[F(_('Aygıt önceki işle meşgul: busy=1.','The device is busy with earlier work: busy=1.'),poll(0,1,{hot:'st'})),
     F(_('İşlemci durumu okur, hâlâ meşgul. Boşa giden birinci okuma.','The CPU reads the status: still busy. First wasted read.'),poll(1,1,{cpu:1,hot:'st',bus:1,back:1,pk:[-4,0,'?']})),
     F(_('Yine okur, yine meşgul.','It reads again and it is still busy.'),poll(2,1,{cpu:1,hot:'st',bus:1,back:1,pk:[-1.15,-1.05,'?']})),
     F(_('Üçüncü kez: bu sırada başka hiçbir iş yapılmıyor.','A third time, and no other work gets done meanwhile.'),poll(3,1,{cpu:1,hot:'st',bus:1,back:1,pk:[-4,0,'?']})),
     F(_('busy=0 oldu. Döngüden çıkılır, bayt ve komut yazılır.','busy=0 at last. The loop ends and the byte and command are written.'),poll(3,0,{cpu:1,hot:'dt',dt:"'A'",cm:'write',bus:1,pk:[1.15,1.05,'A']}))]},
   {t:_('Kesme: “bitince haber ver”','Interrupt: “tell me when done”'),key:2,body:[
     _('**Kesmeli G/Ç**’de işlemci komutu verip başka bir sürece geçer. Aygıt işi bitirince kesme hattına sinyal verir ve işleyici çalışır.','With **interrupt-driven I/O** the CPU issues the command and switches to another process. When the device finishes it raises an interrupt and a handler runs.'),
     _('Kesmenin de maliyeti vardır: durum saklama ve işleyici. Çok hızlı aygıtlarda yoklama daha ucuz olabilir.','Interrupts are not free: state must be saved and a handler run. For very fast devices polling can be cheaper.')],
    frames:[F(_('A süreci okuma komutunu verir.','Process A issues the read command.'),irq(1)),
     F(_('A beklemeye alınır; işlemci B sürecini çalıştırırken aygıt aktarır.','A is put to sleep; the CPU runs process B while the device transfers.'),irq(2,{io:1})),
     F(_('Aygıt bitirdi: kesme gelir, işleyici A’yı uyandırır.','The device is done: the interrupt arrives and the handler wakes A.'),irq(3,{irq:1})),
     F(_('Zamanlayıcı sırayı verince A kaldığı yerden sürer.','When the scheduler picks it, A continues where it left off.'),irq(4))]},
   {t:_('DMA: taşımayı devret','DMA: hand off the copying'),body:[
     _('Veriyi işlemci bayt bayt taşısaydı '+KOMUT+' baytlık bir blok için '+KOMUT+' aktarım yapardı. Her bayta bir kesme düşerse '+KOMUT+' kesme demektir.','If the CPU moved the data byte by byte, a '+KOMUT+'-byte block would take '+KOMUT+' transfers. With one interrupt per byte that is '+KOMUT+' interrupts.'),
     _('**DMA** (doğrudan bellek erişimi) denetleyicisine hedef adres ve sayaç verilir. Veriyi o taşır, işlemci yalnız sonda bir kesme alır.','A **DMA** (direct memory access) controller is given a destination and a count. It moves the data and the CPU gets just one interrupt at the end.')],
    frames:[F(_('İşlemci DMA’ya hedef adresi ve '+KOMUT+' baytlık sayacı yazar.','The CPU gives the DMA controller the destination and a count of '+KOMUT+' bytes.'),dma({cpu:1,prog:1,dmaHot:1,reg:_('hedef: 0x8000\nsayaç: ','dest: 0x8000\ncount: ')+KOMUT})),
     F(_('Sonra başka işe döner. Aktarım diskten belleğe doğrudan akar.','Then it turns to other work. The data flows from disk into memory directly.'),dma({xfer:1,disk:1,done:1,busy:_('başka süreç','other process'),reg:_('hedef: 0x8400\nsayaç: ','dest: 0x8400\ncount: ')+(KOMUT-1024)})),
     F(_('Hedef adres ilerler, sayaç azalır.','The destination advances and the count goes down.'),dma({xfer:1,disk:1,done:2,busy:_('başka süreç','other process'),reg:_('hedef: 0x8800\nsayaç: ','dest: 0x8800\ncount: ')+(KOMUT-2048)})),
     F(_('Sayaç sıfırlandı: blok bütünüyle bellekte.','The count reached zero: the whole block is in memory.'),dma({done:4,disk:1,dmaHot:1,busy:_('başka süreç','other process'),reg:_('hedef: 0x9000\nsayaç: ','dest: 0x9000\ncount: ')+0})),
     F(_(KOMUT+' bayt için işlemciye yalnız 1 kesme geldi.','For '+KOMUT+' bytes the CPU received only 1 interrupt.'),dma({done:4,irq:1,cpu:1,reg:_('hedef: 0x9000\nsayaç: ','dest: 0x9000\ncount: ')+0}))]}],
  quiz:{q:_('4096 baytlık bir blok DMA ile okunuyor. İşlemcinin payına ne düşer?','A 4096-byte block is read using DMA. What is left for the CPU to do?'),
   a:[_('Her baytı kendisi belleğe kopyalamak','Copy every byte into memory itself'),_('DMA’yı kurmak ve sondaki kesmeyi işlemek','Set up the DMA and handle the final interrupt'),_('Aktarım bitene kadar durumu yoklamak','Poll the status until the transfer ends')],ok:1,
   why:_('DMA veriyi belleğe kendisi taşır; işlemci başta adres ve sayacı verir, sonda tek kesmeyle haber alır.','The DMA controller moves the data itself; the CPU supplies address and count at the start and is notified once at the end.')}};
});
