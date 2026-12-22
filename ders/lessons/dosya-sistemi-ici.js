lesson(()=>{
  /* 1: disk düzeni şeridi */
  const BOL=[['sb',_('süper\nblok','super\nblock'),1.6,'p4'],['ib',_('inode\nharitası','inode\nbitmap'),1.8,'p5'],['db',_('veri\nharitası','data\nbitmap'),1.8,'p6'],['it',_('inode\ntablosu','inode\ntable'),3,'p2'],['da',_('veri blokları','data blocks'),5.4,'p3']];
  const duzen=(hot,o={})=>{let x=-7;return[BOL.map(([id,s,w,c],i)=>{const cx=x+w/2;x+=w+.15;return[B(id,cx,0,0,w,.9,2.6,s,{c,hot:hot===i,face:'top',flat:1,fs:.46}),
      hot===i&&o.ic&&T('ic',cx,1.3,-2.5,o.ic,{pill:1,c:'accent',fs:.46})]}),
    B('boot',-7.9,0,0,1,.9,2.6,'boot',{c:'hw',fs:.34})]};

  /* 2: inode */
  const inode=(n,o={})=>{
    const R=[_('tür, izinler','type, permissions'),_('sahip','owner'),_('boyut: 9000 B','size: 9000 B'),_('zaman damgaları','timestamps'),_('bağ sayısı: 1','link count: 1')];
    return[P('pi',-3.2,0,5,8,_('inode 57','inode 57')),
      R.map((s,i)=>B('r'+i,-3.2,.45,-3+i*1.05,4.2,.4,.9,s,{c:'p5',hot:o.hot===i,flat:1,fs:.4})),
      [120,121,305].map((v,i)=>[B('pt'+i,-4.6+i*1.4,.45,2.7,1.2,.4,1.4,i<n?String(v):'-',{c:'p4',hot:o.ptr===i,flat:1,mono:1,fs:.4}),
        i<n&&B('bk'+i,4.6,0,-2.6+i*2.6,2.4,.8,1.8,_('blok ','block ')+v,{c:'p3',hot:o.ptr===i,flat:1,fs:.4}),
        i<n&&L('l'+i,[[-4.6+i*1.4,1,2.7],[3.3,1,-2.6+i*2.6]],{c:o.ptr===i?'accent':'muted',th:.05,flow:o.ptr===i})]),
      o.ad&&T('ad',-3.2,.2,6.4,o.ad,{pill:1,c:'bad',fs:.46})]};

  /* 3: yol çözümü: /ders/os.txt */
  const ZIN=[['i2','inode 2\n(/)'],['d2',_('/ verisi','/ data')+'\n'+_('ders','course')+' → 12'],['i12','inode 12\n('+_('ders','course')+')'],['d12',_('ders verisi','course data')+'\nos.txt → 57'],['i57','inode 57\n(os.txt)'],['dd',_('dosya verisi','file data')]];
  const OKUMA=ZIN.length-1;
  const yolC=(n)=>[P('pt',0,-2,14.8,3,_('inode tablosu','inode table')),P('pd',0,2.6,14.8,3,_('veri blokları','data blocks')),
    ZIN.map(([id,s],i)=>{const on=i<n,x=-5.5+i*2.2,z=i%2?2.6:-2;return B(id,x,.45,z,3.4,.5,2.2,on?s:'',{c:i===5?'p3':i%2?'p4':'p5',ghost:!on,hot:i===n-1,flat:1,fs:.5})}),
    n>0&&K('tok',-5.5+(n-1)*2.2,1.1,(n-1)%2?1.2:-.6,String(n)),
    n>1&&L('iz',ZIN.slice(0,n).map((e,i)=>[-5.5+i*2.2,1,i%2?1.45:-.85]),{c:'accent',th:.05}),
    T('pp',0,3,-4.6,_('/ders/os.txt','/course/os.txt'),{pill:1,c:'accent',mono:1,fs:.55})];

  /* 4: dosya oluşturma: hangi yapılar yazılır */
  const olustur=(k)=>{
    const S=[['ib',_('inode haritası','inode bitmap'),_('57: dolu','57: used'),-5.4,-2.4,'p5'],['it','inode 57',_('yeni kayıt','new record'),0,-2.4,'p2'],['dv',_('dizin verisi','directory data'),_('yeni.txt → 57','new.txt → 57'),5.4,-2.4,'p4'],['di',_('dizin inode’u','directory inode'),_('boyut, zaman','size, time'),5.4,2,'p6']];
    return[S.map(([id,ad,v,x,z,c],i)=>[P('p'+id,x,z,4.4,2.8,ad,{hot:i===k-1}),B(id,x,.45,z,3.4,.55,1.8,i<k?v:_('eski','old'),{c:i<k?c:'hw',hot:i===k-1,flat:1,fs:.44})]),
      M('app','ap',-5.4,0,2.6,{label:'touch',hot:k===0}),
      k>0&&K('tok',S[k-1][3],1.7,S[k-1][4],String(k))]};

  /* 5: VFS */
  const vfs=(o={})=>{
    const F_=[['ext4',-4.4,'disk','p2'],['FAT32',0,'ssd','p4'],['NFS',4.4,'server','p5']];
    return[B('app',0,0,-6,7,2.8,1.2,_('Uygulama: open, read, write','Application: open, read, write'),{c:'usr',face:'front',hot:o.at===0,flat:1,fs:.44}),
      B('v',0,0,-3.6,12.4,1.7,1.2,_('VFS: sanal dosya sistemi','VFS: virtual file system'),{c:'kern',face:'front',hot:o.at===1,flat:1,fs:.48}),
      F_.map(([s,x,m,c],i)=>[B('f'+i,x,0,-1.2,3.6,.9,1.2,s,{c,face:'front',hot:o.at===2&&o.i===i,flat:1,fs:.46}),
        P('pm'+i,x,3.2,3.2,2.6,[_('yerel disk','local disk'),_('USB bellek','USB drive'),_('ağ sunucusu','network server')][i]),M(m,'m'+i,x,.45,3.2,{hot:o.at===3&&o.i===i})]),
      o.pk&&K('tok',...o.pk)]};

  return{id:'dosya-sistemi-ici',goal:_('Boş bir disk bölümü hangi yapılarla dosya sistemine dönüşür ve bir yol nasıl çözülür?','Which structures turn an empty partition into a file system, and how is a path resolved?'),
  steps:[
   {t:_('Diskteki düzen','The on-disk layout'),cam:[8,48],body:[
     _('Biçimlendirme, bölümü sabit alanlara ayırır. **Süper blok** dosya sisteminin kimliğidir: tür, blok boyutu, toplam blok ve inode sayısı.','Formatting divides the partition into areas. The **superblock** is the identity of the file system: type, block size, numbers of blocks and inodes.'),
     _('**Bit haritaları** hangi inode ve veri bloğunun boş olduğunu tek bitle tutar. Bu, sade bir örnek düzendir; gerçek sistemler bunu gruplara bölüp süper bloğu yedekler.','**Bitmaps** record with one bit each which inodes and data blocks are free. This is a simplified layout; real systems split it into groups and keep backup superblocks.')],
    frames:[F(_('Bir bölümün sade düzeni: önde üst veri, sonda veri blokları.','A simple partition layout: metadata first, data blocks last.'),duzen(-1)),
     F(_('Süper blok bozulursa dosya sistemi bağlanamaz.','If the superblock is damaged, the file system cannot be mounted.'),duzen(0,{ic:_('blok boyutu, sayılar','block size, counts')})),
     F(_('inode haritası: hangi inode numaraları dolu?','inode bitmap: which inode numbers are in use?'),duzen(1,{ic:'1 1 1 0 0 1'})),
     F(_('Veri haritası: hangi veri blokları dolu?','Data bitmap: which data blocks are in use?'),duzen(2,{ic:'1 0 1 1 0 0'})),
     F(_('inode tablosu: her dosya için bir kayıt.','inode table: one record per file.'),duzen(3,{ic:_('sabit boyutlu kayıtlar','fixed-size records')})),
     F(_('Geri kalan alan dosya ve dizin içeriklerine ayrılır.','The rest holds the contents of files and directories.'),duzen(4,{ic:_('içerik','content')}))]},
   {t:_('inode: dosyanın kimlik kartı','The inode: a file’s record'),cam:[18,46],body:[
     _('**inode**, bir dosyanın boyutunu, izinlerini, sahibini, zamanlarını ve veri bloklarının yerini tutar.','An **inode** holds a file’s size, permissions, owner, times and the locations of its data blocks.'),
     _('Dosya adı inode’da **yoktur**; ad, dizin girdisinde inode numarasıyla eşleşir. Ad değiştirmek bu yüzden veri bloklarına dokunmaz.','The file name is **not** in the inode; a directory entry pairs the name with the inode number. Renaming therefore leaves the data blocks alone.')],
    frames:[F(_('57 numaralı inode: dosya hakkındaki bilgiler.','Inode 57: the information about the file.'),inode(0)),
     F(_('9000 baytlık dosyaya 4 KiB bloklardan 3 tane gerekir.','A 9000-byte file needs 3 blocks of 4 KiB.'),inode(0,{hot:2})),
     F(_('İlk işaretçi ilk veri bloğunu gösterir.','The first pointer points at the first data block.'),inode(1,{ptr:0})),
     F(_('Bloklar diskte yan yana olmak zorunda değil.','The blocks need not be next to each other on disk.'),inode(3,{ptr:2})),
     F(_('Dikkat: listede dosyanın adı yok.','Note that the file name is nowhere in this list.'),inode(3,{ad:_('ad burada değil','no name here')}))]},
   {t:_('Yol çözümü adım adım','Path resolution step by step'),cam:[10,52],body:[
     _('/ders/os.txt açılırken çekirdek kökten başlar. Kökün inode numarası bellidir (ext ailesinde 2).','To open /course/os.txt the kernel starts at the root, whose inode number is known in advance (2 in the ext family).'),
     _('Her dizin için önce inode, sonra veri bloğu okunur. Önbellek boşken ilk veri baytından önce '+OKUMA+' disk okuması gerekir; bu yüzden sonuçlar önbelleğe alınır.','Each directory costs an inode read and then a data read. With a cold cache, '+OKUMA+' disk reads come before the first byte of data, which is why the results are cached.')],
    frames:[F(_('1. okuma: kök dizinin inode’u.','Read 1: the inode of the root directory.'),yolC(1)),
     F(_('2. okuma: kökün verisi; “ders” adı 12 numaraya bağlı.','Read 2: the root’s data; the name “course” maps to 12.'),yolC(2)),
     F(_('3. okuma: 12 numaralı inode, ders dizini.','Read 3: inode 12, the course directory.'),yolC(3)),
     F(_('4. okuma: ders’in verisi; os.txt 57 numarada.','Read 4: the data of course; os.txt is number 57.'),yolC(4)),
     F(_('5. okuma: dosyanın inode’u. İzinler burada denetlenir.','Read 5: the file’s inode. Its permissions are checked here.'),yolC(5)),
     F(_('Artık dosyanın veri blokları okunabilir.','Now the data blocks of the file can be read.'),yolC(6))]},
   {t:_('Dosya oluşturmanın bedeli','The cost of creating a file'),cam:[14,48],body:[
     _('Boş bir dosya yaratmak bile birkaç ayrı yapıyı değiştirir: inode haritası, yeni inode, dizinin verisi ve dizinin inode’u.','Even creating an empty file changes several separate structures: the inode bitmap, the new inode, the directory data and the directory inode.'),
     _('Bu yazmalar diske tek seferde gitmez. Arada elektrik kesilirse yapılar birbiriyle çelişebilir; günlükleme bu sorunu çözer.','These writes do not reach the disk in one go. A power cut in between can leave the structures contradicting each other; journaling addresses this.')],
    frames:[F(_('touch yeni.txt: dört yapı güncellenecek.','touch new.txt: four structures will be updated.'),olustur(0)),
     F(_('Boş bir inode seçilir ve haritada işaretlenir.','A free inode is chosen and marked in the bitmap.'),olustur(1)),
     F(_('inode 57 ilklendirilir.','Inode 57 is initialised.'),olustur(2)),
     F(_('Dizine “yeni.txt → 57” girdisi eklenir.','The entry “new.txt → 57” is added to the directory.'),olustur(3)),
     F(_('Dizinin kendi inode’u da güncellenir. Veri bloğu henüz yok.','The directory’s own inode is updated too. No data block yet.'),olustur(4))]},
   {t:_('VFS: tek arayüz, çok dosya sistemi','VFS: one interface, many file systems'),cam:[14,40],body:[
     _('**VFS** (sanal dosya sistemi), çekirdekte bütün dosya sistemlerine ortak bir arayüz tanımlayan katmandır.','The **VFS** (virtual file system) is a kernel layer defining one common interface for all file systems.'),
     _('Uygulama aynı read çağrısını kullanır; VFS dosyanın ait olduğu sistemin işlevine yönlendirir. inode’u olmayan FAT bile bu arayüze uydurulur.','The application uses the same read call; the VFS dispatches to the function of the owning file system. Even FAT, which has no inodes, is adapted to this interface.')],
    frames:[F(_('Üç farklı dosya sistemi, tek bir üst arayüz.','Three different file systems under one upper interface.'),vfs()),
     F(_('Uygulama read çağırır; hangi sistem olduğunu bilmez.','The application calls read without knowing which system it is.'),vfs({at:0,pk:[0,3.3,-6]})),
     F(_('VFS dosyanın ext4 üzerinde olduğunu görür.','The VFS sees that the file lives on ext4.'),vfs({at:1,pk:[-4.4,2.2,-3.6]})),
     F(_('ext4 kodu yerel diskten okur.','The ext4 code reads from the local disk.'),vfs({at:2,i:0,pk:[-4.4,1.4,-1.2]})),
     F(_('Aynı çağrı NFS’te ağdaki sunucuya gider.','The same call on NFS goes to a server over the network.'),vfs({at:3,i:2,pk:[4.4,3,3.2]}))]}],
  quiz:{q:_('Önbellek boşken /ders/os.txt dosyasının inode’una ulaşana kadar (o dahil) kaç okuma yapılır?','With a cold cache, how many reads are needed to reach the inode of /course/os.txt, including it?'),
   a:['2','3','5'],ok:2,
   why:_('Kök inode, kök verisi, ders inode’u, ders verisi, os.txt inode’u: 5 okuma.','Root inode, root data, course inode, course data, os.txt inode: 5 reads.')}};
});
