lesson(()=>{
  /* 1: katman kulesi ve üç aygıt */
  const kat=(at,o={})=>{
    const X=[-3.6,0,3.6],D=[_('Disk\nsürücüsü','Disk\ndriver'),_('Klavye\nsürücüsü','Keyboard\ndriver'),_('Ağ kartı\nsürücüsü','Network\ndriver')],kd=['disk','keys','nic'];
    return[B('app',0,0,-6.4,5,3.7,1.3,_('Uygulama\nread, write','Application\nread, write'),{c:'usr',face:'front',hot:at===0,flat:1,fs:.46}),
      B('sub',0,0,-4,10.6,2,1.3,_('Çekirdek G/Ç alt sistemi: tek tip arayüz','Kernel I/O subsystem: one uniform interface'),{c:'kern',face:'front',hot:at===1,flat:1,fs:.4}),
      X.map((x,i)=>B('dr'+i,x,0,-1.6,3.2,1.2,1.3,D[i],{c:'p5',face:'front',hot:at===2&&i===o.i,flat:1,fs:.36})),
      X.map((x,i)=>B('ct'+i,x,0,.8,3.2,.55,1.3,_('denetleyici','controller'),{c:'hw',hot:at===3&&i===o.i,flat:1,fs:.36})),
      X.map((x,i)=>[P('pf'+i,x,3.9,2.8,2.4,[_('Disk','Disk'),_('Klavye','Keyboard'),_('Ağ','Network')][i]),M(kd[i],'dv'+i,x,.45,3.9,{hot:at===4&&i===o.i})]),
      o.pk&&K('tok',o.pk[0],o.pk[1],o.pk[2])]};

  /* 2: blok, karakter, ağ */
  const tur=(o={})=>{
    const bn=o.blk??-1,n=o.chr??0,pk=o.net??0;
    return[P('pb',-6,0,4.2,5,_('Blok aygıtı','Block device'),{hot:o.on===0}),
      Array.from({length:12},(_x,i)=>B('b'+i,-7.2+(i%3)*1.2,.45,-1.5+Math.floor(i/3)*1.05,1,.4,.85,String(i),{c:'p3',hot:i===bn,mono:1,fs:.34})),
      P('pc',0,0,4.2,5,_('Karakter aygıtı','Character device'),{hot:o.on===1}),M('keys','kb',0,.45,-1.2),
      ['m','e','r','h'].map((c,i)=>i<n&&B('c'+i,-1.35+i*.9,.45,1.1,.75,.4,.75,c,{c:'p4',hot:i===n-1,mono:1,fs:.4})),
      P('pn',6,0,4.2,5,_('Ağ aygıtı','Network device'),{hot:o.on===2}),M('nic','nc',6,.45,-1.4,{hot:o.on===2}),
      [0,1,2].map(i=>i<pk&&B('p'+i,6,.45,.35+i*.8,3.4,.45,.72,'datagram '+(i+1),{c:'p1',hot:i===pk-1,flat:1,fs:.44}))]};

  /* 3: çift tampon */
  const tampon=(a,b,o={})=>{
    const buf=(id,z,v,nm,hot)=>[P('pl'+id,0,z,5.2,2,nm,{hot}),[0,1,2,3].map(i=>B(id+i,-1.8+i*1.2,.45,z,1,.6,1.2,'',{c:'p4',ghost:i>=v,hot:hot&&i<v}))];
    return[P('pn',-6.4,0,2.8,3,_('Ağ (yavaş)','Network (slow)')),M('nic','nc',-6.4,.45,0,{s:1.2,hot:o.net}),
      buf('A',-1.8,a,_('Tampon 1','Buffer 1'),o.hot===1),buf('B',1.8,b,_('Tampon 2','Buffer 2'),o.hot===2),
      P('pd',6.4,0,2.8,3,'Disk'),M('disk','dk',6.4,.45,0,{hot:o.disk}),
      o.net&&L('in',[[-4.9,.3,0],[-2.8,.3,o.net===1?-1.8:1.8]],{c:'accent',flow:1,th:.09}),
      o.disk&&L('out',[[2.8,.3,o.disk===1?-1.8:1.8],[4.9,.3,0]],{c:'p5',flow:1,th:.09})]};

  /* 4: spooling */
  const spool=(q,pr,o={})=>{
    const col_=['p1','p2','p3'],nm=['P1','P2','P3'];
    return[[0,1,2].map(i=>M('app','ap'+i,-6.4,0,-3+i*3,{label:nm[i],c:col_[i],hot:o.gen===i})),
      P('ps',-.6,0,5.6,3.4,_('Diskte spool dizini','Spool directory on disk')),
      q.map((j,s)=>M('doc','j'+j,.9-s*1.5,.45,0,{label:nm[j],c:col_[j],s:1.1})),
      P('pp',6,0,3.4,3.4,_('Yazıcı','Printer')),B('prn',6,.45,-.5,2.4,.9,1.6,_('yazıcı','printer'),{c:'hw',hot:pr!=null,flat:1,fs:.36}),
      pr!=null&&M('doc','j'+pr,6,.45,1.1,{label:nm[pr],c:col_[pr],s:1.1}),
      o.gen!=null&&L('in',[[-5.4,.3,-3+o.gen*3],[-3.5,.3,0]],{c:col_[o.gen],flow:1,th:.09}),
      pr!=null&&L('out',[[2.4,.3,0],[4.1,.3,0]],{c:col_[pr],flow:1,th:.09})]};

  /* 5: üç çağrı biçimi: zaman şeritleri */
  const kip=(k)=>{
    const lane=(id,z,ad,seg,show)=>{let x=-5.2;return[T('t'+id,-7.2,.6,z,ad,{pill:1,fs:.34}),seg.map(([s,w,c],i)=>{const cx=x+w/2;x+=w+.08;return B(id+i,cx,0,z,w,.55,1.5,show?s:'',{c,ghost:!show,hot:show&&c==='accent',flat:1,fs:.32})})]};
    const wait=_('bekliyor','waiting'),work=_('çalışır','works'),rd='read';
    return[lane('a',-3,_('Engelleyen','Blocking'),[[rd,1.6,'accent'],[wait,6,'hw'],[work,3,'p3']],k>=1),
      lane('b',0,_('Engellemeyen','Non-blocking'),[[rd,1.6,'accent'],[work,2.6,'p3'],[rd,1.6,'accent'],[work,2.6,'p3'],[rd,1.6,'accent']],k>=2),
      lane('c',3,_('Eşzamansız','Asynchronous'),[[_('iste','submit'),1.6,'accent'],[work,6,'p3'],[_('bildirim','notice'),2.4,'p4']],k>=3),
      B('dev',-5.2+1.68+3,0,5.6,6,.4,1,_('aygıt veriyi hazırlıyor','device is preparing the data'),{c:'p5',flat:1,fs:.34})]};

  return{id:'io-altsistemi',goal:_('Birbirine benzemeyen yüzlerce aygıt, uygulamaya nasıl aynı arayüzle sunulur?','How are hundreds of unlike devices offered to applications through one interface?'),
  steps:[
   {t:_('Sürücü katmanı','The driver layer'),cam:[28,38],body:[
     _('**Aygıt sürücüsü**, belirli bir denetleyicinin yazmaçlarını ve komutlarını bilen çekirdek modülüdür.','A **device driver** is a kernel module that knows the registers and commands of one particular controller.'),
     _('Üstündeki **G/Ç alt sistemi** her sürücüden aynı işlevleri bekler. Yeni aygıt için çekirdeğin geri kalanı değişmez, yalnız sürücü yazılır.','The **I/O subsystem** above expects the same functions from every driver. Supporting a new device means writing a driver, not changing the rest of the kernel.')],
    frames:[F(_('Katmanlar: uygulama, G/Ç alt sistemi, sürücüler, denetleyiciler, aygıtlar.','The layers: application, I/O subsystem, drivers, controllers, devices.'),kat(-1)),
     F(_('Uygulama aygıtın markasını bilmeden write çağırır.','The application calls write without knowing the make of the device.'),kat(0,{pk:[0,3.8,-6.4]})),
     F(_('Alt sistem isteği doğru sürücüye yönlendirir.','The subsystem routes the request to the right driver.'),kat(1,{pk:[-3.6,2.1,-4]})),
     F(_('Disk sürücüsü isteği bu denetleyicinin komutlarına çevirir.','The disk driver translates it into commands for this controller.'),kat(2,{i:0,pk:[-3.6,1.3,-1.6]})),
     F(_('Denetleyici komutu alır ve aygıtı çalıştırır.','The controller takes the command and runs the device.'),kat(3,{i:0,pk:[-3.6,.65,.8]})),
     F(_('İstek aygıta ulaştı.','The request has reached the device.'),kat(4,{i:0,pk:[-3.6,1.9,3.9]}))]},
   {t:_('Blok, karakter, ağ','Block, character, network'),body:[
     _('**Blok aygıtı** sabit boyutlu, numaralı bloklar sunar; istenen bloğa atlanabilir (disk). **Karakter aygıtı** bayt akışıdır ve sırayla tüketilir (klavye, seri port).','A **block device** offers numbered fixed-size blocks and can jump to any of them (disk). A **character device** is a byte stream consumed in order (keyboard, serial port).'),
     _('**Ağ aygıtları** için çoğu sistem ayrı bir arayüz kullanır: **soket**. Akış soketi (TCP) sınırsız bir bayt akışı, datagram soketi (UDP) ayrı datagramlar taşır; ikisinde de “3. bloğu oku” denmez.','Most systems give **network devices** their own interface, the **socket**. A stream socket (TCP) carries a byte stream with no message boundaries, a datagram socket (UDP) separate datagrams; neither asks for “block 3”.')],
    frames:[F(_('Üç aile, üç farklı kullanım biçimi.','Three families with three styles of use.'),tur()),
     F(_('Diskten doğrudan 7 numaralı blok istenir.','Block 7 is requested from the disk directly.'),tur({on:0,blk:7})),
     F(_('Ardından 2 numaralı blok: sıra zorunlu değil.','Then block 2: no particular order is required.'),tur({on:0,blk:2})),
     F(_('Klavye baytları yazıldığı sırada verir.','The keyboard delivers bytes in the order they were typed.'),tur({on:1,blk:2,chr:2})),
     F(_('Geriye atlamak yok; akış ilerler.','There is no skipping back; the stream moves on.'),tur({on:1,blk:2,chr:4})),
     F(_('Datagram soketinde her alma tek bir datagram verir; akış soketi bayt akışıdır.','A datagram socket returns one datagram per receive; a stream socket gives bytes.'),tur({on:2,blk:2,chr:4,net:3}))]},
   {t:_('Tamponlama','Buffering'),key:3,body:[
     _('**Tampon**, aktarılan verinin geçici olarak beklediği bellek alanıdır. Hız farkını ve parça boyutu farkını karşılar.','A **buffer** is memory where data waits while being transferred. It absorbs differences in speed and in transfer size.'),
     _('**Çift tamponlama**da biri dolarken öteki boşaltılır; yavaş gelen akış disk yazımı yüzünden durmaz.','With **double buffering** one buffer fills while the other empties, so a slow incoming stream is not stalled by the disk write.')],
    frames:[F(_('Ağdan gelen veri 1. tampona dolmaya başlar.','Data from the network starts filling buffer 1.'),tampon(2,0,{net:1,hot:1})),
     F(_('1. tampon doldu.','Buffer 1 is full.'),tampon(4,0,{net:1,hot:1})),
     F(_('Roller değişir: ağ 2. tampona yazar, 1. tampon diske gider.','Roles swap: the network fills buffer 2 while buffer 1 goes to disk.'),tampon(4,1,{net:2,disk:1,hot:2})),
     F(_('İki iş aynı anda ilerliyor.','Both jobs progress at the same time.'),tampon(1,3,{net:2,disk:1,hot:2})),
     F(_('1. tampon boşaldı, 2. tampon doldu: yine yer değiştirirler.','Buffer 1 is empty and buffer 2 is full: they swap again.'),tampon(1,4,{net:1,disk:2,hot:1}))]},
   {t:_('Önbellek ve spooling','Caching and spooling'),body:[
     _('**Önbellek**, asıl yeri başka olan verinin hızlı bir kopyasıdır. Tampon ise verinin tek kopyasını taşıyor olabilir.','A **cache** holds a fast copy of data whose home is elsewhere. A buffer may hold the only copy of the data.'),
     _('**Spooling**, aynı anda tek iş yapabilen aygıtın (yazıcı) çıktılarını diskte sıraya dizer. Böylece sayfalar birbirine karışmaz ve süreçler beklemez.','**Spooling** queues on disk the output for a device that can serve one job at a time, such as a printer. Pages never get mixed and processes need not wait.')],
    frames:[F(_('Üç süreç de yazdırmak istiyor, yazıcı bir tane.','Three processes want to print and there is one printer.'),spool([],null)),
     F(_('P1 çıktısını yazıcıya değil, diskteki spool dosyasına yazar.','P1 writes its output to a spool file on disk, not to the printer.'),spool([0],null,{gen:0})),
     F(_('P2 ve P3 de kendi dosyalarını bırakıp işlerine devam eder.','P2 and P3 drop off their own files and carry on.'),spool([0,1,2],null,{gen:2})),
     F(_('Spooler sıradaki dosyayı yazıcıya gönderir: önce P1.','The spooler sends the next file to the printer: P1 first.'),spool([1,2],0)),
     F(_('P1 bitince P2 başlar. Çıktılar hiç karışmaz.','When P1 is done P2 starts. The outputs never mix.'),spool([2],1))]},
   {t:_('Engelleyen, engellemeyen, eşzamansız','Blocking, non-blocking, asynchronous'),cam:[20,48],body:[
     _('**Engelleyen** çağrıda süreç veri gelene kadar uyur. **Engellemeyen** çağrı hemen döner ve o anda ne varsa onu verir; hiç veri yoksa bunu bildirir.','A **blocking** call puts the process to sleep until data arrives. A **non-blocking** call returns at once with whatever is there, or reports that nothing is.'),
     _('**Eşzamansız** çağrı işi başlatıp döner; tamamlanınca sinyal, geri çağırım ya da olayla haber gelir. Sık hata: engellemeyen ile eşzamansızı aynı sanmak.','An **asynchronous** call starts the operation and returns; completion is reported later by a signal, callback or event. Common mistake: treating it as the same as non-blocking.')],
    frames:[F(_('Aynı okuma, üç farklı bekleme biçimi.','The same read, three ways of waiting.'),kip(0)),
     F(_('Engelleyen: read dönene kadar süreç hiçbir şey yapamaz.','Blocking: the process can do nothing until read returns.'),kip(1)),
     F(_('Engellemeyen: read hemen döner; süreç arada iş yapıp yeniden sorar.','Non-blocking: read returns at once; the process works and asks again.'),kip(2)),
     F(_('Eşzamansız: istek bir kez verilir, bitiş bildirimi sonradan gelir.','Asynchronous: the request is made once and completion is announced later.'),kip(3))]}],
  quiz:{q:_('İki süreç aynı yazıcıya aynı anda çıktı yolluyor. Sayfaların karışmasını ne önler?','Two processes send output to one printer at once. What keeps their pages from mixing?'),
   a:[_('Çift tamponlama','Double buffering'),'Spooling',_('Engellemeyen G/Ç','Non-blocking I/O')],ok:1,
   why:_('Spooler her işi ayrı dosyada toplar ve yazıcıya dosyaları tek tek gönderir.','The spooler collects each job in its own file and sends the files to the printer one at a time.')}};
});
