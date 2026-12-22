lesson(()=>{
  /* disk ızgarası: 4 satır x 6 sütun = 24 blok */
  const BX=i=>-1.5+(i%6)*1.45, BZ=i=>-2.2+Math.floor(i/6)*1.45;
  const izgara=(map,o={})=>Array.from({length:24},(_x,i)=>{const m=map[i];return B('g'+i,BX(i),0,BZ(i),1.3,.5,1.3,String(i),{c:m||'idle',hot:(o.hot||[]).includes(i),flat:1,mono:1,fs:.44})});
  const boya=(list,c,m={})=>(list.forEach(i=>m[i]=c),m);
  const zincirL=(yol,n)=>yol.slice(0,n).map((b,i)=>i&&L('z'+i,[[BX(yol[i-1]),.9,BZ(yol[i-1])],[BX(b),.9,BZ(b)]],{c:'accent',th:.05}));

  /* 1: bitişik */
  const A=[2,3,4], C=[8,9,10,11], Bb=[14,15], E=[19,20,21];
  const bitisik=(o={})=>{const m={};boya(A,'p1',m);if(!o.sil)boya(C,'p2',m);boya(Bb,'p4',m);boya(E,'p5',m);
    return[izgara(m,o),P('pdir',-6.4,0,4,4.6,_('Dizin','Directory')),
      [['a',A,'p1'],['b',C,'p2'],['c',Bb,'p4'],['d',E,'p5']].map(([n,l,c],i)=>[n,_('başla ','start ')+l[0]+_(', boy ',', len ')+l.length,c,i]).map(([n,s,c,i])=>!(o.sil&&n==='b')&&B('dr'+n,-6.4,.45,-1.65+i*1.1,3.6,.4,1,n+': '+s,{c,hot:o.ent===i,flat:1,fs:.34,mono:1})),
      o.not&&T('not',2,2.2,-3.4,o.not,{pill:1,c:o.nc||'accent',fs:.46})]};

  /* b silindikten sonraki boş bloklar ve en uzun kesintisiz boşluk */
  const DOLU=[...A,...Bb,...E], BOS=Array.from({length:24},(_x,i)=>i).filter(i=>!DOLU.includes(i));
  const EN=BOS.reduce((en,i)=>{const run=[i];while(BOS.includes(run[run.length-1]+1))run.push(run[run.length-1]+1);return run.length>en.length?run:en},[]), ISTEK=EN.length+1;

  /* 2: bağlı liste ve FAT */
  const YOL=[4,17,9,22,1];
  const bagli=(n,o={})=>{const m=boya(YOL,'p3');
    return[izgara(m,{hot:n?[YOL[n-1]]:[]}),P('pdir',-6.4,0,4,2.4,_('Dizin','Directory')),B('dr',-6.4,.45,0,3.6,.4,1.2,_('d: başla ','d: start ')+YOL[0],{c:'p3',hot:n===0,flat:1,mono:1,fs:.4}),
      !o.fat&&zincirL(YOL,n),
      o.fat&&[T('fh',7.8,1.9,-3.4,_('FAT (bellekte)','FAT (in memory)'),{pill:1,fs:.42}),YOL.map((b,i)=>B('fat'+i,8.6,0,-2.2+i*1.15,3,.45,1,b+' → '+(YOL[i+1]??_('son','end')),{c:'p5',hot:i<n,flat:1,mono:1,fs:.46}))],
      n>0&&K('tok',BX(YOL[n-1]),1.2,BZ(YOL[n-1]),String(n-1)),
      o.not&&T('not',1,2.6,-3.6,o.not,{pill:1,c:o.nc||'accent',fs:.46})]};

  /* 3 ve 4: inode, doğrudan ve dolaylı bloklar */
  const BLOK=4096, PTR=4, KAT=BLOK/PTR, DOGRUDAN=12;
  const ADET=[DOGRUDAN,KAT,KAT**2,KAT**3], TOPLAM=ADET.reduce((a,b)=>a+b), BAYT=TOPLAM*BLOK, TIB=BAYT/2**40;
  const boyut=n=>{const b=n*BLOK,u=['B','KiB','MiB','GiB','TiB'];let i=0,v=b;while(v>=1024&&i<4){v/=1024;i++}return(Number.isInteger(v)?v:v.toFixed(0))+' '+u[i]};
  const sayi=v=>v.toLocaleString(LANG==='tr'?'tr-TR':'en-US');
  const ino=(k,o={})=>{
    const Z=[-3.3,-1.1,1.1,3.3], ad=[_('12 doğrudan','12 direct'),_('tek dolaylı','single indirect'),_('çift dolaylı','double indirect'),_('üçlü dolaylı','triple indirect')];
    return[P('pi',-5.6,0,4.6,9,'inode',{fs:.6}),
      Z.map((z,i)=>B('s'+i,-5.6,.45,z,4.4,.5,1.6,ad[i],{c:'p'+(i+1),hot:o.hot===i,flat:1,fs:.64})),
      Z.map((z,i)=>i<k&&Array.from({length:i+1},(_x,j)=>[j<i?B('x'+i+j,-2+j*2,0,z,1.4,.6,1.4,_('dizin','index'),{c:'p'+(i+1),flat:1,fs:.62}):B('d'+i,-2+j*2,0,z,1.6,.6,1.4,_('veri','data'),{c:'p3',flat:1,fs:.62}),
          L('l'+i+j,[[j?-2+(j-1)*2+.7:-3.3,.35,z],[-2+j*2-(j<i?.7:.9),.35,z]],{c:o.hot===i?'accent':'muted',th:.05,flow:o.hot===i})])),
      Z.map((z,i)=>i<k&&T('n'+i,-2+i*2+4+(i>2?.8:0),.6,z,sayi(ADET[i])+_(' blok\n= ',' blocks\n= ')+boyut(ADET[i]),{pill:1,c:o.hot===i?'accent':'ink',mono:1,fs:.6})),
      o.top&&T('top',-.6,1.6,-6,o.top,{pill:1,c:'accent',fs:.7,mono:1})]};

  /* 5: rastgele erişim maliyeti ve bit haritası */
  const HEDEF=5000;
  const okuma={bit:1,bag:HEDEF+1,fat:1,ino:HEDEF<DOGRUDAN?1:HEDEF<DOGRUDAN+KAT?2:HEDEF<DOGRUDAN+KAT+KAT**2?3:4};
  const maliyet=(n)=>[[_('bitişik','contiguous'),okuma.bit,'p1'],[_('bağlı','linked'),okuma.bag,'bad'],['FAT',okuma.fat,'p5'],['inode',okuma.ino,'p2']].map(([s,v,c],i)=>{const x=-4.8+i*3.2,on=i<n,h=on?Math.max(.3,v/okuma.bag*5):.25;
    return[B('m'+i,x,0,0,2,h,2,'',{c,ghost:!on,hot:on&&i===n-1,flat:1}),T('mv'+i,x,h+.6,0,on?sayi(v):'?',{pill:1,mono:1,fs:.55}),T('mn'+i,x,.2,2.2,s,{pill:1,fs:.46})]});
  const BITS='110111001101000011100011';
  const ILK=BITS.indexOf('0');
  const DISK=2**40, BLOKSAY=DISK/BLOK, HARITA=BLOKSAY/8/2**20;
  const harita=(o={})=>[[...BITS].map((b,i)=>B('h'+i,-5.2+(i%8)*1.5,0,-2+Math.floor(i/8)*1.7,1.3,.45,1.5,b,{c:b==='1'?'p4':'idle',hot:o.ara&&i===ILK,flat:1,mono:1,fs:.7})),
    T('hb',0,1.4,-3.8,_('1 = dolu, 0 = boş','1 = used, 0 = free'),{pill:1,fs:.46}),
    o.not&&T('not',0,.6,4.6,o.not,{pill:1,c:'accent',fs:.48,mono:1})];

  return{id:'blok-ayirma',goal:_('Bir dosyanın blokları diskte nereye konur ve sonradan nasıl bulunur?','Where are a file’s blocks placed on disk, and how are they found again?'),
  steps:[
   {t:_('Bitişik ayırma','Contiguous allocation'),cam:[12,52],body:[
     _('**Bitişik ayırma** dosyaya ardışık bloklar verir; dizinde yalnız başlangıç ve uzunluk tutulur. i. blok, başlangıç + i’dir.','**Contiguous allocation** gives a file consecutive blocks; the directory stores only the start and the length. Block i is simply start + i.'),
     _('Okuma hızlıdır, ama boş yer parçalara bölünür (**dış parçalanma**) ve dosyayı büyütmek zordur.','Reads are fast, but free space breaks into pieces (**external fragmentation**) and growing a file is hard.')],
    frames:[F(_('Her dosya diskte kesintisiz bir dizi blok kaplar.','Each file occupies one unbroken run of blocks.'),bitisik()),
     F(_('b’nin 2. bloğu (sıfırdan sayarak) = 8 + 2 = 10. Tek okuma.','Block 2 of b (counting from zero) = 8 + 2 = 10. One read.'),bitisik({ent:1,hot:[10]})),
     F(_('a büyümek istiyor: yanındaki 5, 6, 7 boş, sonrası dolu.','a wants to grow: blocks 5, 6, 7 are free, then comes a used one.'),bitisik({ent:0,hot:[5,6,7]})),
     F(_('b silinince 4 blok boşalır ve komşu boşluklarla birleşir.','Deleting b frees 4 blocks, which join the free space around them.'),bitisik({sil:1,hot:[8,9,10,11]})),
     F(_(BOS.length+' blok boş, ama '+ISTEK+' blokluk kesintisiz yer yok.',BOS.length+' blocks are free, yet there is no run of '+ISTEK+'.'),bitisik({sil:1,hot:EN,not:_('en uzun boşluk: ','longest gap: ')+EN.length+' < '+ISTEK}))]},
   {t:_('Bağlı ayırma ve FAT','Linked allocation and FAT'),cam:[12,52],body:[
     _('**Bağlı ayırma**da her blok sonrakinin numarasını taşır. Dış parçalanma yoktur, ama i. bloğa ulaşmak için zinciri baştan izlemek gerekir.','In **linked allocation** each block holds the number of the next. There is no external fragmentation, but reaching block i means following the chain from the start.'),
     _('**FAT** işaretçileri bloklardan çıkarıp tek tabloda toplar. Tablo bellekteyse zincir disk okumadan izlenir; bedeli tablonun kapladığı bellektir.','**FAT** moves the pointers out of the blocks into one table. If the table is in memory the chain is followed without disk reads, at the price of that memory.')],
    frames:[F(_('Dizin yalnız ilk bloğu bilir: 4.','The directory knows only the first block: 4.'),bagli(0)),
     F(_('4 numaralı blok okunur; içinde “sonraki 17” yazar.','Block 4 is read; it says “next is 17”.'),bagli(2)),
     F(_('Dosyanın 3. indisli bloğu için dört okuma gerekti.','Getting the block at index 3 took four reads.'),bagli(4,{not:_('4 disk okuması','4 disk reads')})),
     F(_('FAT: aynı zincir tabloda durur.','FAT: the same chain lives in a table.'),bagli(0,{fat:1})),
     F(_('Zincir bellekte izlenir, diskten yalnız hedef blok okunur.','The chain is walked in memory and only the target is read from disk.'),bagli(4,{fat:1,not:_('1 disk okuması','1 disk read')}))]},
   {t:_('Dizinli ayırma: inode','Indexed allocation: the inode'),cam:[8,56],body:[
     _('**Dizinli ayırma**, dosyanın blok numaralarını bir dizin yapısında toplar. UNIX inode’u bunu kademeli yapar.','**Indexed allocation** gathers a file’s block numbers in an index structure. The UNIX inode does this in levels.'),
     _('Küçük dosyalar **doğrudan** işaretçilerle tek adımda bulunur. Büyük dosyalar için işaretçi dolu **dolaylı bloklar** eklenir.','Small files are reached in one step through **direct** pointers. Large files add **indirect blocks**, which are blocks full of pointers.')],
    frames:[F(_('inode’da 12 doğrudan ve 3 dolaylı işaretçi (örnek düzen).','The inode has 12 direct and 3 indirect pointers (example layout).'),ino(0)),
     F(_('Doğrudan: işaretçi veriyi gösterir.','Direct: the pointer points at data.'),ino(1,{hot:0})),
     F(_('Tek dolaylı: arada işaretçi dolu bir blok var.','Single indirect: one block of pointers sits in between.'),ino(2,{hot:1})),
     F(_('Çift dolaylı: iki kademe dizin bloğu.','Double indirect: two levels of index blocks.'),ino(3,{hot:2})),
     F(_('Üçlü dolaylı: üç kademe. Büyük dosyalar için.','Triple indirect: three levels, for very large files.'),ino(4,{hot:3}))]},
   {t:_('En büyük dosya hesabı','Computing the largest file'),cam:[8,56],body:[
     _('Blok '+BLOK+' bayt, işaretçi '+PTR+' bayt ise bir dizin bloğu '+BLOK+'/'+PTR+' = '+KAT+' numara tutar. Kademeler 12, '+KAT+', '+KAT+'², '+KAT+'³ blok verir.','With '+BLOK+'-byte blocks and '+PTR+'-byte pointers one index block holds '+BLOK+'/'+PTR+' = '+KAT+' numbers. The levels give 12, '+KAT+', '+KAT+'², '+KAT+'³ blocks.'),
     _('Toplamı blok boyutuyla çarp. Bu, yalnız işaretçi yapısının sınırıdır; gerçek dosya sistemleri başka alanlarla daha düşük sınır koyabilir.','Multiply the total by the block size. This is only the limit of the pointer structure; real file systems may impose a lower one through other fields.')],
    frames:[F(_('Doğrudan bloklar: 12 × 4 KiB = '+boyut(DOGRUDAN)+'.','Direct blocks: 12 × 4 KiB = '+boyut(DOGRUDAN)+'.'),ino(1,{hot:0})),
     F(_('Tek dolaylı '+sayi(KAT)+' blok daha ekler: '+boyut(KAT)+'.','Single indirect adds '+sayi(KAT)+' more blocks: '+boyut(KAT)+'.'),ino(2,{hot:1})),
     F(_('Çift dolaylı: '+KAT+'² blok = '+boyut(KAT**2)+'.','Double indirect: '+KAT+'² blocks = '+boyut(KAT**2)+'.'),ino(3,{hot:2})),
     F(_('Üçlü dolaylı: '+KAT+'³ blok = '+boyut(KAT**3)+'.','Triple indirect: '+KAT+'³ blocks = '+boyut(KAT**3)+'.'),ino(4,{hot:3})),
     F(_('Toplam '+sayi(TOPLAM)+' blok, yaklaşık '+TIB.toFixed(0)+' TiB.','In total '+sayi(TOPLAM)+' blocks, about '+TIB.toFixed(0)+' TiB.'),ino(4,{top:sayi(TOPLAM)+' × 4 KiB\n≈ '+TIB.toFixed(0)+' TiB'}))]},
   {t:_('Erişim maliyeti ve boş alan','Access cost and free space'),cam:[16,40],key:2,body:[
     _(sayi(HEDEF)+' indisli bloğu rastgele okumak (dizin girdisi, inode ve FAT bellekte): bitişik 1, bağlı '+sayi(okuma.bag)+', FAT 1, inode '+okuma.ino+' disk okuması. Blok çift dolaylı bölgededir: iki dizin bloğu + veri.','Random read of the block at index '+sayi(HEDEF)+' (directory entry, inode and FAT in memory): contiguous 1, linked '+sayi(okuma.bag)+', FAT 1, inode '+okuma.ino+' disk reads. It lies in the double-indirect range: two index blocks plus the data.'),
     _('Boş bloklar **bit haritası** ile izlenir: blok başına 1 bit. 1 TiB disk ve 4 KiB blokta harita '+HARITA+' MiB eder.','Free blocks are tracked with a **bitmap**, one bit per block. For a 1 TiB disk with 4 KiB blocks it takes '+HARITA+' MiB.')],
    frames:[F(_('Bitişik ayırmada hedef doğrudan hesaplanır.','With contiguous allocation the target is computed directly.'),maliyet(1)),
     F(_('Bağlı listede önceki '+sayi(HEDEF)+' blok tek tek okunur.','A linked list reads the '+sayi(HEDEF)+' preceding blocks one by one.'),maliyet(2)),
     F(_('FAT 1, inode '+okuma.ino+' okuma ister.','FAT needs 1 read, the inode '+okuma.ino+'.'),maliyet(4)),
     F(_('Bit haritasında her blok için tek bit vardır.','The bitmap has a single bit for every block.'),harita()),
     F(_('Boş blok aramak, ilk 0 bitini bulmaktır: blok '+ILK+'.','Finding a free block means finding the first 0 bit: block '+ILK+'.'),harita({ara:1,not:_('ilk boş: ','first free: ')+ILK}))]}],
  quiz:{q:_('Blok 1 KiB, işaretçi 4 bayt. Tek bir dolaylı blok kaç baytlık veriyi adresler?','Blocks are 1 KiB and pointers 4 bytes. How much data can one single indirect block address?'),
   a:['4 KiB','256 KiB','1 MiB'],ok:1,
   why:_('1024/4 = 256 işaretçi; 256 × 1 KiB = 256 KiB.','1024/4 = 256 pointers; 256 × 1 KiB = 256 KiB.')}};
});
