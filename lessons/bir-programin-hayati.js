lesson(()=>{
  const TEXT='bir iki\nuc dort bes\n';
  const WC=[TEXT.split('\n').length-1,TEXT.split(/\s+/).filter(Boolean).length,TEXT.length];
  const OUT=WC.join(' ')+' '+_('notlar.txt','notes.txt');

  /* ortak harita: işlemci, hazır kuyruğu, bekleyenler, bellek, disk, ekran.
     sh, ch, ot: kabuk, çocuk süreç, başka süreç. Konum adı: cpu, r0, r1, w0, w1, mem */
  const POS={cpu:[0,1.1,0],r0:[-4.4,.45,.7],r1:[-6.2,.45,.7],w0:[4.4,.45,.7],w1:[6.2,.45,.7],mem:[-5.3,1.7,-4],zz:[2.2,.45,2.4]};
  const map=(o={})=>{
    const tok=(id,at,label,c,x)=>at&&K(id,POS[at][0],POS[at][1],POS[at][2],label,{c,rad:.42,...x});
    return[P('pc',0,0,3.6,3.2,_('İşlemci','Processor')),M('cpu','cpu',0,.45,0,{s:1.05,label:'CPU',hot:!!o.run}),
      P('pr',-5.3,.7,4.4,2.6,_('Hazır kuyruğu','Ready queue'),{hot:o.hl==='r'}),P('pw',5.3,.7,4.4,2.6,_('Bekleyenler','Waiting'),{hot:o.hl==='w'}),
      P('pm',-5.3,-4,4,2.8,_('Bellek','Memory'),{hot:o.hl==='m'}),M('ram','ram',-5.3,.45,-4.3,{hot:o.hl==='m'}),
      P('pd',5.3,-4,3.6,2.8,_('Disk','Disk'),{hot:o.hl==='d'}),M('disk','dsk',5.3,.45,-4,{hot:o.hl==='d'}),
      P('ps',0,-4.4,4,2.4,_('Terminal','Terminal'),{hot:o.hl==='s'}),M('screen','scr',0,.45,-4.6,{s:1.15,hot:o.hl==='s'}),
      P('pk',0,4.4,3.8,2,_('Klavye','Keyboard'),{hot:o.hl==='k'}),M('keys','kb',0,.45,4.3,{hot:o.hl==='k'}),
      tok('sh',o.sh,_('kabuk','shell'),'p1'),tok('ch',o.ch,o.name||'wc','p2',{ghost:o.zombie}),tok('ot',o.ot,'P3','p3'),
      o.tty&&T('tt',0,3.1,-4.4,o.tty,{pill:1,mono:1,c:'accent',fs:.46}),
      o.kbd&&L('ik',[[0,.8,3.3],[0,.8,1.7]],{c:'bad',flow:1,th:.09}),
      o.dk&&L('dk',o.dk>0?[[1.4,.8,-1.2],[4,.8,-3]]:[[4,.8,-3],[1.4,.8,-1.2]],{c:o.dk>0?'accent':'bad',flow:1,th:.09}),
      o.out&&L('ou',[[0,1.6,-1.4],[0,1.6,-3.4]],{c:'ok',flow:1,th:.09}),
      o.mm&&L('mm',[[-3.2,.8,-3.4],[-1.6,.8,-1.2]],{c:'p5',flow:1,th:.09}),
      o.note&&T('nt',o.nx??0,o.ny??.1,o.nz??3,o.note,{pill:1,c:o.nc||'accent',fs:.46})];
  };

  /* 2: adres uzayı, sayfa tablosu, çerçeveler. İstek üzerine yükleme */
  const PG=[_('metin 0','text 0'),_('metin 1','text 1'),_('veri','data'),_('yığın','stack')];
  const pages=(o={})=>{
    const inn=o.in||[];
    return[P('pv',-5.4,0,3.4,5.6,_('wc: sanal sayfalar','wc: virtual pages')),
      PG.map((s,i)=>B('v'+i,-5.4,.45,-1.8+i*1.2,2.6,.45,1,s,{c:'p2',flat:1,hot:o.want===i,ghost:o.empty,fs:.4})),
      P('pt',0,0,3.4,5.6,_('Sayfa tablosu','Page table')),
      PG.map((s,i)=>{const k=inn.indexOf(i);return B('t'+i,0,.45,-1.8+i*1.2,2.6,.45,1,k>=0?_('çerçeve ','frame ')+[7,3][k]:_('geçersiz','invalid'),{c:k>=0?'ok':'idle',flat:1,hot:o.want===i,fs:.4})}),
      P('pf',5.4,0,3.4,5.6,_('Bellek çerçeveleri','Memory frames')),
      [7,3].map((f,k)=>B('f'+f,5.4,.45,-1.2+k*2.2,2.6,.6,1.4,inn.length>k?PG[inn[k]]:_('boş','free'),{c:inn.length>k?'p2':'idle',ghost:!(inn.length>k),flat:1,fs:.4})),
      P('pd',0,-5.6,5,2,_('Disk: /usr/bin/wc','Disk: /usr/bin/wc'),{hot:!!o.io}),M('disk','dsk',0,.45,-5.6,{s:.95,hot:!!o.io}),
      o.look&&L('lk',[[-3.9,.75,-1.8+o.want*1.2],[-1.6,.75,-1.8+o.want*1.2]],{c:o.miss?'bad':'accent',flow:1,th:.08}),
      o.io&&L('io',[[1.4,1,-5.2],[5.4,1,-2.6]],{c:'accent',flow:1,th:.09}),
      o.note&&T('nt',0,.1,5,o.note,{pill:1,c:o.nc||'bad',fs:.46})];
  };

  /* 5: bütün yolculuk */
  const ST=[['fork',2],['exec',2],[_('sayfa hatası','page fault'),5],[_('zamanlama','scheduling'),3],[_('sistem\nçağrısı','system\ncall'),1],[_('G/Ç\nbekleme','I/O\nwait'),6],['exit',2],['wait',2]];
  const road=(k)=>{
    const X=i=>i<4?-4.8+i*3.2:4.8-(i-4)*3.2,Z=i=>i<4?-2:2;
    return[ST.map((s,i)=>[B('r'+i,X(i),0,Z(i),2.6,.7,2,s[0],{c:'p'+(i%6+1),flat:1,hot:i<=k,fs:.46}),
        T('ch'+i,X(i),1.9,Z(i)-.6,_('Bölüm ','Ch. ')+s[1],{c:i<=k?'accent':'muted',pill:1,fs:.44})]),
      L('p1',[[-4.8,.2,-2],[4.8,.2,-2],[4.8,.2,2],[-4.8,.2,2]],{c:'line',th:.09}),
      K('me',X(k),.3,Z(k)+1.6,'wc',{c:'p2',rad:.4})];
  };

  return{id:'bir-programin-hayati',goal:_('Bir komut yazıp Enter’a bastıktan sonra program bitene kadar neler olur?','What happens between pressing Enter on a command and the program finishing?'),
  steps:[
   {t:_('Komut ve fork','The command and fork'),cam:[14,42],key:3,body:[
     _('Kabuk (Bölüm 1) `read()` çağrısıyla klavyeyi beklerken uyur. Enter’a basınca kesme gelir (Bölüm 1 ve 6), kabuk uyanır ve satırı ayrıştırır.','The shell (Chapter 1) sleeps in a `read()` call, waiting for the keyboard. When you press Enter an interrupt arrives (Chapters 1 and 6), the shell wakes and parses the line.'),
     _('`fork()` (Bölüm 2) kabuğun bir kopyasını, **çocuk süreci** yaratır. Bellek hemen kopyalanmaz; yazınca kopyala (Bölüm 5) sayfaları ortak tutar.','`fork()` (Chapter 2) creates a copy of the shell, the **child process**. Memory is not copied at once; copy-on-write (Chapter 5) keeps the pages shared.')],
    frames:[F(_('Kabuk klavyeden satır bekliyor: bekleyenler arasında.','The shell waits for a line from the keyboard, among the waiting processes.'),map({sh:'w0',hl:'w',ot:'cpu',run:1,tty:'$'})),
     F(_('Enter: kesme gelir ve kabuk hazır kuyruğuna geçer.','Enter: an interrupt arrives and the shell moves to the ready queue.'),map({sh:'r0',hl:'k',ot:'cpu',run:1,kbd:1,tty:'$ wc '+_('notlar.txt','notes.txt')})),
     F(_('Zamanlayıcı kabuğu seçer; kabuk komutu ayrıştırır.','The scheduler picks the shell, which parses the command.'),map({sh:'cpu',run:1,ot:'r0',tty:'$ wc '+_('notlar.txt','notes.txt')})),
     F(_('fork(): çocuk süreç doğar ve hazır kuyruğuna girer.','fork(): a child process is born and joins the ready queue.'),map({sh:'cpu',run:1,ch:'r1',name:_('çocuk','child'),ot:'r0',hl:'m',mm:1,note:_('yazınca kopyala','copy-on-write'),nx:-3.2,nz:-2})),
     F(_('Kabuk wait() çağırır ve çocuğu beklemek üzere uyur.','The shell calls wait() and sleeps until the child ends.'),map({sh:'w0',hl:'w',ch:'r0',name:_('çocuk','child'),ot:'cpu',run:1}))]},
   {t:_('exec ve sayfa hatasıyla yükleme','exec and loading by page faults'),cam:[14,46],key:3,body:[
     _('Çocuk `exec()` ile kendi belleğini bırakıp `wc` programına dönüşür; PID aynı kalır. Dosya sistemi (Bölüm 7) yolu çözer ve çalıştırma izni denetlenir (Bölüm 8).','With `exec()` the child drops its old memory and becomes `wc`; the PID stays the same. The file system (Chapter 7) resolves the path and the execute permission is checked (Chapter 8).'),
     _('Program baştan belleğe okunmaz. İlk erişimde **sayfa hatası** oluşur (Bölüm 5) ve yalnız gereken sayfa diskten getirilir (Bölüm 6).','The program is not read into memory up front. The first access raises a **page fault** (Chapter 5) and just the needed page is brought from disk (Chapter 6).')],
    frames:[F(_('exec sonrası yeni adres uzayı hazır, ama hiçbir sayfa bellekte değil.','After exec the new address space is ready, but no page is in memory.'),pages({})),
     F(_('İlk komut istenir: tabloda giriş geçersiz, sayfa hatası.','The first instruction is fetched: the entry is invalid, so a page fault.'),pages({want:0,look:1,miss:1,note:_('sayfa hatası','page fault')})),
     F(_('Çekirdek diskten okutur; süreç bu sırada bekler.','The kernel orders a disk read; the process waits meanwhile.'),pages({want:0,io:1})),
     F(_('Sayfa 7 numaralı çerçeveye yerleşir, tablo güncellenir, komut yinelenir.','The page lands in frame 7, the table is updated and the instruction restarts.'),pages({want:0,look:1,in:[0],note:_('yeniden başlat','restart'),nc:'ok'})),
     F(_('Yığına ilk dokunuşta yeni bir hata: boş bir sayfa ayrılır.','The first touch of the stack faults again: an empty page is allocated.'),pages({want:3,look:1,in:[0,3]}))]},
   {t:_('Zamanlama ve bağlam değiştirme','Scheduling and context switching'),cam:[14,42],key:2,body:[
     _('Hazır süreçlerden hangisinin çalışacağını zamanlayıcı seçer (Bölüm 3). Geçişte bir sürecin yazmaçları PCB’sine yazılır, ötekininki yüklenir (Bölüm 2).','The scheduler chooses which ready process runs (Chapter 3). On a switch one process’s registers are saved to its PCB and the other’s are loaded (Chapter 2).'),
     _('Zaman dilimi dolunca zamanlayıcı kesmesi gelir. Çok çekirdekte hazır kuyruğu gibi ortak yapılar kilitlerle korunur (Bölüm 4).','When the time slice runs out, a timer interrupt fires. On multicore machines shared structures such as the ready queue are protected by locks (Chapter 4).')],
    frames:[F(_('wc hazır kuyruğunda, işlemcide başka bir süreç var.','wc is in the ready queue while another process holds the CPU.'),map({sh:'w0',ch:'r0',ot:'cpu',run:1,hl:'r'})),
     F(_('Zamanlayıcı kesmesi: P3 kuyruğa döner.','Timer interrupt: P3 goes back to the queue.'),map({sh:'w0',ch:'r0',ot:'r1',run:1,note:_('zaman dilimi doldu','time slice over'),nc:'bad'})),
     F(_('Bağlam değiştirme: wc işlemciye geçer ve komut çalıştırır.','Context switch: wc moves onto the CPU and executes.'),map({sh:'w0',ch:'cpu',ot:'r0',run:1,note:_('bağlam değiştirme','context switch')})),
     F(_('Dilimi dolarsa wc de kuyruğa döner ve sırasını bekler.','If its slice runs out, wc returns to the queue and waits its turn.'),map({sh:'w0',ch:'r0',ot:'cpu',run:1})),
     F(_('Sırası gelince kaldığı komuttan sürer.','When its turn comes it continues from the same instruction.'),map({sh:'w0',ch:'cpu',ot:'r0',run:1}))]},
   {t:_('Sistem çağrısı ve G/Ç bekleme','System calls and waiting for I/O'),cam:[14,42],key:1,body:[
     _('Program dosyaya kendisi dokunamaz; `open()`, `read()`, `write()` ile çekirdeğe başvurur (Bölüm 1). `open()` sırasında izinler denetlenir (Bölüm 8), dosyanın blokları bulunur (Bölüm 7).','A program cannot touch a file itself; it asks the kernel with `open()`, `read()` and `write()` (Chapter 1). `open()` checks permissions (Chapter 8) and the file’s blocks are located (Chapter 7).'),
     _('Veri önbellekte değilse süreç **bekleme** durumuna geçer ve işlemci başkasına verilir. Disk bitince kesme gelir, süreç yeniden hazır olur (Bölüm 6).','If the data is not cached the process moves to the **waiting** state and the CPU goes to another. When the disk finishes, an interrupt makes it ready again (Chapter 6).')],
    frames:[F(_('wc open("notlar.txt") çağırır; çekirdek okuma iznini denetler.','wc calls open("notes.txt"); the kernel checks the read permission.'),map({sh:'w0',ch:'cpu',ot:'r0',run:1,note:_('izin: var','permission: ok'),nc:'ok'})),
     F(_('read(): veri diskte. wc beklemeye geçer.','read(): the data is on disk. wc starts waiting.'),map({sh:'w0',ch:'w1',ot:'r0',run:1,dk:1,hl:'d'})),
     F(_('Disk yavaş çalışırken işlemci boş durmaz, P3 çalışır.','While the slow disk works, the CPU does not idle: P3 runs.'),map({sh:'w0',ch:'w1',ot:'cpu',run:1,hl:'d'})),
     F(_('Disk kesmesi: veri bellekte, wc hazır kuyruğuna döner.','Disk interrupt: the data is in memory and wc returns to the ready queue.'),map({sh:'w0',ch:'r0',ot:'cpu',run:1,dk:-1,hl:'r'})),
     F(_('wc sayar ve write() ile sonucu terminale yazar: ','wc counts and uses write() to print the result: ')+OUT,map({sh:'w0',ch:'cpu',ot:'r0',run:1,out:1,hl:'s',tty:OUT}))]},
   {t:_('exit, wait ve bütün yol','exit, wait and the whole road'),cam:[14,44],key:4,body:[
     _('`exit()` ile süreç biter: belleği ve açık dosyaları geri alınır, ama ana süreç durumunu okuyana kadar kaydı kalır (**zombi**). `wait()` bu durumu alır ve kayıt silinir (Bölüm 2).','`exit()` ends the process: its memory and open files are reclaimed, but its record stays until the parent reads the status (**zombie**). `wait()` collects it and the record is removed (Chapter 2).'),
     _('Sınavda bu yolu sırayla anlatabilmelisin. Sık yapılan hata: `fork()` yeni programı başlatır sanmak; programı değiştiren `exec()`’tir.','Be able to tell this road in order in the exam. A common mistake is thinking `fork()` starts the new program; it is `exec()` that replaces the program.')],
    frames:[F(_('wc exit(0) çağırır; bellek geri verilir, geriye zombi kaydı kalır.','wc calls exit(0); memory is returned and a zombie record remains.'),map({sh:'w0',ch:'zz',zombie:1,name:_('zombi','zombie'),ot:'cpu',run:1,hl:'m',tty:OUT})),
     F(_('Kabuk uyanır; wait() çıkış durumunu alır, zombi silinir.','The shell wakes; wait() collects the exit status and the zombie is gone.'),map({sh:'r0',ot:'cpu',run:1,hl:'r',tty:OUT,note:_('durum: 0','status: 0'),nc:'ok'})),
     F(_('Kabuk yeni istem basar ve sıradaki komutu bekler.','The shell prints a new prompt and waits for the next command.'),map({sh:'cpu',run:1,ot:'r0',out:1,hl:'s',tty:'$'})),
     F(_('Özet, ilk yarı: fork, exec, sayfa hatası, zamanlama.','Recap, first half: fork, exec, page fault, scheduling.'),road(3)),
     F(_('İkinci yarı: sistem çağrısı, G/Ç bekleme, exit, wait.','Second half: system call, I/O wait, exit, wait.'),road(7))]}],
  quiz:{q:_('Kabuk bir programı çalıştırırken çocuk süreçte yeni programın kodunu hangi çağrı yerleştirir?','When a shell runs a program, which call puts the new program’s code into the child process?'),
   a:['fork()','exec()','wait()'],ok:1,
   why:_('fork() yalnız kopya bir süreç yaratır. exec() o sürecin adres uzayını yeni programla değiştirir; wait() ise ana süreci bekletir.','fork() just creates a copy. exec() replaces that process’s address space with the new program, and wait() makes the parent wait.')}};
});
