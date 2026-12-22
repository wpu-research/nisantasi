lesson(()=>{
  /* 1: dosya ve öznitelikleri */
  const oz=(n,o={})=>{
    const A=[[_('ad','name'),_('not.txt','note.txt')],[_('tanıtıcı (inode no)','identifier (inode no)'),'42'],[_('tür','type'),_('düz dosya','regular file')],[_('konum','location'),_('blok 7, 19','blocks 7, 19')],[_('boyut','size'),o.boy||'6000 B'],[_('koruma','protection'),'rw-r-----'],[_('sahip, zaman','owner, times'),o.za||'ayse, 10:02']];
    return[P('pf',-4.4,0,3.4,3.4,_('Dosya','File')),M('doc','f',-4.4,.45,0,{s:2,hot:o.hotf}),
      A.map(([k,v],i)=>i<n&&B('a'+i,2.6,0,-4+i*1.35,7.4,.35,1.15,k+':  '+v,{c:i===0?'p4':'p5',hot:o.hot===i,flat:1,fs:.5}))]};

  /* 2: üç tablo */
  const tablo=(o={})=>{
    const box=(id,x,z,s,c,on,hot)=>B(id,x,.45,z,3.2,.45,1.3,on?s:'',{c,ghost:!on,hot,flat:1,mono:1,fs:.36});
    return[P('pa',-5.4,-.1,3.8,6,_('P1 fd tablosu','P1 fd table')),P('pc',-5.4,6,3.8,2.4,_('P2 fd tablosu','P2 fd table')),
      P('po',.2,1.2,3.8,8,_('Açık dosya tablosu','Open-file table')),P('pi',5.8,1.2,3.8,8,_('inode tablosu','inode table')),
      [0,1,2].map(i=>box('s'+i,-5.4,-2+i*1.45,['0: stdin','1: stdout','2: stderr'][i],'hw',true)),
      box('f3',-5.4,2.35,'3 →','p1',o.a,o.hot==='f3'),
      box('g3',-5.4,6,'3 →','p2',o.b,o.hot==='g3'),
      box('o1',.2,-.6,_('konum ','offset ')+(o.k1??0),'p1',o.a,o.hot==='o1'),
      box('o2',.2,3.4,_('konum ','offset ')+(o.k2??0),'p2',o.b,o.hot==='o2'),
      box('in',5.8,1.4,'inode 42\n'+_('açılış: ','opens: ')+((o.a?1:0)+(o.b?1:0)),'p5',o.a||o.b,o.hot==='in'),
      o.a&&L('l1',[[-3.7,.9,2.35],[-1.5,.9,-.6]],{c:'p1',th:.06}),o.a&&L('l2',[[1.9,.9,-.6],[4.1,.9,1.2]],{c:'p1',th:.06}),
      o.b&&L('l3',[[-3.7,.9,6],[-1.5,.9,3.4]],{c:'p2',th:.06}),o.b&&L('l4',[[1.9,.9,3.4],[4.1,.9,1.6]],{c:'p2',th:.06})]};

  /* 3: ağaç dizin */
  const AG={root:[0,-4.6,'/',null,1],home:[-3.2,-1.8,'home','root',1],etc:[3.2,-1.8,'etc','root',1],ayse:[-5.4,1,'ayse','home',1],ali:[-1.4,1,'ali','home',1],hosts:[3.2,1,'hosts','etc',0],not:[-5.4,3.8,_('not.txt','note.txt'),'ayse',0],foto:[-2.4,3.8,_('foto','photos'),'ali',1]};
  const agac=(yol=[],o={})=>[
    Object.entries(AG).map(([k,[x,z,s,p,d]])=>{const on=yol.includes(k);return B(k,x,0,z,2.2,d?.55:.35,1.3,s,{c:d?'p4':'p3',hot:on,flat:1,mono:1,fs:.44})}),
    Object.entries(AG).filter(e=>e[1][3]).map(([k,[x,z,,p]])=>{const[px,pz]=AG[p],on=yol.includes(k);return L('e'+k,[[px,.2,pz+.7],[px,.2,(pz+z)/2],[x,.2,(pz+z)/2],[x,.2,z-.7]],{plain:1,c:on?'accent':'muted',th:on?.1:.04,flow:on})}),
    o.ad&&T('ad',3.4,.6,4,o.ad,{pill:1,c:'accent',mono:1,fs:.46})];

  /* 4: katı ve sembolik bağ */
  const bag=(o={})=>{
    const n=(o.a?1:0)+(o.h?1:0);
    return[P('pd',-4.6,0,4.2,6.4,_('Dizin girdileri','Directory entries')),
      B('a',-4.6,.45,-2,3.6,.45,1.3,o.a?'a.txt → 42':'',{c:'p1',ghost:!o.a,hot:o.hot==='a',flat:1,mono:1,fs:.4}),
      B('h',-4.6,.45,0,3.6,.45,1.3,o.h?_('kopya → 42','copy → 42'):'',{c:'p2',ghost:!o.h,hot:o.hot==='h',flat:1,mono:1,fs:.4}),
      B('s',-4.6,.45,2,3.6,.45,1.3,o.s?_('kisayol → 57','shortcut → 57'):'',{c:'p4',ghost:!o.s,hot:o.hot==='s',flat:1,mono:1,fs:.4}),
      B('i42',2.2,0,-1,3.4,.9,2,'inode 42\n'+_('bağ sayısı ','link count ')+n,{c:n?'p5':'bad',hot:o.hot==='i',face:'top',flat:1,mono:1,fs:.4}),
      B('veri',6.6,0,-1,2.4,.6,1.8,_('veri\nblokları','data\nblocks'),{c:'p3',ghost:!n,flat:1,fs:.38}),
      o.s&&B('i57',2.2,0,2.6,3.4,.9,2,'inode 57: '+_('yol','path')+'\n"a.txt"',{c:'p4',hot:o.hot==='s',flat:1,mono:1,fs:.38}),
      o.a&&L('la',[[-2.6,.7,-2],[.4,.7,-1.4]],{c:'p1',th:.06}),o.h&&L('lh',[[-2.6,.7,0],[.4,.7,-.6]],{c:'p2',th:.06}),
      o.s&&L('ls',[[-2.6,.7,2],[.4,.7,2.6]],{c:'p4',th:.06}),n>0&&L('ld',[[4,.4,-1],[5.3,.4,-1]],{c:'p5',th:.06}),
      o.iz&&L('iz',[[.8,.6,3.9],[-7.4,.6,3.9],[-7.4,.6,-2],[-6.5,.6,-2]],{c:o.a?'accent':'bad',flow:1,th:.07}),
      o.not&&T('not',1,1.6,-3.8,o.not,{pill:1,c:o.nc||'accent',fs:.48,mono:1})]};

  /* 5: bağlama */
  const bagla=(m,o={})=>{
    const R=[['r',-5,-3,'/'],['h',-6.8,0,'home'],['m',-3.2,0,'mnt'],['u',-3.2,3,'usb']];
    const U=[['ur',4.6,m?3:-1,'/'],['uf',3,m?5.8:1.8,_('foto','photos')],['un',6.2,m?5.8:1.8,'a.pdf']];
    const off=m?-7.8:0;
    const pos={ur:[4.6+off,m?3:-1],uf:[4.6+off-1.3,m?5.8:1.8],un:[4.6+off+1.3,m?5.8:1.8]};
    const e=(id,a,b,c)=>L(id,[[a[0],.2,a[1]+.65],[a[0],.2,(a[1]+b[1])/2],[b[0],.2,(a[1]+b[1])/2],[b[0],.2,b[1]-.65]],{plain:1,c,th:.06});
    return[R.map(([id,x,z,s])=>(!m||id!=='u')&&B(id,x,0,z,2.2,.55,1.3,s,{c:'p4',hot:o.hot&&id==='u',flat:1,mono:1,fs:.44})),
      e('e1',[-5,-3],[-6.8,0],'muted'),e('e2',[-5,-3],[-3.2,0],'muted'),e('e3',[-3.2,0],m?pos.ur:[-3.2,3],m?'accent':'muted'),
      B('ur',pos.ur[0],0,pos.ur[1],2.2,.55,1.3,m?'usb':'/',{c:'p2',hot:m,flat:1,mono:1,fs:.44}),
      B('uf',pos.uf[0],0,pos.uf[1],2.2,.55,1.3,_('foto','photos'),{c:'p2',flat:1,mono:1,fs:.44}),B('un',pos.un[0],0,pos.un[1],2.2,.35,1.3,'a.pdf',{c:'p3',flat:1,mono:1,fs:.44}),
      e('e4',pos.ur,pos.uf,'p2'),e('e5',pos.ur,pos.un,'p2'),
      !m&&T('ut',4.6,1.6,-2.6,_('USB belleğin kendi ağacı','The USB drive’s own tree'),{pill:1,fs:.46}),
      T('yl',3.6,.6,m?1:4.6,o.yol||'/dev/sdb1',{pill:1,c:'accent',mono:1,fs:.46})]};

  return{id:'dosya-dizin',goal:_('Diskteki numaralı bloklar, kullanıcıya nasıl adı olan dosyalar ve klasörler olarak görünür?','How do numbered disk blocks appear to the user as named files and folders?'),
  steps:[
   {t:_('Dosya ve öznitelikleri','A file and its attributes'),cam:[14,46],body:[
     _('**Dosya**, kalıcı depoda adı olan mantıksal veri birimidir. İşletim sistemi içeriğin yanında dosya hakkında bilgi de tutar: **öznitelikler**.','A **file** is a named logical unit of data on persistent storage. Besides the content, the OS keeps information about the file: its **attributes**.'),
     _('UNIX türü sistemlerde ad, öznitelikleri tutan inode’da değil dizin girdisinde durur. Temel işlemler: oluştur, aç, oku, yaz, konumlan, kapat, sil.','On UNIX-like systems the name lives in the directory entry, not in the inode that holds the attributes. Basic operations: create, open, read, write, seek, close, delete.')],
    frames:[F(_('Bir dosya: içerik ve onu tanımlayan bilgiler.','A file: its content and the information describing it.'),oz(1,{hot:0,hotf:1})),
     F(_('Sistem dosyayı adıyla değil, tekil bir numarayla izler.','The system tracks a file by a unique number, not by its name.'),oz(3,{hot:1})),
     F(_('Konum ve boyut: veri hangi bloklarda, kaç bayt.','Location and size: which blocks hold the data, and how many bytes.'),oz(5,{hot:3})),
     F(_('Koruma bitleri, sahip ve zaman damgaları da özniteliktir.','Protection bits, owner and timestamps are attributes too.'),oz(7,{hot:5})),
     F(_('Dosyaya yazınca boyut ve değiştirme zamanı güncellenir.','Writing to the file updates its size and modification time.'),oz(7,{hot:4,boy:'6400 B',za:'ayse, 10:15',hotf:1}))]},
   {t:_('Açık dosya tabloları','Open-file tables'),cam:[10,52],body:[
     _('open() yolu çözer ve küçük bir sayı döndürür: **dosya tanıtıcısı** (fd). Sonraki read ve write yol yerine bu sayıyı kullanır.','open() resolves the path and returns a small number, the **file descriptor** (fd). Later reads and writes use this number instead of the path.'),
     _('UNIX’te üç katman vardır: süreç başına fd tablosu, sistem genelinde **açık dosya tablosu** (okuma konumu) ve bellekteki inode tablosu. İki ayrı open iki ayrı konum demektir.','UNIX has three layers: a per-process fd table, a system-wide **open-file table** (holding the offset) and the in-memory inode table. Two separate opens mean two separate offsets.')],
    frames:[F(_('Başlangıçta 0, 1 ve 2 hazır gelir.','Descriptors 0, 1 and 2 are there from the start.'),tablo()),
     F(_('P1 dosyayı açar: fd 3, konum 0.','P1 opens the file: fd 3, offset 0.'),tablo({a:1,hot:'f3'})),
     F(_('P1 100 bayt okur; konum 100 olur.','P1 reads 100 bytes; the offset becomes 100.'),tablo({a:1,k1:100,hot:'o1'})),
     F(_('P2 aynı dosyayı kendisi açar: ayrı konum, aynı inode.','P2 opens the same file itself: its own offset, the same inode.'),tablo({a:1,b:1,k1:100,hot:'o2'})),
     F(_('P2’nin okuması P1’in konumunu değiştirmez.','P2 reading does not move P1’s offset.'),tablo({a:1,b:1,k1:100,k2:40,hot:'o2'})),
     F(_('inode açılış sayısını tutar; sıfıra inmeden bellekten atılmaz.','The inode counts the opens and stays in memory until the count is zero.'),tablo({a:1,b:1,k1:100,k2:40,hot:'in'}))]},
   {t:_('Ağaç yapılı dizin','Tree-structured directories'),cam:[8,52],body:[
     _('**Dizin**, adları dosya numaralarına eşleyen özel bir dosyadır. Dizinler iç içe konabildiği için yapı bir ağaç olur.','A **directory** is a special file mapping names to file numbers. Since directories can be nested, the structure forms a tree.'),
     _('**Mutlak yol** kökten (/) başlar. **Göreli yol** sürecin çalışma dizininden başlar.','An **absolute path** starts at the root (/). A **relative path** starts at the process’s working directory.')],
    frames:[F(_('Kök dizin, altında alt dizinler ve dosyalar.','The root directory with subdirectories and files below it.'),agac()),
     F(_('Mutlak yol çözümü kökten başlar.','Resolving an absolute path starts at the root.'),agac(['root'],{ad:'/'})),
     F(_('Her adımda ad o dizinin içinde aranır.','At each step the name is looked up inside that directory.'),agac(['root','home'],{ad:'/home'})),
     F(_('Sonunda dosyaya ulaşılır.','Finally the file is reached.'),agac(['root','home','ayse','not'],{ad:_('/home/ayse/not.txt','/home/ayse/note.txt')})),
     F(_('Çalışma dizini /home/ayse ise yalnız “not.txt” yeter.','If the working directory is /home/ayse, “note.txt” is enough.'),agac(['ayse','not'],{ad:_('not.txt','note.txt')}))]},
   {t:_('Katı bağ ve sembolik bağ','Hard links and symbolic links'),cam:[12,50],body:[
     _('**Katı bağ**, aynı inode’u gösteren ikinci bir dizin girdisidir. Dosya ancak bağ sayısı 0 olunca (ve kimse açık tutmuyorsa) silinir.','A **hard link** is a second directory entry pointing at the same inode. The file is removed only when the link count is 0 (and no one has it open).'),
     _('**Sembolik bağ**, içinde hedefin yolu yazan ayrı bir dosyadır. Hedef silinirse boşa düşer. Katı bağ başka dosya sistemine uzanamaz, sembolik bağ uzanır.','A **symbolic link** is a separate file containing the target’s path. It dangles if the target is removed. A hard link cannot cross file systems; a symbolic link can.')],
    frames:[F(_('a.txt adlı girdi 42 numaralı inode’u gösterir.','The entry a.txt points at inode 42.'),bag({a:1})),
     F(_('ln a.txt kopya: yeni ad, aynı inode, bağ sayısı 2.','ln a.txt copy: a new name, the same inode, link count 2.'),bag({a:1,h:1,hot:'h',not:_('ln a.txt kopya','ln a.txt copy')})),
     F(_('ln -s a.txt kisayol: içinde yalnız yol yazan yeni bir inode.','ln -s a.txt shortcut: a new inode containing only a path.'),bag({a:1,h:1,s:1,hot:'s',iz:1,not:_('ln -s a.txt kisayol','ln -s a.txt shortcut')})),
     F(_('rm a.txt: bağ sayısı 1 olur, veri kopya adıyla yaşar.','rm a.txt: the link count drops to 1 and the data lives on as copy.'),bag({h:1,s:1,hot:'i',not:'rm a.txt'})),
     F(_('Sembolik bağ artık olmayan bir adı gösteriyor: kırık bağ.','The symbolic link now names something that does not exist: a broken link.'),bag({h:1,s:1,hot:'s',iz:1,not:_('a.txt yok','no a.txt'),nc:'bad'}))]},
   {t:_('Bağlama (mount)','Mounting'),cam:[10,52],body:[
     _('Bir diskteki dosya sistemi kullanılmadan önce **bağlanır**: kendi kökü, mevcut ağaçtaki bir dizine (bağlama noktası) takılır.','Before use, the file system on a disk is **mounted**: its root is attached to a directory of the existing tree, the mount point.'),
     _('Bundan sonra yollar kesintisiz sürer. UNIX tek ağaç kullanır; Windows alışılmış olarak her birime bir sürücü harfi verir.','From then on paths continue seamlessly. UNIX uses a single tree; Windows traditionally gives each volume a drive letter.')],
    frames:[F(_('Solda sistemin ağacı, sağda henüz bağlanmamış USB.','The system tree on the left, the not yet mounted USB drive on the right.'),bagla(0)),
     F(_('Bağlama noktası olarak /mnt/usb seçilir.','/mnt/usb is chosen as the mount point.'),bagla(0,{hot:1,yol:'mount /dev/sdb1 /mnt/usb'})),
     F(_('Bağlanınca USB’nin kökü o dizinin yerine geçer.','Once mounted, the root of the USB drive takes that directory’s place.'),bagla(1)),
     F(_('Dosyalarına artık /mnt/usb/a.pdf yoluyla erişilir.','Its files are now reached as /mnt/usb/a.pdf.'),bagla(1,{yol:'/mnt/usb/a.pdf'}))]}],
  quiz:{q:_('a.txt’nin bir katı bağı ve bir sembolik bağı var. a.txt silinirse ne olur?','a.txt has one hard link and one symbolic link. What happens if a.txt is removed?'),
   a:[_('İki bağ da bozulur','Both links break'),_('Katı bağ veriye erişir, sembolik bağ kırılır','The hard link still reaches the data; the symbolic link breaks'),_('Sembolik bağ çalışır, katı bağ kırılır','The symbolic link works; the hard link breaks')],ok:1,
   why:_('Katı bağ inode’u gösterir ve bağ sayısı hâlâ 1’dir; sembolik bağ yalnız silinen adı saklar.','The hard link points at the inode, whose count is still 1; the symbolic link only stores the removed name.')}};
});
