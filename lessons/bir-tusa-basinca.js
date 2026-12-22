lesson(()=>{
  const OLD=_('merhab','pizz'),KEY='a',NEW=OLD+KEY;

  /* 1: tuştan denetleyiciye */
  const hw=(o={})=>[
    P('pk',-5.6,0,4.4,3.4,_('Klavye','Keyboard')),M('keys','kb',-5.6,.45,-.4,{s:1.6,hot:o.st===0}),
    B('key',-4.3,o.down?.6:1.2,1,1,.45,.9,KEY,{c:o.down?'accent':'idle',hot:o.down,mono:1,flat:1,fs:.6,in:1}),
    P('pc',0,0,4.2,3.4,_('Klavye denetleyicisi','Keyboard controller'),{hot:o.st===1}),
    B('buf',0,.45,0,2.8,.8,1.6,o.code?_('tampon: kod','buffer: code'):_('tampon: boş','buffer: empty'),{c:o.code?'p5':'idle',flat:1,face:'front',hot:o.st===2,fs:.4}),
    P('ph',6,0,4.2,3.4,_('USB ana denetleyici','USB host controller'),{hot:o.st===3}),
    B('hc',6,.45,0,2.6,.8,1.6,o.got?_('kod alındı','code received'):_('yokluyor','polling'),{c:o.got?'p5':'idle',flat:1,face:'front',fs:.4}),
    P('pu',6,-4.6,3.4,3,_('İşlemci','Processor')),M('cpu','cpu',6,.45,-4.6,{label:'CPU',hot:o.irq}),
    o.sig&&L('a',[[-3.3,.9,0],[-2,.9,0]],{c:'accent',flow:1,th:.09}),
    o.poll&&L('b',[[2,.9,0],[4,.9,0]],{c:'p5',flow:1,th:.09}),
    o.irq&&[L('c',[[7.3,.9,-1.6],[7.3,.9,-3.1]],{c:'bad',flow:1,th:.1}),T('it',9.6,.5,-2.6,_('kesme','interrupt'),{pill:1,c:'bad',fs:.48})],
    o.tok&&K('k',o.tok[0]+(o.irq?1.3:0),o.tok[1],o.tok[2],KEY,{c:'accent',rad:.36})];

  /* 2: kesme ve sürücü */
  const irq=(o={})=>[
    P('pu',-4.8,0,3.6,3.4,_('İşlemci','Processor')),M('cpu','cpu',-4.8,.45,0,{label:'CPU',hot:o.st===0||o.st===4}),
    B('run',-4.8,.45,3.2,3,.6,1.2,o.st>=1&&o.st<4?_('müzik: durdu','music: paused'):_('müzik çalışıyor','music running'),{c:o.st>=1&&o.st<4?'idle':'p3',flat:1,face:'front',fs:.38}),
    P('ps',-4.8,-4.2,3.6,2.6,_('Saklanan durum','Saved state')),B('sv',-4.8,.45,-4.2,2.4,.7,1.4,'PC, '+_('yazmaçlar','registers'),{c:'p4',flat:1,face:'front',ghost:!(o.st>=1&&o.st<4),fs:.36}),
    P('pv',.2,-4.2,3.8,2.6,_('Kesme vektörü','Interrupt vector')),
    [0,1,2].map(i=>B('v'+i,-.95+i*1.15,.45,-4.2,1,.5,1.4,'#'+(i+1),{c:'p5',mono:1,flat:1,hot:o.st===2&&i===1,fs:.42})),
    P('pd',1.2,0,4.4,3.4,_('Klavye sürücüsü','Keyboard driver'),{hot:o.st===3}),M('gear','gr',1.2,.45,0,{s:1.5,hot:o.st===3}),
    P('pq',6.8,0,3.6,3.4,_('Çekirdek kuyruğu','Kernel queue')),B('ev',6.8,.45,0,2.6,.7,1.4,o.q?_('olay: ','event: ')+KEY+_(' basıldı',' down'):_('boş','empty'),{c:o.q?'p5':'idle',ghost:!o.q,flat:1,face:'front',hot:o.st===3&&o.q,fs:.36}),
    o.st===0&&L('in',[[-4.8,.9,6],[-4.8,.9,4.2]],{c:'bad',flow:1,th:.1}),
    o.st===0&&T('irq',-2.4,1,5.4,_('kesme geldi','interrupt!'),{pill:1,c:'bad',fs:.46}),
    o.st===1&&L('s',[[-4.8,.9,-1.6],[-4.8,.9,-2.9]],{c:'p4',flow:1,th:.09}),
    o.st===2&&L('l',[[-3,.9,-1],[-.9,.9,-3.1]],{c:'p5',flow:1,th:.09}),
    o.st===3&&o.q&&L('q',[[3.4,.9,0],[5,.9,0]],{c:'accent',flow:1,th:.09}),
    o.st===4&&L('r',[[-4.8,.9,-2.9],[-4.8,.9,-1.6]],{c:'ok',flow:1,th:.09})];

  /* 3: olayın hedef pencereye ulaşması ve sürecin uyanması */
  const win=(o={})=>[
    P('pq',-6.4,0,3.4,3.4,_('Girdi alt sistemi','Input subsystem'),{hot:o.st===0}),B('ev',-6.4,.45,0,2.4,.7,1.6,_('olay: ','event: ')+KEY,{c:'p5',flat:1,face:'front',hot:o.st===0,fs:.42}),
    P('pw',-1.2,0,4,3.4,_('Pencere yöneticisi','Window manager'),{hot:o.st===1}),
    B('w1',-2.1,.45,-.2,1.6,1.4,.25,_('editör','editor'),{c:'p2',face:'front',flat:1,hot:o.focus,fs:.36}),B('w2',-.2,.45,-.2,1.6,1.4,.25,_('tarayıcı','browser'),{c:'p3',face:'front',flat:1,fs:.36}),
    o.focus&&T('fc',-2.1,2.6,-.2,_('odak','focus'),{pill:1,c:'accent',fs:.44}),
    P('pw8',4.4,-3,4,2.8,_('Bekleyenler','Waiting'),{hot:o.st===2}),P('pr',4.4,4,4,2.8,_('Hazır kuyruğu','Ready queue'),{hot:o.st===3}),
    M('app','ed',4.4,.45,o.ready?3.7:-3.3,{s:1.2,c:'p2',hot:o.st>=2}),T('edt',4.4,2.3,o.ready?3.7:-3.3,_('editör süreci','editor process'),{pill:1,c:'p2',fs:.44}),
    o.st===1&&L('a',[[-4.6,.9,0],[-3.3,.9,0]],{c:'accent',flow:1,th:.09}),
    o.st===2&&L('b',[[.9,.9,-.6],[2.3,.9,-2.6]],{c:'accent',flow:1,th:.09}),
    o.st===3&&L('c',[[6,.9,-1.6],[6,.9,2.6]],{c:'ok',flow:1,th:.1})];

  /* 4: zamanlayıcı ve editörün çalışması */
  const sch=(o={})=>[
    P('pr',-6,0,4,3.4,_('Hazır kuyruğu','Ready queue'),{hot:o.st===0}),
    P('pc',-.4,0,3.6,3.4,_('İşlemci','Processor')),M('cpu','cpu',-.4,.45,0,{label:'CPU',hot:o.run}),
    K('ed',o.run?-.4:-6.8,o.run?1.1:.45,o.run?0:.4,_('editör','editor'),{c:'p2',rad:.45}),
    K('mu',o.run?-6.8:-.4,o.run?.45:1.1,o.run?.4:0,_('müzik','music'),{c:'p3',rad:.45}),
    P('pm',6,0,5.6,3.4,_('Editörün belleği','Editor’s memory'),{hot:o.st===2}),
    B('txt',6,.45,0,4.6,.8,1.6,'"'+(o.ins?NEW:OLD)+'"',{c:o.ins?'ok':'p2',mono:1,flat:1,face:'front',hot:o.st===2,fs:.5}),
    o.run&&o.st>=2&&L('w',[[1.5,1,0],[3.1,1,0]],{c:'accent',flow:1,th:.09}),
    o.note&&T('nt',-.4,3.2,0,o.note,{pill:1,c:o.nc||'accent',fs:.46})];

  /* 5: ekrana çizim, süreler ve özet */
  const HZ=60,FR=(1000/HZ).toFixed(1),frT=FR.replace('.',_(',','.'));
  const draw=(o={})=>{
    const x=[-6.4,-2.2,2.2,6.4];
    return[P('p0',x[0],0,3.4,3.4,_('Editör penceresi','Editor window'),{hot:o.st===0}),B('s0',x[0],.45,0,2.6,1.2,.3,o.st>=0?NEW:OLD,{c:'p2',face:'front',flat:1,mono:1,hot:o.st===0,fs:.46}),
      P('p1',x[1],0,3.4,3.4,_('Bileştirici','Compositor'),{hot:o.st===1}),M('gear','gr',x[1],.45,0,{s:1.4,hot:o.st===1}),
      P('p2',x[2],0,3.4,3.4,_('GPU belleği','GPU memory'),{hot:o.st===2}),
      [0,1,2].map(i=>B('fb'+i,x[2],.45+i*.32,0,2.4,.28,1.8,'',{c:o.st>=2?'p5':'idle',flat:1,ghost:o.st<2})),
      P('p3',x[3],0,3.4,3.4,_('Ekran','Display'),{hot:o.st===3}),M('screen','scr',x[3],.45,0,{s:1.5,label:o.st===3?NEW:OLD,hot:o.st===3}),
      [0,1,2].map(i=>o.st===i&&L('a'+i,[[x[i]+1.5,i===1?.65:1.6,0],[x[i+1]-1.4,i===0?.65:1.6,0]],{c:'accent',flow:1,th:.09})),
      o.note&&T('nt',o.nx??0,3.6,0,o.note,{pill:1,c:'accent',fs:.46})];
  };
  const TM=[[_('klavye\nve USB','keyboard\nand USB'),'~1–10 ms',6],[_('kesme\nve sürücü','interrupt\nand driver'),'~10 µs',1],[_('uyandırma','wake-up'),'~10 µs–ms',3],[_('editör\nve çizim','editor\nand drawing'),'~1–10 ms',6],[_('ekran\nyenileme','screen\nrefresh'),'≤'+frT+' ms',6]];
  const road=(k,o={})=>[
    TM.map((s,i)=>{const x=-6.6+i*3.3;return[B('r'+i,x,0,0,2.7,.8,2,s[0],{c:'p'+(i+1),flat:1,hot:i<=k,fs:.44}),
      T('tm'+i,x,1.3,-1.9,o.ch?_('Bölüm ','Ch. ')+[6,'1, 6','2, 3','2, 5',6][i]:s[1],{pill:1,mono:!o.ch,c:i<=k?'accent':'muted',fs:.4})]}),
    L('ax',[[-7.8,.1,1.8],[7.8,.1,1.8]],{c:'line',th:.09}),
    K('tk',-6.6+k*3.3,.3,1.8,KEY,{rad:.34}),
    o.disk&&[P('pd',6.6,-6,3.4,2.8,_('Disk (Ctrl+S)','Disk (Ctrl+S)'),{hot:1}),M('disk','dsk',6.6,.45,-6,{hot:1}),
      L('sv',[[3.3,1,-.9],[3.3,1,-6],[5,1,-6]],{c:'p4',flow:1,th:.09}),T('svt',1,2.6,-6,_('dosya sistemi: Bölüm 7','file system: Ch. 7'),{pill:1,c:'p4',fs:.44})]];

  return{id:'bir-tusa-basinca',goal:_('Bir harfin tuştan ekrana gidişinde işletim sisteminin hangi parçaları çalışır?','Which parts of the operating system work as one letter travels from key to screen?'),
  steps:[
   {t:_('Tuştan denetleyiciye','From key to controller'),cam:[20,40],key:4,body:[
     _('Tuşa basınca klavyenin içindeki **denetleyici** hangi tuş olduğunu belirler ve bir **tarama kodunu** tamponuna koyar (Bölüm 6). Bu kod henüz bir harf değil, tuşun kimliğidir.','When a key goes down, the **controller** inside the keyboard works out which one and puts a **scan code** in its buffer (Chapter 6). The code is not a letter yet, just the identity of the key.'),
     _('USB klavye kendiliğinden kesme gönderemez. Bilgisayardaki USB ana denetleyicisi onu düzenli aralıklarla yoklar, veri gelince işlemciye kesme yollar.','A USB keyboard cannot interrupt the CPU by itself. The USB host controller in the computer polls it at regular intervals and raises an interrupt when data arrives.')],
    frames:[F(_('Editörde “merhab” yazılı; sırada “a” tuşu var.','The editor shows “pizz”; the “a” key comes next.'),hw({})),
     F(_('Tuş iner; klavye denetleyicisi bunu algılar.','The key goes down and the keyboard controller detects it.'),hw({down:1,sig:1,st:1,tok:[-2,1.4,0]})),
     F(_('Tarama kodu denetleyicinin tamponuna yazılır.','The scan code is written into the controller’s buffer.'),hw({down:1,code:1,st:2,tok:[0,1.7,0]})),
     F(_('USB ana denetleyicisi yoklar ve kodu alır.','The USB host controller polls and picks up the code.'),hw({down:1,poll:1,got:1,st:3,tok:[6,1.7,0]})),
     F(_('Ana denetleyici işlemciye kesme gönderir.','The host controller sends the CPU an interrupt.'),hw({got:1,irq:1,tok:[6,1.4,-2.2]}))]},
   {t:_('Kesme ve sürücü','Interrupt and driver'),cam:[16,40],key:3,body:[
     _('İşlemci çalışan komutu bitirir, durumu saklar, **kesme vektöründen** işleyicinin adresini bulur (Bölüm 1). Sistem bu sırada çekirdek modundadır.','The CPU finishes the current instruction, saves its state and finds the handler address in the **interrupt vector** (Chapter 1). It is now in kernel mode.'),
     _('**Sürücü** veriyi alır ve olayı kuyruğa koyar (Bölüm 6). Kesme işleyicisi kısa tutulur; uzun iş sonraya bırakılır (top half / bottom half).','The **driver** takes the data and queues an event (Chapter 6). The interrupt handler is kept short and longer work is deferred (top half / bottom half).')],
    frames:[F(_('Müzik uygulaması çalışırken kesme gelir.','An interrupt arrives while the music app is running.'),irq({st:0})),
     F(_('İşlemci kaldığı yeri saklar.','The CPU saves where it was.'),irq({st:1})),
     F(_('Vektörden ilgili işleyicinin adresi okunur.','The address of the matching handler is read from the vector.'),irq({st:2})),
     F(_('Sürücü kodu çözer ve “a basıldı” olayını kuyruğa koyar.','The driver decodes it and queues an “a down” event.'),irq({st:3,q:1})),
     F(_('Durum geri yüklenir; müzik kaldığı komuttan sürer.','The state is restored and the music resumes at the same instruction.'),irq({st:4,q:1}))]},
   {t:_('Olay sahibini buluyor','The event finds its owner'),cam:[16,38],key:4,body:[
     _('**Girdi alt sistemi** olayı aygıttan bağımsız bir biçimde sunar. Pencere sistemi **odaktaki** pencereyi bilir ve olayı onun sürecine iletir; düzen değiştiricisi de bu aşamada kodu karaktere çevirir.','The **input subsystem** presents the event in a device-independent form. The window system knows which window has **focus** and passes the event to its process; the keyboard layout turns the code into a character here.'),
     _('Editör girdi beklerken **bekleme** durumundaydı ve işlemci harcamıyordu. Olay gelince çekirdek onu **hazır** yapar (Bölüm 2).','While waiting for input the editor was in the **waiting** state and used no CPU. When the event arrives the kernel makes it **ready** (Chapter 2).')],
    frames:[F(_('Olay girdi alt sisteminde, editör ise uyuyor.','The event is in the input subsystem while the editor sleeps.'),win({st:0})),
     F(_('Pencere yöneticisi olayı okur.','The window manager reads the event.'),win({st:1})),
     F(_('Odak editörde: olay editör sürecine gönderilir.','The editor has focus, so the event is sent to the editor process.'),win({st:2,focus:1})),
     F(_('Bekleyen editör uyandırılır.','The waiting editor is woken up.'),win({st:3,focus:1})),
     F(_('Editör artık hazır kuyruğunda; henüz çalışmıyor.','The editor is now in the ready queue, not yet running.'),win({st:3,focus:1,ready:1}))]},
   {t:_('Zamanlayıcı ve editör','The scheduler and the editor'),cam:[16,38],key:3,body:[
     _('Hazır olmak çalışmak demek değildir: işlemciyi **zamanlayıcı** verir (Bölüm 3). Etkileşimli süreçler çoğunlukla uyuduğu için uyanınca hızla seçilmeye çalışılır.','Ready is not running: the **scheduler** hands out the CPU (Chapter 3). Interactive processes mostly sleep, so schedulers try to pick them quickly when they wake.'),
     _('Editör harfi kendi belleğindeki metne ekler. O sayfa bellekten atılmışsa araya sayfa hatası girer (Bölüm 5).','The editor adds the letter to the text in its own memory. If that page had been evicted, a page fault happens first (Chapter 5).')],
    frames:[F(_('Editör hazır, işlemcide müzik uygulaması var.','The editor is ready while the music app holds the CPU.'),sch({st:0})),
     F(_('Zamanlayıcı bağlamı değiştirir: editör çalışır.','The scheduler switches context and the editor runs.'),sch({st:1,run:1,note:_('bağlam değiştirme','context switch')})),
     F(_('Editör olayı okur: karakter “a”.','The editor reads the event: the character is “a”.'),sch({st:1,run:1,note:_('read(): a','read(): a')})),
     F(_('Harf metin tamponuna eklenir.','The letter is appended to the text buffer.'),sch({st:2,run:1,ins:1})),
     F(_('Editör yeni görüntüyü çizmek için grafik sistemine istek yollar.','The editor asks the graphics system to draw the new picture.'),sch({st:3,run:1,ins:1,note:_('çiz','draw')}))]},
   {t:_('Ekrana çizim ve bütün yol','Drawing to the screen and the whole path'),cam:[14,40],key:5,body:[
     _('Editör penceresini bir tampona çizer, **bileştirici** (compositor) pencereleri birleştirir ve GPU sonucu ekrana verir; bunlar da G/Ç’dir (Bölüm 6). 60 Hz ekran yaklaşık her '+frT+' ms’de bir yenilenir.','The editor draws its window into a buffer, the **compositor** combines the windows and the GPU sends the result to the display; this is I/O too (Chapter 6). A 60 Hz screen refreshes about every '+frT+' ms.'),
     _('Toplam gecikme çoğunlukla on milisaniyeler düzeyindedir; değerler kaba büyüklük mertebesidir. Harf henüz diskte değildir: kaydedince dosya sistemi devreye girer (Bölüm 7).','The total delay is usually tens of milliseconds; the figures are rough orders of magnitude. The letter is not on disk yet: saving brings in the file system (Chapter 7).')],
    frames:[F(_('Editör yeni harfi penceresinin tamponuna çizer.','The editor draws the new letter into its window buffer.'),draw({st:0})),
     F(_('Bileştirici bütün pencereleri tek görüntüde toplar.','The compositor merges all windows into one image.'),draw({st:1})),
     F(_('Görüntü GPU belleğindeki kare tamponuna yazılır.','The image is written to the frame buffer in GPU memory.'),draw({st:2})),
     F(_('Sonraki yenilemede “merhaba” ekranda görünür.','At the next refresh “pizza” appears on screen.'),draw({st:3})),
     F(_('Yaklaşık süreler: işlemci işi kısa, beklemeler uzun.','Rough timings: the CPU work is short, the waits are long.'),road(4)),
     F(_('Her durak bir bölümdür; Ctrl+S ise metni dosya sistemiyle kalıcı yapar.','Every stop is a chapter, and Ctrl+S makes the text permanent via the file system.'),road(4,{ch:1,disk:1}))]}],
  quiz:{q:_('Tuşa basıldığında editör uyuyorsa, olay geldikten sonra ilk olarak hangi duruma geçer?','If the editor is asleep when a key is pressed, which state does it move to first once the event arrives?'),
   a:[_('Doğrudan çalışıyor','Straight to running'),_('Hazır','Ready'),_('Sonlanmış','Terminated')],ok:1,
   why:_('Bekleyen süreç olay gelince hazır kuyruğuna girer. Çalışmaya ancak zamanlayıcı onu seçince başlar.','A waiting process joins the ready queue when its event arrives. It runs only when the scheduler picks it.')}};
});
