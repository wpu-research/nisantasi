lesson(()=>{
  /* 1: hizmet halkası. Uygulamanın isteği ilgili tezgâha gider */
  const SV=[[_('kullanıcı\narayüzü','user\ninterface'),'p1',-5.4,-3.6],[_('program\nçalıştırma','program\nexecution'),'p2',0,-4.6],[_('G/Ç\nişlemleri','I/O\noperations'),'p3',5.4,-3.6],
    [_('dosya\nsistemi','file\nsystem'),'p4',-6.4,1],[_('iletişim','communication'),'p5',6.4,1],[_('hata\nalgılama','error\ndetection'),'p6',-3.6,4.6]];
  const ring=(i,o={})=>[B('os',0,0,0,3.4,1.2,2.8,_('işletim\nsistemi','operating\nsystem'),{c:'kern',fs:.5,flat:1}),
    SV.map(([s,c,x,z],k)=>B('s'+k,x,0,z,3,k===i?1:.6,2,s,{c,hot:k===i,fs:.42,flat:1})),
    M('app','ap',2.4,0,4.6,{s:1.4}),T('al',2.4,2.2,4.6,_('Uygulama','App')),
    i>=0&&L('a',[[2,.6,3.8],[.6,.6,1.7]],{c:'accent',flow:1,th:.09}),
    i>=0&&L('b',[[SV[i][2]*.34,.6,SV[i][3]*.34],[SV[i][2]*.66,.6,SV[i][3]*.66]],{c:o.bad?'bad':'accent',flow:1,th:.09}),
    o.say&&T('say',0,2.8,0,o.say,{pill:1,c:o.bad?'bad':'accent',fs:.44})];

  /* 2: sisteme yönelik hizmetler */
  const sys=(o={})=>{
    const sh=o.share||[0,0,0];
    return[[0,1,2].map(i=>[B('pr'+i,-6.4,0,-2.6+i*2.6,1.8,.9,1.8,'P'+(i+1),{c:'p'+(i+1),hot:o.who===i,fs:.55,flat:1})]),
      P('pa',0,-2.4,6.4,3.4,_('Kaynak ayırma','Resource allocation'),{hot:o.on===0}),
      sh.map((v,i)=>B('cpu'+i,-2+i*2,.45,-2.4,1.6,.2+v*.45,1.8,v?v+_(' dilim',v>1?' slices':' slice'):'',{c:'p'+(i+1),fs:.34,flat:1,in:1,ghost:!v})),
      P('pl',0,2.4,6.4,3,_('Kayıt ve muhasebe','Logging and accounting'),{hot:o.on===1}),
      M('doc','log',0,.45,2.2,{s:1.6,hot:o.on===1}),o.log&&T('lg',2.6,1.7,2.2,o.log,{pill:1,mono:1,fs:.36}),
      P('pp',6.6,0,3.9,6,_('Koruma ve güvenlik','Protection, security'),{hot:o.on===2}),
      M('lock','lk',6.4,.45,0,{s:2,hot:o.on===2,open:o.open}),
      o.deny&&T('dn',6.4,3.4,0,o.deny,{pill:1,c:'bad'}),
      o.who!==undefined&&L('a',[[-5.3,.6,-2.6+o.who*2.6],...o.on===2?[[-3.8,.6,0],[4.5,.6,0]]:o.on===1?[[-3.4,.6,2.4]]:[[-3.4,.6,-2.4]]],{c:o.deny?'bad':'accent',flow:1,th:.09})]};

  /* 3: kabuk ve GUI */
  const shell=(o={})=>[P('pt',-5.4,2.6,4,3.4,_('Kabuk (terminal)','Shell (terminal)'),{hot:o.on==='sh'}),M('screen','t',-5.4,.45,2.4,{s:1.5,label:o.cmd||'$',hot:o.on==='sh'}),
    P('pg',5.4,2.6,4,3.4,_('Grafik arayüz','Graphical interface'),{hot:o.on==='gui'}),M('screen','g',5.4,.45,2.4,{s:1.5,label:o.gui||_('klasör','folder'),hot:o.on==='gui'}),
    B('wall',0,0,-.6,15,.4,.35,'',{c:'hw'}),
    P('pk',0,-3.4,9,3,_('Çekirdek','Kernel'),{hot:o.on==='k'}),M('gear','gr',-2.4,.45,-3.4,{s:1.5,hot:o.on==='k'}),M('disk','dsk',2.4,.45,-3.4,{hot:o.disk}),
    o.proc&&B('ls',0,.0,2.6,2.6,.9,1.6,o.proc,{c:'p3',mono:1,hot:o.on==='p',fs:.42,flat:1}),
    o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09}),
    o.say&&T('say',0,3.4,0,o.say,{pill:1,c:'accent',mono:1,fs:.4})];

  /* 4: bağlayıcı. Adresler parça boylarından hesaplanır */
  const OBJ=[['main.o',0x400,'p1'],['math.o',0x200,'p2'],['libc.a: printf',0x300,'p5']];
  const BASE=OBJ.map((o,i)=>OBJ.slice(0,i).reduce((a,x)=>a+x[1],0));
  const hex=v=>'0x'+v.toString(16).toUpperCase().padStart(4,'0');
  const link=n=>{
    return[B('c1',-6.6,0,-3,2.6,.5,1.6,'main.c',{c:'usr',mono:1,fs:.44,hot:n===0,flat:1}),B('c2',-6.6,0,0,2.6,.5,1.6,'math.c',{c:'usr',mono:1,fs:.44,hot:n===0,flat:1}),
      n>0&&n<3&&[0,1].map(i=>L('cc'+i,[[-5.2,.3,-3+i*3],[-3.9,.3,-3+i*3]],{c:n===1?'accent':'muted',flow:n===1,th:.09})),
      OBJ.map(([s,sz,c],i)=>{const m=n>=3,vis=i<2?n>0:n>=2;return vis&&B('o'+i,m?3.8:-2.2,m?i*.75:0,m?0:-3+i*3,3.2,.7,2,s,{c,face:'front',mono:1,hot:n===1&&i<2||n===2&&i===2,fs:.4,flat:1,in:1})}),
      n>=3&&OBJ.map((o,i)=>T('ad'+i,6.8,i*.75+.35,.6,hex(BASE[i]),{mono:1,c:n>=4?'accent':'muted',fs:.38})),
      T('cl',-6.6,1.5,-3,_('kaynak','source'),{fs:.36,c:'muted'}),
      n>0&&T('ol',n>=3?3.8:-2.2,n>=3?3.4:1.6,n>=3?0:-3,n>=3?_('çalıştırılabilir','executable'):_('nesne dosyaları','object files'),{pill:1}),
      n===3&&T('sym',-3,1.4,2,_('sqrt → ? çözülüyor','resolving sqrt → ?'),{pill:1,c:'bad',mono:1}),
      n>=4&&T('sym',-3,1.4,2,'sqrt → '+hex(BASE[1]),{pill:1,c:'ok',mono:1})]};

  /* 5: yükleyici ve paylaşılan kitaplık */
  const SEG=[['text','kern'],['data','p4'],['heap','p3'],['stack','p2']];
  const load=o=>[P('pd',-6.6,0,3.2,4,'Disk'),B('exe',-6.6,.45,0,2.4,1.2,1.8,_('program\n(dosya)','program\n(file)'),{c:'p1',hot:o.on===0,fs:.4,flat:1,in:1}),
    P('pm',2.4,0,11,6,_('Bellek','Memory')),
    [0,1].map(p=>SEG.map(([s,c],i)=>{const show=p<o.procs&&i<o.n;return show&&B(`g${p}_${i}`,(p?5.8:-1.2),.45+i*.62,-.8,2.6,.6,2,s,{c,face:'front',mono:1,fs:.4,flat:1,in:1,hot:o.hi===p})})),
    [0,1].map(p=>p<o.procs&&T('pl'+p,p?5.8:-1.2,o.n*.62+1.4,-.8,_('süreç ','process ')+(p+1),{pill:1})),
    o.lib&&B('libc',2.3,.45,2,3,.8,1.6,'libc.so',{c:'p5',mono:1,hot:o.on===2,fs:.44,flat:1,in:1}),
    o.lib&&[0,1].map(p=>p<o.procs&&L('m'+p,[[2.3+(p?1.6:-1.6),.6,2],[p?5.8:-1.2,.6,.4]],{c:'p5',th:.07,flow:o.on===2})),
    o.on===0&&L('ld',[[-5.2,.9,0],[-2.8,.9,-.6]],{c:'accent',flow:1,th:.1})];

  return{id:'os-hizmetleri',goal:_('İşletim sistemi kullanıcıya ve sisteme hangi hizmetleri sunar; yazdığın kod nasıl çalışan programa dönüşür?','What services does an OS offer users and the system, and how does your code become a running program?'),steps:[
   {t:_('Kullanıcıya yönelik hizmetler','Services for the user'),cam:[14,46],key:0,body:[
     _('Bir kısım hizmet doğrudan programların ve kullanıcının işine yarar: **arayüz**, program yükleyip çalıştırma, G/Ç, dosya işlemleri, süreçler arası iletişim.','Some services help programs and users directly: a **user interface**, loading and running programs, I/O, file operations and communication between processes.'),
     _('**Hata algılama** da bu gruptadır: bellek arızası, kopan ağ ya da sıfıra bölme fark edilir ve uygun tepki verilir.','**Error detection** belongs here too: a memory fault, a lost network link or a divide by zero is noticed and handled.')],
    frames:[F(_('Altı hizmetten ilki arayüz: komut satırı, GUI ya da dokunmatik.','The first of six services is the interface: command line, GUI or touch.'),ring(0)),
     F(_('Program çalıştırmak: belleğe yükle, başlat, bitince temizle.','Running a program: load it, start it and clean up when it ends.'),ring(1,{say:_('çalıştır','run')})),
     F(_('G/Ç: program aygıta dokunmaz, isteğini çekirdeğe bildirir.','I/O: the program does not touch the device; it asks the kernel.'),ring(2,{say:_('oku / yaz','read / write')})),
     F(_('Dosya sistemi: oluştur, aç, oku, sil; izinleri de denetler.','File system: create, open, read, delete, with permission checks.'),ring(3,{say:_('dosya aç','open file')})),
     F(_('İletişim: ortak bellek ya da ileti aktarımı ile.','Communication: through shared memory or message passing.'),ring(4,{say:_('ileti yolla','send message')})),
     F(_('Hata algılama: sorun yakalanır, ilgili programa bildirilir.','Error detection: the problem is caught and reported to the program.'),ring(5,{bad:1,say:_('hata!','error!')}))]},
   {t:_('Sisteme yönelik hizmetler','Services for the system'),cam:[14,46],key:2,body:[
     _('İkinci grup, sistemin kendisinin verimli ve düzenli çalışması içindir. **Kaynak ayırma** işlemciyi, belleği ve aygıtları süreçler arasında paylaştırır.','The second group keeps the system itself efficient and orderly. **Resource allocation** shares the CPU, memory and devices among processes.'),
     _('**Kayıt ve muhasebe** kimin ne kullandığını tutar. **Koruma** kaynaklara erişimi denetler; **güvenlik** ise sistemi dışarıdan gelen kötüye kullanıma karşı savunur.','**Logging and accounting** record who used what. **Protection** controls access to resources, while **security** defends the system against outside abuse.')],
    frames:[F(_('Üç süreç, sınırlı kaynak.','Three processes and limited resources.'),sys()),
     F(_('Kaynak ayırma: işlemci dilimleri paylaştırılır.','Resource allocation: CPU time slices are shared out.'),sys({on:0,who:0,share:[3,2,1]})),
     F(_('Muhasebe: kim, ne kadar kullandı, kaydedilir.','Accounting: who used how much is written down.'),sys({on:1,who:1,share:[3,2,1],log:'P2: CPU 2'})),
     F(_('Koruma: P3 izni olmayan bir kaynağa uzanır ve reddedilir.','Protection: P3 reaches for a resource it has no right to and is refused.'),sys({on:2,who:2,share:[3,2,1],deny:_('izin yok','denied')})),
     F(_('Red de kayda geçer; güvenlik incelemesinde işe yarar.','The refusal is logged too, which helps in a security review.'),sys({on:1,who:2,share:[3,2,1],log:_('P3: reddedildi','P3: denied')}))]},
   {t:_('Kabuk ve grafik arayüz','Shell and graphical interface'),cam:[12,42],key:3,body:[
     _('**Kabuk** (shell), yazdığın komutu okuyup çalıştıran bir programdır. Unix’te çoğu komut ayrı bir programdır; kabuk onu yeni bir süreçte başlatır.','A **shell** is a program that reads the command you type and runs it. On Unix most commands are separate programs, which the shell starts in a new process.'),
     _('**Grafik arayüz** (GUI) aynı işleri tıklamayla yaptırır. İkisi de çekirdeğin parçası olmak zorunda değildir ve işi sistem çağrılarıyla yürütür.','A **graphical interface** (GUI) does the same jobs by clicking. Neither has to be part of the kernel, and both get work done through system calls.')],
    frames:[F(_('İki arayüz, altta tek çekirdek.','Two interfaces over one kernel.'),shell()),
     F(_('Kabuğa ls yazıyorsun.','You type ls into the shell.'),shell({on:'sh',cmd:'$ ls'})),
     F(_('Kabuk yeni süreç oluşturup ls programını yükletir.','The shell creates a new process and has ls loaded into it.'),shell({on:'p',cmd:'$ ls',proc:'ls',say:'fork + exec',path:[[-5.4,.6,.9],[-2,.6,2.6]]})),
     F(_('ls dizini okumak için çekirdeğe sistem çağrısı yapar.','ls makes a system call to the kernel to read the directory.'),shell({on:'k',disk:1,cmd:'$ ls',proc:'ls',path:[[0,1.1,1.6],[-1.6,1.1,-2]]})),
     F(_('GUI’de klasöre tıklamak da aynı çekirdek hizmetine varır.','Clicking a folder in the GUI ends up at the same kernel service.'),shell({on:'k',disk:1,gui:_('tıkla','click'),path:[[4.6,.9,.8],[0,1.1,-2.4]]}))]},
   {t:_('Derleyiciden bağlayıcıya','From compiler to linker'),cam:[20,38],body:[
     _('Derleyici her kaynak dosyayı ayrı bir **nesne dosyasına** çevirir. Başka dosyada tanımlanan adlar henüz boştur.','The compiler turns each source file into a separate **object file**. Names defined in other files are still unresolved.'),
     _('**Bağlayıcı** (linker) parçaları birleştirir, adreslerini belirler ve bu boşlukları doldurur. Adresler burada yalın bir örnek olarak sıfırdan başlar.','The **linker** combines the pieces, assigns their addresses and fills those gaps. Here the addresses start at zero as a simple example.')],
    frames:[F(_('İki kaynak dosya: main.c, math.c içindeki sqrt’u çağırıyor.','Two source files: main.c calls sqrt, which lives in math.c.'),link(0)),
     F(_('Derleyici iki nesne dosyası üretir.','The compiler produces two object files.'),link(1)),
     F(_('printf için kitaplıktan gereken parça da alınır.','The piece needed for printf is taken from a library as well.'),link(2)),
     F(_('Bağlayıcı parçaları art arda yerleştirir.','The linker places the pieces one after another.'),link(3)),
     F(_('math.o '+hex(BASE[1])+' adresine düştü; sqrt çağrısına bu yazılır.','math.o landed at '+hex(BASE[1])+', so that is written into the call to sqrt.'),link(4))]},
   {t:_('Yükleyici ve dinamik bağlama','Loader and dynamic linking'),cam:[14,30],key:4,body:[
     _('**Yükleyici** (loader) çalıştırılabilir dosyayı sürecin bellek alanına yerleştirir: kod (text), veri, öbek (heap) ve yığın (stack).','The **loader** places the executable into the process’s memory: code (text), data, heap and stack.'),
     _('**Dinamik bağlamada** kitaplık programa kopyalanmaz, yükleme ya da çalışma anında bağlanır. Aynı kitaplık kodunun tek kopyasını birçok süreç paylaşabilir.','With **dynamic linking** the library is not copied into the program but linked at load or run time. Many processes can share one copy of its code.')],
    frames:[F(_('Program diskte bir dosya olarak duruyor.','The program sits on disk as a file.'),load({procs:0,n:0})),
     F(_('Yükleyici kod ve veriyi belleğe alır.','The loader brings code and data into memory.'),load({procs:1,n:2,on:0,hi:0})),
     F(_('Yığın ve öbek hazırlanır; süreç çalışmaya hazır.','Stack and heap are set up and the process is ready to run.'),load({procs:1,n:4,hi:0})),
     F(_('Paylaşılan libc.so sürecin adres alanına eşlenir.','The shared libc.so is mapped into the process’s address space.'),load({procs:1,n:4,lib:1,on:2})),
     F(_('İkinci süreç aynı libc kodunu paylaşır; ikinci kopya gerekmez.','A second process shares the same libc code; no second copy is needed.'),load({procs:2,n:4,lib:1,on:2,hi:1}))]}],
  quiz:{q:_('Derlenmiş parçaları birleştirip dosyalar arası adresleri kim çözer?','Who combines compiled pieces and resolves addresses across files?'),
   a:[_('Yükleyici','The loader'),_('Bağlayıcı','The linker'),_('Zamanlayıcı','The scheduler')],ok:1,
   why:_('Bağlayıcı nesne dosyalarını ve kitaplıkları birleştirir. Yükleyici ise ortaya çıkan programı belleğe yerleştirir.','The linker combines object files and libraries. The loader then places the resulting program into memory.')}};
});
