lesson(()=>{
  /* bir dosyaya blok ekleme: D (veri), I (inode), B (veri bit haritası). 2^3 çökme durumu */
  const durumlar=[0,1,2,3,4,5,6,7].map(m=>({D:!!(m&1),I:!!(m&2),B:!!(m&4)}));
  const tutarsiz=s=>s.I!==s.B, cop=s=>s.I&&s.B&&!s.D;
  const NT=durumlar.filter(tutarsiz).length, NC=durumlar.filter(cop).length;

  /* 1-2: üç yapı */
  const AD={B:_('bit haritası','bitmap'),I:'inode',D:_('veri bloğu','data block')};
  const uc=(s,o={})=>{
    const V={B:[_('blok 5: boş','block 5: free'),_('blok 5: dolu','block 5: used')],I:[_('işaretçi: 4','pointers: 4'),_('işaretçi: 4, 5','pointers: 4, 5')],D:[_('çöp','garbage'),_('yeni veri','new data')]};
    return[[['B',-4.8,'p6'],['I',0,'p2'],['D',4.8,'p3']].map(([k,x,c])=>[P('p'+k,x,0,4.2,3.2,AD[k],{hot:o.hot===k}),
        B(k,x,.45,0,3.4,.8,2.2,V[k][s[k]?1:0],{c:s[k]?c:'hw',hot:o.hot===k,flat:1,fs:.46})]),
      o.cr&&T('cr',0,3,-.6,_('✗ elektrik kesildi','✗ power failed'),{pill:1,c:'bad',fs:.56}),
      o.not&&T('not',0,.3,3,o.not,{pill:1,c:o.nc||'bad',fs:.5})]};

  /* 3: fsck taraması */
  const fsck=(n,o={})=>[Array.from({length:12},(_x,i)=>B('g'+i,-6.6+i*1.2,0,0,1.05,.6,2,'',{c:i<n?(i===8&&o.bul?(o.on?'ok':'bad'):'p5'):'idle',hot:i===n-1||(i===8&&o.bul),flat:1})),
    M('gear','gr',-6.6+Math.max(0,n-1)*1.2,1.3,0,{s:1.1,hot:1}),T('fs',-6.6+Math.max(0,n-1)*1.2,2.8,0,'fsck',{pill:1,c:'accent',mono:1,fs:.5}),
    T('dt',0,.3,2.2,o.not||_('bütün disk yapıları','all on-disk structures'),{pill:1,c:o.nc||'ink',fs:.5})];

  /* 4-5: günlük ve asıl yerler */
  const J=[['tb','TxB',-5.6,'kern'],['ji','I',-2.8,'p2'],['jb','B',0,'p6'],['jd','D',2.8,'p3'],['te','commit',5.6,'gold']];
  const H=[['I',-2.8,'p2'],['B',0,'p6'],['D',2.8,'p3']];
  const wal=(j,h,o={})=>[
    P('pj',0,-2.4,14.4,2.6,_('Günlük (journal)','Journal'),{hot:o.hj}),P('ph',0,2.4,10,2.6,_('Asıl yerler','Final locations'),{hot:o.hh}),
    J.map(([id,s,x,c],i)=>{const on=j.includes(id);return B(id,x,.45,-2.4,2.4,.6,1.6,on?s:'',{c,ghost:!on,hot:o.yeni&&o.yeni.includes(id),flat:1,fs:.5,mono:1})}),
    H.map(([k,x,c])=>{const on=h.includes(k);return B('h'+k,x,.45,2.4,2.4,.6,1.6,on?k+_(' yeni',' new'):k+_(' eski',' old'),{c:on?c:'hw',hot:o.yeni&&o.yeni.includes('h'+k),flat:1,fs:.46})}),
    o.ok&&L('cp',[[0,.9,-1],[0,.9,1.1]],{c:'accent',flow:1,th:.1}),
    o.cr&&T('cr',-7,.8,.2,_('✗ çökme','✗ crash'),{pill:1,c:'bad',fs:.56}),
    o.not&&T('not',6.6,1.4,2,o.not,{pill:1,c:o.nc||'accent',fs:.5})];

  /* 5b: kopyala-yaz ağacı */
  const cow=(k)=>[
    B('root',0,0,-4.4,3,.6,1.4,k>=3?_('kök → yeni','root → new'):_('kök → eski','root → old'),{c:'kern',hot:k===3,flat:1,fs:.44}),
    B('oi',-3.4,0,-1.2,3,.55,1.4,_('eski inode','old inode'),{c:'hw',dim:k>=3,flat:1,fs:.44}),
    B('od',-3.4,0,2,3,.55,1.4,_('eski veri','old data'),{c:'hw',dim:k>=3,flat:1,fs:.44}),
    B('ni',3.4,0,-1.2,3,.55,1.4,k>=2?_('yeni inode','new inode'):'',{c:'p2',ghost:k<2,hot:k===2,flat:1,fs:.44}),
    B('nd',3.4,0,2,3,.55,1.4,k>=1?_('yeni veri','new data'):'',{c:'p3',ghost:k<1,hot:k===1,flat:1,fs:.44}),
    L('r',[[0,.3,-3.5],[k>=3?3.4:-3.4,.3,-2.1]],{c:'accent',th:.09,flow:k===3}),
    L('o',[[-3.4,.3,-.4],[-3.4,.3,1.1]],{c:'muted',th:.05}),k>=2&&L('n',[[3.4,.3,-.4],[3.4,.3,1.1]],{c:'p2',th:.07})];

  return{id:'gunlukleme',goal:_('Yazmanın ortasında elektrik giderse dosya sistemi nasıl tutarlı kalır?','If the power fails in the middle of a write, how does the file system stay consistent?'),
  steps:[
   {t:_('Tek ekleme, üç yazma','One append, three writes'),cam:[12,44],body:[
     _('Bir dosyanın sonuna tek blok eklemek üç yapıyı değiştirir: **veri bloğu** (D), **inode** (I) ve **veri bit haritası** (B).','Appending one block to a file changes three structures: the **data block** (D), the **inode** (I) and the **data bitmap** (B).'),
     _('Disk bunları tek bir bölünmez işlem olarak yazmaz. Yazma sırası da garanti değildir; aygıt önbelleği sırayı değiştirebilir.','The disk does not write them as one indivisible operation. Nor is the order guaranteed; the device cache may reorder writes.')],
    frames:[F(_('Başlangıç: inode 4 numaralı bloğu gösteriyor, 5 boş.','Start: the inode points at block 4, and block 5 is free.'),uc({})),
     F(_('D: yeni veri 5 numaralı bloğa yazılır.','D: the new data is written into block 5.'),uc({D:1},{hot:'D'})),
     F(_('I: inode’a 5 numaralı işaretçi eklenir.','I: a pointer to block 5 is added to the inode.'),uc({D:1,I:1},{hot:'I'})),
     F(_('B: bit haritasında 5 dolu yapılır.','B: block 5 is marked used in the bitmap.'),uc({D:1,I:1,B:1},{hot:'B',not:_('tutarlı','consistent'),nc:'ok'}))]},
   {t:_('Arada çökerse','If it crashes in between'),cam:[12,44],key:1,body:[
     _('Üç yazmanın her biri ulaşmış ya da ulaşmamış olabilir: 2³ = '+durumlar.length+' durum. Bunların '+NT+' tanesinde inode ile bit haritası çelişir.','Each of the three writes may or may not have landed: 2³ = '+durumlar.length+' states. In '+NT+' of them the inode and the bitmap contradict each other.'),
     _('**Tutarlılık**, üst verinin kendi içinde çelişmemesidir. Sık hata: tutarlı dosya sisteminde verinin de doğru olduğunu sanmak.','**Consistency** means the metadata does not contradict itself. Common mistake: assuming the data is also correct in a consistent file system.')],
    frames:[F(_('Yalnız D yazıldı: kimse göstermiyor. Tutarlı, ama ekleme kayıp.','Only D landed: nothing points to it. Consistent, but the append is lost.'),uc({D:1},{cr:1,not:_('veri kayıp','data lost')})),
     F(_('Yalnız I: inode çöpü gösteriyor, bit haritası “boş” diyor.','Only I: the inode points at garbage while the bitmap says “free”.'),uc({I:1},{cr:1,not:_('çelişki','contradiction')})),
     F(_('Yalnız B: blok dolu görünüyor, sahibi yok. Yer sızıntısı.','Only B: the block looks used but has no owner. Leaked space.'),uc({B:1},{cr:1,not:_('sızıntı','leak')})),
     F(_('D ve I: veri yerinde, ama blok başkasına da verilebilir.','D and I: the data is there, but the block could be handed out again.'),uc({D:1,I:1},{cr:1,not:_('çelişki','contradiction')})),
     F(_('I ve B: tutarlı görünür, ama dosyada çöp var.','I and B: it looks consistent, yet the file holds garbage.'),uc({I:1,B:1},{cr:1,not:_('çöp veri','garbage data')}))]},
   {t:_('Eski çare: fsck','The old remedy: fsck'),cam:[12,40],body:[
     _('**fsck**, açılışta bütün üst veriyi tarar: süper blok, inode’lar, dizinler ve bit haritalarını birbiriyle karşılaştırıp çelişkileri onarır.','**fsck** scans all metadata at start-up: it cross-checks the superblock, inodes, directories and bitmaps and repairs contradictions.'),
     _('Süresi disk büyüdükçe artar ve kaybolan veriyi geri getiremez; yalnız yapıyı tutarlı hale getirir.','Its running time grows with disk size, and it cannot bring lost data back; it only makes the structure consistent.')],
    frames:[F(_('Çökme sonrası fsck baştan başlar.','After a crash fsck starts from the beginning.'),fsck(1)),
     F(_('Hangi bölgenin bozuk olduğunu bilmez, hepsine bakar.','It does not know which area is damaged, so it checks them all.'),fsck(5)),
     F(_('Bir çelişki bulur: bit dolu, ama gösteren inode yok.','It finds a contradiction: a used bit with no inode pointing there.'),fsck(9,{bul:1,not:_('sahipsiz blok','orphan block'),nc:'bad'})),
     F(_('Onarır: biti boş yapar.','It repairs it by marking the bit free.'),fsck(9,{bul:1,on:1,not:_('onarıldı','repaired'),nc:'ok'})),
     F(_('Yine de sona kadar taramak zorunda.','It still has to scan to the very end.'),fsck(12,{bul:1,on:1}))]},
   {t:_('Yazma öncesi günlük','Write-ahead journaling'),cam:[10,48],key:2,body:[
     _('**Günlükleme**: değişiklik asıl yerine yazılmadan önce **günlüğe** yazılır. Sıra: TxB ve içerik, sonra **commit**, sonra asıl yerlere yazma (**checkpoint**), en son günlüğü boşaltma.','**Journaling**: a change is written to the **journal** before its final place. The order is TxB and contents, then **commit**, then writing to the final places (**checkpoint**), then freeing the journal.'),
     _('Çökmeden sonra commit’i olan işlem **yeniden oynatılır**, olmayan yok sayılır. Commit, içerik kalıcı olduktan sonra yazılmalıdır.','After a crash a transaction with a commit is **replayed** and one without is ignored. The commit must be written only after the contents are durable.')],
    frames:[F(_('1: TxB ve I, B, D günlüğe yazılır; beklenir.','1: TxB and I, B, D go into the journal, and the system waits.'),wal(['tb','ji','jb','jd'],[],{hj:1,yeni:['tb','ji','jb','jd']})),
     F(_('2: commit kaydı yazılır. İşlem artık kesinleşti.','2: the commit record is written. The transaction is now committed.'),wal(['tb','ji','jb','jd','te'],[],{hj:1,yeni:['te'],not:_('kesinleşti','committed'),nc:'ok'})),
     F(_('3: checkpoint, değişiklikler asıl yerlerine yazılır.','3: checkpoint, the changes are written to their final places.'),wal(['tb','ji','jb','jd','te'],['I','B','D'],{hh:1,ok:1,yeni:['hI','hB','hD']})),
     F(_('4: günlükteki yer boşaltılır.','4: the journal space is freed.'),wal([],['I','B','D'],{hj:1})),
     F(_('Commit’ten önce çökme: işlem yok sayılır, asıl yerler eski ve tutarlı.','Crash before commit: ignored; the final places are old and consistent.'),wal(['tb','ji','jb'],[],{cr:1,not:_('yok say','discard'),nc:'bad'})),
     F(_('Commit’ten sonra çökme: günlük yeniden oynatılır.','Crash after commit: the journal is replayed.'),wal(['tb','ji','jb','jd','te'],['I','B','D'],{cr:1,ok:1,yeni:['hI','hB','hD'],not:_('yeniden oynat','replay'),nc:'ok'}))]},
   {t:_('Üst veri günlükleme ve kopyala-yaz','Metadata journaling and copy-on-write'),cam:[12,48],body:[
     _('Veriyi de günlüğe yazmak her veriyi iki kez yazdırır. **Üst veri günlükleme**de (ext4’ün varsayılan ordered kipi) önce D asıl yerine yazılır, günlüğe yalnız I ve B girer.','Journaling the data too writes all data twice. With **metadata journaling** (ext4’s default ordered mode) D goes to its final place first and only I and B are journaled.'),
     _('**Kopyala-yaz** dosya sistemleri (ZFS, Btrfs) eski bloğun üstüne yazmaz: yeni kopyaları yazar, sonra kök işaretçisini tek adımda değiştirir.','**Copy-on-write** file systems (ZFS, Btrfs) never overwrite the old block: they write new copies and then switch the root pointer in one step.')],
    frames:[F(_('Sıralı kip: önce veri asıl yerine yazılır.','Ordered mode: the data is written to its final place first.'),wal([],['D'],{hh:1,yeni:['hD']})),
     F(_('Sonra yalnız üst veri günlüğe girer ve commit edilir.','Then only the metadata is journaled and committed.'),wal(['tb','ji','jb','te'],['D'],{hj:1,yeni:['tb','ji','jb','te']})),
     F(_('Checkpoint: I ve B yerine yazılır. Inode çöpü göstermez.','Checkpoint: I and B are written. The inode never points at garbage.'),wal(['tb','ji','jb','te'],['I','B','D'],{ok:1,yeni:['hI','hB']})),
     F(_('Kopyala-yaz: yeni veri boş bir yere yazılır.','Copy-on-write: new data is written to a free place.'),cow(1)),
     F(_('Yeni inode yeni veriyi gösterir; eski ağaç hâlâ geçerli.','A new inode points to the new data; the old tree is still valid.'),cow(2)),
     F(_('Kök tek yazmayla yeniye döner: ya eski hâl ya yeni hâl.','One write switches the root: you see either the old state or the new.'),cow(3))]}],
  quiz:{q:_('Günlükte TxB, I ve B var, commit kaydı yok ve sistem çöktü. Açılışta ne yapılır?','The journal holds TxB, I and B but no commit record, and the system crashed. What happens at start-up?'),
   a:[_('İşlem yeniden oynatılır','The transaction is replayed'),_('İşlem yok sayılır','The transaction is ignored'),_('Bütün disk silinir','The whole disk is erased')],ok:1,
   why:_('Commit yoksa işlem tamamlanmamıştır. Asıl yerlere henüz yazılmadığı için eski durum tutarlıdır.','Without a commit the transaction is incomplete. Nothing was written to the final places yet, so the old state is consistent.')}};
});
