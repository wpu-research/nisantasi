lesson(()=>{
  /* süre örnekleri (mikrosaniye): önbellekte var / yok */
  const HIT=1, MISS=5000, ORAN=[0,0.9,0.99];
  const ort=h=>h*HIT+(1-h)*MISS;
  const fmt=v=>LANG==='tr'?v.toFixed(1).replace('.',','):v.toFixed(1);
  const pct=h=>LANG==='tr'?'%'+Math.round(h*100):Math.round(h*100)+'%';

  /* U biçimli yol: üstte süreç, altta donanım */
  const YER={proc:[-6,-3.6],sys:[-2,-3.6],fs:[2,-3.6],cache:[6,-3.6],blk:[6,.4],drv:[2,.4],ctl:[-2,.4],dsk:[-6,.4]};
  const yol=(o={})=>{
    const lab={proc:_('Süreç','Process'),sys:_('Sistem çağrısı','System call'),fs:_('Dosya sistemi','File system'),cache:_('Sayfa önbelleği','Page cache'),blk:_('Blok katmanı','Block layer'),drv:_('Disk sürücüsü','Disk driver'),ctl:_('Denetleyici','Controller'),dsk:'Disk'};
    const nodes=Object.keys(YER).map(k=>{const[x,z]=YER[k];return P('p_'+k,x,z,3.5,2.6,lab[k],{hot:o.at===k})});
    const mdl=[M('app','ap',-6,.45,-3.6,{label:o.durum||_('çalışıyor','running'),hot:o.at==='proc'}),
      B('bsys',-2,.45,-3.6,1.8,.6,1.4,'read()',{c:'kern',mono:1,hot:o.at==='sys',flat:1,fs:.34}),
      B('bfs',2,.45,-3.6,1.8,.6,1.4,o.map||_('dosya →\nblok','file →\nblock'),{c:'kern',hot:o.at==='fs',flat:1,fs:.3}),
      [0,1,2].map(i=>B('pg'+i,5.2+i*.8,.45,-3.6,.7,.55,1.6,i===1&&o.full?'42':'',{c:i===1&&o.full?'ok':'p3',ghost:i===1&&!o.full,hot:i===1&&o.at==='cache',flat:1,fs:.34})),
      [0,1].map(i=>B('q'+i,5.5+i*1,.45,.4,.9,.5,1.4,i===0?(o.q?'42':''):'17',{c:i===0?'p4':'hw',ghost:i===0&&!o.q,flat:1,fs:.34})),
      M('gear','gr',2,.45,.4,{s:1.1,hot:o.at==='drv'}),
      B('cbuf',-2,.45,.4,1.9,.5,1.4,o.buf?_('veri','data'):_('tampon','buffer'),{c:'p5',hot:o.at==='ctl',flat:1,fs:.34}),
      M('disk','dk',-6,.45,.4,{hot:o.at==='dsk'})];
    const path=o.path&&L('mv',o.path.map(k=>[YER[k][0],1.9,YER[k][1]]),{c:o.back?'p3':'accent',flow:1,th:.08});
    return[nodes,mdl,path,o.pk&&K('tok',YER[o.pk][0],2.3,YER[o.pk][1],o.lbl||''),o.not&&T('nt',o.not[1],3.1,o.not[2],o.not[0],{pill:1,c:o.not[3]||'accent',fs:.4})]};

  /* süre karşılaştırma */
  const sure=(n)=>{
    return ORAN.map((h,i)=>{const v=ort(h),ht=Math.max(.3,v/MISS*4.2),x=-3.6+i*3.6,on=i<n;
      return[B('bar'+i,x,0,0,2.2,on?ht:.3,2.2,'',{c:i===0?'bad':i===1?'p4':'ok',hot:on&&i===n-1,ghost:!on,flat:1}),
        T('v'+i,x,(on?ht:.3)+.6,0,on?fmt(v)+' µs':'?',{pill:1,fs:.42,mono:1}),
        T('h'+i,x,.1,2.3,_('isabet ','hit ratio ')+pct(h),{pill:1,fs:.4})]})};

  return{id:'io-istegi',goal:_('Bir read() çağrısı diske kadar hangi duraklardan geçer ve veri nasıl geri döner?','Which stops does a read() call pass on its way to the disk, and how does the data come back?'),
  steps:[
   {t:_('Yolun haritası','The map of the trip'),cam:[14,48],body:[
     _('Uygulama için okumak tek satırdır: read(fd, tampon, n). Çekirdek içinde ise istek birkaç katmandan sırayla geçer.','To the application, reading is one line: read(fd, buffer, n). Inside the kernel the request passes through several layers in turn.'),
     _('Arka sıra yazılımın üst katmanları, ön sıra diske yakın katmanlar. İstek soldan sağa gider, aşağı iner ve diske döner.','The back row holds the upper software layers and the front row those near the disk. The request goes right, comes down and heads to the disk.')],
    frames:[F(_('Süreç dosyanın bir parçasını istiyor.','The process wants a piece of a file.'),yol({at:'proc',pk:'proc'})),
     F(_('read() sistem çağrısıyla çekirdeğe girilir.','The read() system call enters the kernel.'),yol({at:'sys',pk:'sys',path:['proc','sys']})),
     F(_('Dosya sistemi, dosyadaki konumu disk bloğuna çevirir: blok 42.','The file system turns the file offset into a disk block: block 42.'),yol({at:'fs',pk:'fs',path:['sys','fs'],map:_('konum →\nblok 42','offset →\nblock 42')})),
     F(_('Önce sayfa önbelleğine bakılır.','The page cache is checked first.'),yol({at:'cache',pk:'cache',path:['fs','cache'],map:_('konum →\nblok 42','offset →\nblock 42')}))]},
   {t:_('Önbellekte yok: aşağı in','Cache miss: go down'),cam:[14,48],body:[
     _('**Sayfa önbelleği**, daha önce okunan dosya sayfalarını RAM’de tutar. Aranan sayfa yoksa (ıska) istek diske gitmek zorundadır.','The **page cache** keeps recently read file pages in RAM. If the page is not there (a miss), the request has to go to the disk.'),
     _('Disk yavaş olduğu için süreç **bekleme** durumuna alınır ve işlemci başka sürece geçer. Meşgul bekleme yapılmaz.','Because the disk is slow, the process is put in the **waiting** state and the CPU switches to another one. It does not busy-wait.')],
    frames:[F(_('Iska: 42 numaralı blok bellekte yok.','Miss: block 42 is not in memory.'),yol({at:'cache',pk:'cache',not:[_('ıska','miss'),6,-3.6,'bad']})),
     F(_('Süreç uyutulur, sayfa için boş bir yer ayrılır.','The process goes to sleep and a free page is reserved.'),yol({at:'proc',pk:'cache',durum:_('bekliyor','waiting')})),
     F(_('Blok katmanı isteği disk kuyruğuna ekler.','The block layer adds the request to the disk queue.'),yol({at:'blk',pk:'blk',q:1,path:['cache','blk'],durum:_('bekliyor','waiting')})),
     F(_('Sürücü sırası gelen isteği alır ve DMA’yı hazırlar.','The driver takes the request when its turn comes and sets up DMA.'),yol({at:'drv',pk:'drv',q:1,path:['blk','drv'],durum:_('bekliyor','waiting')})),
     F(_('Komut denetleyiciye yazılır.','The command is written to the controller.'),yol({at:'ctl',pk:'ctl',path:['drv','ctl'],durum:_('bekliyor','waiting')})),
     F(_('Disk bloğu bulup okur. Bu, yolun en uzun kısmıdır.','The disk finds and reads the block. This is the longest part of the trip.'),yol({at:'dsk',pk:'dsk',path:['ctl','dsk'],durum:_('bekliyor','waiting')}))]},
   {t:_('Geri dönüş','The way back'),cam:[14,48],body:[
     _('Veri önce denetleyiciye, sonra **DMA** ile doğrudan sayfa önbelleğine taşınır. Bitince denetleyici kesme üretir.','The data moves to the controller and then by **DMA** straight into the page cache. When finished, the controller raises an interrupt.'),
     _('Kesme işleyicisi süreci **hazır** kuyruğuna koyar. Süreç çalışınca çekirdek veriyi önbellekten kullanıcının tamponuna kopyalar.','The interrupt handler moves the process to the **ready** queue. When it runs, the kernel copies the data from the cache into the user’s buffer.')],
    frames:[F(_('Okunan veri denetleyicinin tamponunda.','The data read is in the controller buffer.'),yol({at:'ctl',pk:'ctl',buf:1,back:1,path:['dsk','ctl'],durum:_('bekliyor','waiting')})),
     F(_('DMA veriyi sayfa önbelleğine yazar; işlemci taşımaz.','DMA writes the data into the page cache; the CPU does not carry it.'),yol({at:'cache',pk:'cache',full:1,back:1,path:['ctl','cache'],durum:_('bekliyor','waiting')})),
     F(_('Kesme gelir; sürücünün işleyicisi isteğin bittiğini kaydeder.','The interrupt arrives; the driver’s handler records that the request is done.'),yol({at:'drv',pk:'drv',full:1,durum:_('bekliyor','waiting'),not:[_('kesme','interrupt'),-.2,.4,'bad']})),
     F(_('Süreç uyandırılır ve hazır kuyruğuna girer.','The process is woken and joins the ready queue.'),yol({at:'proc',pk:'proc',full:1,durum:_('hazır','ready')})),
     F(_('Çekirdek 42 numaralı bloğun verisini kullanıcı tamponuna kopyalar.','The kernel copies the data of block 42 into the user buffer.'),yol({at:'proc',pk:'proc',full:1,back:1,path:['cache','proc'],lbl:_('veri','data')}))]},
   {t:_('Kısa yol: önbellekte var','The shortcut: it is cached'),cam:[14,48],body:[
     _('Aynı sayfa yeniden istenirse yolun alt yarısı hiç çalışmaz: disk, sürücü ve kesme yoktur, süreç uyutulmaz.','If the same page is asked for again, the lower half of the trip never runs: no disk, driver or interrupt, and the process does not sleep.'),
     _('Sık hata: her read() çağrısının diske gittiğini sanmak. write() de genellikle önce önbelleğe yazar; diske sonra aktarılır.','Common mistake: assuming every read() reaches the disk. write() usually goes to the cache first too and reaches the disk later.')],
    frames:[F(_('İkinci read(): istek yine sistem çağrısıyla girer.','A second read(): the request enters through a system call again.'),yol({at:'sys',pk:'sys',full:1,path:['proc','sys']})),
     F(_('Dosya sistemi yine blok 42’yi bulur.','The file system finds block 42 again.'),yol({at:'fs',pk:'fs',full:1,path:['sys','fs'],map:_('konum →\nblok 42','offset →\nblock 42')})),
     F(_('İsabet: sayfa önbellekte duruyor.','Hit: the page is sitting in the cache.'),yol({at:'cache',pk:'cache',full:1,path:['fs','cache'],not:[_('isabet','hit'),6,-3.6,'ok']})),
     F(_('Kopyala ve dön. Diske hiç gidilmedi.','Copy and return. The disk was never touched.'),yol({at:'proc',pk:'proc',full:1,back:1,path:['cache','proc'],lbl:_('veri','data')}))]},
   {t:_('Sayılarla fark','The difference in numbers'),cam:[20,28],body:[
     _('Örnek için isabet ~1 µs, ıska ~5 ms (5000 µs) alalım. Ortalama süre = h × 1 + (1 − h) × 5000 µs; h isabet oranıdır.','For example take a hit as ~1 µs and a miss as ~5 ms (5000 µs). Average time = h × 1 + (1 − h) × 5000 µs, where h is the hit ratio.'),
     _('h '+pct(.99)+' olsa bile ortalama '+fmt(ort(.99))+' µs: sürenin neredeyse tamamını o az sayıdaki ıska belirler.','Even at h = '+pct(.99)+' the average is '+fmt(ort(.99))+' µs: those few misses account for almost all of the time.')],
    frames:[F(_('Hiç isabet yoksa her okuma diske gider: '+fmt(ort(0))+' µs.','With no hits every read goes to the disk: '+fmt(ort(0))+' µs.'),sure(1)),
     F(_(pct(.9)+' isabette ortalama '+fmt(ort(.9))+' µs.','At a '+pct(.9)+' hit ratio the average is '+fmt(ort(.9))+' µs.'),sure(2)),
     F(_(pct(.99)+' isabette '+fmt(ort(.99))+' µs: yine de isabet süresinin çok üstünde.','At '+pct(.99)+' it is '+fmt(ort(.99))+' µs, still far above the hit time.'),sure(3))]}],
  quiz:{q:_('İsabet 1 µs, ıska 5000 µs, isabet oranı %90. Ortalama okuma süresi yaklaşık nedir?','Hit 1 µs, miss 5000 µs, hit ratio 90%. What is the average read time, roughly?'),
   a:['~1 µs','~501 µs','~4500 µs'],ok:1,
   why:_('0,9 × 1 + 0,1 × 5000 = '+'500,9 µs.','0.9 × 1 + 0.1 × 5000 = 500.9 µs.')}};
});
