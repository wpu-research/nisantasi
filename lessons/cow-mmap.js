lesson(()=>{
  const KIT=2,SUREC=40;                                   // ortak kitaplık: 2 MB, 40 süreç
  const BLOK=512,ISTEK=45;
  /* dost (buddy): istek sığana kadar ikiye böl */
  const BOL=(()=>{const s=[BLOK];while(s[s.length-1]/2>=ISTEK)s.push(s[s.length-1]/2);return s})();
  const VER=BOL[BOL.length-1];
  const SLAB=8,NESNE=1,ADET=SLAB/NESNE;
  const Z=i=>-2.6+i*2.6,AD=['A','B','C'];

  /* 1-2: fork sonrası yazınca kopyala */
  const cow=(o={})=>{
    const cocuk=o.cocuk,kopya=o.kopya,yaz=o.yaz;
    const out=[P('pa',-6.4,0,3.6,8,_('Ebeveyn','Parent'),{hot:o.on==='pa'}),P('pm',0,0,4,8,_('Fiziksel bellek','Physical memory')),P('co',6.4,0,3.6,8,_('Çocuk','Child'),{hot:o.on==='co',c:cocuk?'plat':'idle'})];
    AD.forEach((s,i)=>{
      const ayri=kopya&&i===1;
      out.push(B('a'+i,-6.4,.45,Z(i),2.8,.4,1.3,s+(cocuk?'  r-':'  rw'),{c:'p1',mono:1,flat:1,in:1,fs:.52}));
      out.push(B('f'+i,0,.45,Z(i),2.4,.7,1.3,_('sayfa ','page ')+s+(yaz&&i===1&&!kopya?_('\nilk hali','\noriginal'):''),{c:'p5',flat:1,in:1,fs:.44}));
      out.push(L('la'+i,[[-4.9,.7,Z(i)],[-1.3,.7,Z(i)]],{c:'p1',th:.06}));
      if(cocuk){out.push(B('c'+i,6.4,.45,Z(i),2.8,.4,1.3,s+(ayri?'  rw':'  r-'),{c:'p2',mono:1,flat:1,in:1,fs:.52,hot:ayri}));
        out.push(L('lc'+i,ayri?[[4.9,.7,Z(i)],[3.4,.7,Z(i)],[1.7,.7,Z(i)+1.3]]:[[4.9,.7,Z(i)],[1.3,.7,Z(i)]],{c:ayri?'ok':'p2',th:.06,flow:ayri}))}
    });
    if(kopya)out.push(B('k',0,.45,Z(1)+1.3,2.4,.7,1.05,_('kopya B’','copy B’'),{c:'p2',hot:1,flat:1,in:1,fs:.44}));
    if(yaz)out.push(K('tk',kopya?0:6.4,kopya?1.6:1.3,kopya?Z(1)+1.3:Z(1),'',{c:'bad'}),T('wr',6.4,2.4,Z(1),o.lab,{pill:1,c:o.ok?'ok':'bad',fs:.44}));
    if(o.on&&!yaz)out.push(K('tk',o.on==='co'?.9:-.9,1.6,Z(0),'',{c:'ok'}));
    out.push(T('say',0,3,-3.4,_('kullanılan çerçeve: ','frames in use: ')+(3+(kopya?1:0)),{pill:1,mono:1,c:'accent',fs:.46}));
    return out};

  /* 3: bellek eşlemeli dosya */
  const dosya=(o={})=>{
    const out=[P('sp',-6.4,0,3.6,8,_('Süreç adres uzayı','Process address space')),P('pm',0,0,3.8,8,_('Sayfa önbelleği','Page cache')),P('dk',6.4,0,3.6,8,_('Diskteki dosya','File on disk'))];
    for(let i=0;i<3;i++){const z=Z(i),yuklu=(o.yuk||[]).includes(i),kirli=o.kirli===i,yazildi=o.geri&&i===1;
      out.push(B('v'+i,-6.4,.45,z,2.8,yuklu?.4:.2,1.3,_('sayfa ','page ')+i,{c:'p1',ghost:!yuklu,flat:1,in:1,fs:.48,hot:o.i===i}));
      out.push(B('d'+i,6.4,.45,z,2.6,.5,1.3,yazildi?_('blok 1 (yeni)','block 1 (new)'):_('blok ','block ')+i,{c:yazildi?'ok':'gold',flat:1,in:1,fs:.44,hot:yazildi}));
      if(yuklu){out.push(B('m'+i,0,.45,z,2.6,.6,1.3,kirli?_('blok 1\nkirli','block 1\ndirty'):_('blok ','block ')+i,{c:kirli?'bad':'gold',hot:kirli||o.i===i,flat:1,in:1,fs:.44}),
        L('lv'+i,[[-4.9,.7,z],[-1.4,.7,z]],{c:'p1',th:.06,flow:o.i===i}))}
    }
    if(o.oku!=null)out.push(L('rd',[[5,.9,Z(o.oku)],[1.4,.9,Z(o.oku)]],{c:'accent',flow:1,th:.09}));
    if(o.geri)out.push(L('wb',[[1.4,.9,Z(1)],[5,.9,Z(1)]],{c:'ok',flow:1,th:.09}));
    return out};

  /* 4: paylaşılan kitaplık */
  const kitaplik=(k,o={})=>{
    const out=[B('lib',0,0,0,3.4,.9,2,_('libc kodu\n~2 MB','libc code\n~2 MB'),{c:'p5',flat:1,hot:!o.ayri,ghost:o.ayri,fs:.46})];
    const yer=[[-6,-3.2],[0,-3.8],[6,-3.2]];
    yer.forEach(([x,z],i)=>{if(i>=k)return;out.push(M('app','ap'+i,x,0,z,{label:'P'+(i+1),c:'p'+(i+1)}));
      if(o.ayri)out.push(B('cp'+i,x,0,2.6,3,.9,1.6,_('kendi kopyası\n2 MB','own copy\n2 MB'),{c:'p'+(i+1),flat:1,fs:.42}),L('l'+i,[[x,.5,z+.3],[x,.5,1.6]],{c:'p'+(i+1),th:.07}));
      else out.push(L('l'+i,[[x,.5,z+.3],[x*.25,.5,-1.2]],{c:'p'+(i+1),th:.07,flow:i===k-1}))});
    if(o.top)out.push(T('t',0,.4,4.6,o.top,{pill:1,mono:1,fs:.5,c:o.ayri?'bad':'ok'}));
    return out};

  /* 5: dost ayırıcısı ve slab */
  const dost=(n)=>{
    const out=[T('r',0,2.6,-3,_('çekirdek isteği: ','kernel request: ')+ISTEK+' KB',{pill:1,c:'accent',fs:.48})];
    const G=12/BLOK;let x=-6;
    const blok=(id,boy,o)=>{const w=boy*G;out.push(B(id,x+w/2,0,0,w-.08,o.h||.6,2.4,o.lab??boy+' KB',{flat:1,fs:.5,c:'hw',...o}));x+=w};
    const s=BOL[n];
    if(n===BOL.length-1){blok('sec',s,{c:'ok',hot:1,h:1,lab:s+' KB\n'+_('verildi','given')})}else blok('sec',s,{c:'kern',hot:1});
    for(let i=n;i>0;i--)blok('es'+i,BOL[i],{});
    return out};
  const slab=(dolu,o={})=>{
    const out=[P('c',0,0,11,4.4,_('önbellek: aynı türden nesneler (1 KB)','cache: objects of one type (1 KB)')),T('s',0,2.6,-2.6,'slab = '+SLAB+' KB = '+ADET+_(' nesnelik yer',' object slots'),{pill:1,fs:.46,c:'accent'})];
    for(let i=0;i<ADET;i++){const x=-4.55+i*1.3,d=dolu.includes(i);
      out.push(B('o'+i,x,.45,0,1.15,d?1:.2,2,d?_('dolu','used'):_('boş','free'),{c:d?'kern':'idle',ghost:!d,flat:1,fs:.4,hot:o.yeni===i}))}
    return out};

  return{id:'cow-mmap',goal:_('Süreçler aynı sayfaları paylaşarak bellekten ve zamandan nasıl kazanır?','How do processes save memory and time by sharing pages?'),
  steps:[
   {t:_('fork ve paylaşım','fork and sharing'),cam:[14,42],body:[
     _('`fork()` ebeveynin tüm belleğini hemen kopyalasaydı yavaş olurdu; çocuk çoğu kez hemen `exec()` çağırıp o kopyayı atar.','Copying the whole parent memory inside `fork()` would be slow, and the child often calls `exec()` right away, throwing the copy out.'),
     _('**Yazınca kopyala** (copy-on-write): yalnız sayfa tablosu çoğaltılır, iki süreç aynı çerçeveleri gösterir. Yazılabilir sayfalar iki tarafta da salt okunur işaretlenir.','**Copy-on-write**: only the page table is duplicated and both processes point to the same frames. Writable pages are marked read-only on both sides.')],
    frames:[F(_('fork öncesi: ebeveynin A, B, C sayfaları, izin rw.','Before fork: the parent has pages A, B and C, all rw.'),cow()),
     F(_('fork: çocuğun tablosu aynı üç çerçeveyi gösterir.','fork: the child’s table points to the same three frames.'),cow({cocuk:1})),
     F(_('İkisi de okuyabilir. Hiç veri kopyalanmadı.','Both can read. No data has been copied.'),cow({cocuk:1,on:'co'})),
     F(_('Ebeveyn de okur; çerçeve sayısı hâlâ 3.','The parent reads too; still 3 frames.'),cow({cocuk:1,on:'pa'}))]},
   {t:_('Yazma anında kopya','Copy at the moment of writing'),cam:[14,42],body:[
     _('Biri yazmaya kalkınca donanım hata üretir. Çekirdek bunun yazınca kopyala sayfası olduğunu görür, **yalnız o sayfayı** kopyalar ve komutu yeniden başlatır.','When either side writes, the hardware faults. The kernel sees it is a copy-on-write page, copies **only that page** and restarts the instruction.'),
     _('Yazılmayan sayfalar paylaşılmaya devam eder. Sık yapılan hata: fork anında tüm belleğin kopyalandığını sanmak.','Pages nobody writes stay shared. A common mistake is to think that fork copies all the memory at once.')],
    frames:[F(_('Çocuk B sayfasına yazmak istiyor.','The child wants to write to page B.'),cow({cocuk:1,yaz:1,lab:_('yaz B','write B')})),
     F(_('Sayfa salt okunur: koruma hatası, çekirdek devreye girer.','The page is read-only: a protection fault brings in the kernel.'),cow({cocuk:1,yaz:1,on:'co',lab:_('hata!','fault!')})),
     F(_('B için yeni çerçeve ayrılır ve içerik kopyalanır.','A new frame is allocated for B and its content copied.'),cow({cocuk:1,yaz:1,kopya:1,lab:_('kopyalandı','copied'),ok:1})),
     F(_('Çocuk kopyaya yazar; A ve C hâlâ ortak. Toplam 4 çerçeve.','The child writes to the copy; A and C stay shared. 4 frames in total.'),cow({cocuk:1,kopya:1}))],key:2},
   {t:_('Bellek eşlemeli dosya','Memory-mapped files'),cam:[14,42],body:[
     _('`mmap()` bir dosyayı adres uzayına eşler. Program `read`/`write` çağırmak yerine belleğe erişir; sayfalar ilk dokunuşta, sayfa hatasıyla yüklenir.','`mmap()` maps a file into the address space. Instead of calling `read`/`write` the program just accesses memory, and pages are loaded on first touch by page faults.'),
     _('**MAP_SHARED** ile yapılan yazmalar dosyaya ve öteki süreçlere yansır. **MAP_PRIVATE** ise yazınca kopyalar, dosya değişmez.','Writes through **MAP_SHARED** reach the file and other processes. **MAP_PRIVATE** copies on write and leaves the file unchanged.')],
    frames:[F(_('mmap yalnız eşlemeyi kurar; henüz hiçbir şey okunmadı.','mmap only sets up the mapping; nothing has been read yet.'),dosya()),
     F(_('Sayfa 0’a erişim: sayfa hatası, blok diskten gelir.','Touching page 0: a page fault brings the block from disk.'),dosya({yuk:[0],i:0,oku:0})),
     F(_('Sayfa 1 de aynı yolla yüklenir.','Page 1 is loaded the same way.'),dosya({yuk:[0,1],i:1,oku:1})),
     F(_('Program sayfa 1’e yazar. Sayfa kirli işaretlenir.','The program writes to page 1. The page is marked dirty.'),dosya({yuk:[0,1],i:1,kirli:1})),
     F(_('MAP_SHARED: kirli sayfa sonra diske yazılır (msync ile zorlanabilir).','MAP_SHARED: the dirty page reaches disk later (msync can force it).'),dosya({yuk:[0,1],geri:1}))],key:3},
   {t:_('Paylaşılan kitaplıklar','Shared libraries'),body:[
     _('Kitaplığın **kodu** salt okunurdur, bu yüzden tek bir fiziksel kopya bütün süreçlerin adres uzayına eşlenir. Her sürecin değişebilen verisi ayrıdır.','Library **code** is read-only, so a single physical copy is mapped into every process. Each process still has its own writable data.'),
     _('Kazanç süreç sayısıyla büyür. Kopyalar olsaydı '+SUREC+' süreç için '+SUREC*KIT+' MB gerekirdi.','The saving grows with the number of processes. With private copies, '+SUREC+' processes would need '+SUREC*KIT+' MB.')],
    frames:[F(_('Paylaşım olmasa her süreç kendi kopyasını taşırdı.','Without sharing, each process would carry its own copy.'),kitaplik(3,{ayri:1,top:'3 × '+KIT+' = '+3*KIT+' MB'})),
     F(_('Paylaşımda P1 kitaplığı eşler.','With sharing, P1 maps the library.'),kitaplik(1,{top:KIT+' MB'})),
     F(_('P2 ve P3 aynı çerçeveleri eşler; yeni kopya yok.','P2 and P3 map the same frames; no new copy.'),kitaplik(3,{top:KIT+' MB'})),
     F(SUREC+_(' süreçte: kopyayla ',' processes: ')+SUREC*KIT+_(' MB, paylaşımla ',' MB with copies, ')+KIT+_(' MB.',' MB shared.'),kitaplik(3,{top:SUREC*KIT+' MB → '+KIT+' MB'}))]},
   {t:_('Çekirdek belleği: dost ve slab','Kernel memory: buddy and slab'),cam:[16,40],body:[
     _('**Dost** (buddy) ayırıcısı ikinin kuvveti boyda bitişik bloklar verir; bloğu ikiye böle böle iner. İki komşu eş boşalınca yeniden birleşir.','The **buddy** allocator hands out contiguous power-of-two blocks by halving. When two buddies are both free they merge again.'),
     _('**Slab** ayırıcısı sık kullanılan çekirdek nesneleri için hazır yuvalar tutar. Ayırma hızlıdır ve yuvarlamadan doğan israf çok azalır.','The **slab** allocator keeps ready-made slots for frequently used kernel objects. Allocation is fast and rounding waste is greatly reduced.')],
    frames:[F(BLOK+_(' KB’lık boş blok ve ',' KB free block and a request for ')+ISTEK+_(' KB’lık istek.',' KB.'),dost(0)),
     F(_('Bölünür: ','Split: ')+BOL.slice(1,3).join(' KB, ')+_(' KB. Henüz büyük.',' KB. Still too big.'),dost(2)),
     F(VER+_(' KB verilir; içeride ',' KB is handed out, with ')+(VER-ISTEK)+_(' KB boş kalır.',' KB wasted inside.'),dost(BOL.length-1)),
     F(_('Slab: çekirdek nesneleri hazır yuvalardan alınır.','Slab: kernel objects come from ready-made slots.'),slab([0,1,4])),
     F(_('Yeni nesne boş bir yuvaya konur; bölme yapılmaz.','A new object goes into a free slot; nothing is split.'),slab([0,1,2,4],{yeni:2}))],key:2}],
  quiz:{q:_('100 sayfalık bir süreç fork ediyor, çocuk 3 farklı sayfaya yazıyor, ebeveyn yazmıyor. Kaç veri sayfası kopyalanır?','A 100-page process forks, the child writes to 3 different pages, the parent writes nothing. How many data pages are copied?'),
   a:['100','3','0'],ok:1,why:_('Yazınca kopyalada yalnız yazılan sayfalar kopyalanır: 3 sayfa, yani 12 KB.','Copy-on-write copies only the pages written: 3 pages, that is 12 KB.')}};
});
