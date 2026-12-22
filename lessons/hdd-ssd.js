lesson(()=>{
  /* süre hesabı: 7200 devir/dk, ortalama arama 9 ms, 150 MB/s */
  const RPM=7200, ARAMA=9, HIZ=150e6, DEVIR=60000/RPM, DONME=DEVIR/2;
  const aktar=b=>b/HIZ*1000, erisim=b=>ARAMA+DONME+aktar(b);
  const T4=erisim(4096), SIRALI=erisim(1048576), ADET=1048576/4096, DAGINIK=ADET*T4;
  const f=(v,d=2)=>LANG==='tr'?v.toFixed(d).replace('.',','):v.toFixed(d);

  /* 1: plakalar, izler, sektörler */
  const daire=(r,y,a0=0,a1=Math.PI*2)=>Array.from({length:33},(_x,i)=>{const a=a0+(a1-a0)*i/32;return[r*Math.cos(a),y,r*Math.sin(a)]});
  const disk=(o={})=>{
    const n=o.n||1,ys=[0,2,4].slice(0,n),top=ys[n-1]+.22;
    return[ys.map((y,i)=>B('pl'+i,0,y,0,6.4,.2,6.4,'',{c:'hw',r:3.2})),B('mil',0,0,0,.8,ys[n-1]+.45,.8,'',{c:'dark',r:.4,in:1}),
      ys.map((y,i)=>[2.7,2.0,1.3].map((r,j)=>{const on=o.iz===j&&(i===n-1||o.sil);return L('tr'+i+j,daire(r,y+.23),{plain:1,c:on?'accent':'muted',th:on?.07:.02})})),
      o.sek&&Array.from({length:8},(_x,i)=>{const a=i*Math.PI/4;return L('sk'+i,[[.55*Math.cos(a),top,.55*Math.sin(a)],[3.05*Math.cos(a),top,3.05*Math.sin(a)]],{plain:1,c:'muted',th:.02})}),
      o.tek!=null&&L('arc',daire(2.0,top+.05,o.tek*Math.PI/4,(o.tek+1)*Math.PI/4),{plain:1,c:'bad',th:.14}),
      o.kol!=null&&[B('piv',4.6,0,2.4,.8,ys[n-1]+.7,.8,'',{c:'metal',r:.3}),
        ys.map((y,i)=>[L('arm'+i,[[4.6,y+.5,2.4],[o.kol*.94,y+.5,o.kol*.34]],{plain:1,c:'gold',th:.1}),K('hd'+i,o.kol*.94,y+.24,o.kol*.34,'',{c:'bad',rad:.17})])],
      o.ad&&T('ad',o.ad[1],o.ad[2],o.ad[3],o.ad[0],{pill:1,c:'accent',fs:.44})]};

  /* 2: erişim süresi şeridi */
  const sure=(k)=>{
    const seg=[[_('arama','seek'),ARAMA,'p4'],[_('dönme','rotation'),DONME,'p5'],['',aktar(4096),'ok']];let x=-5.6;
    return[seg.map(([s,v,c],i)=>{const w=Math.max(.2,v*.8),cx=x+w/2;x+=w+.1;return[B('s'+i,cx,0,0,w,.7,2.4,i<k?s:'',{c,ghost:i>=k,hot:i===k-1,flat:1,fs:.5}),
        i<k&&T('v'+i,cx+(i===2?.8:0),.9,-2.3,(i===2?_('aktarım ','transfer '):'')+f(v,i===2?3:2)+' ms',{pill:1,mono:1,fs:.4})]}),
      k>3&&[B('br',-5.6+(x+5.5)/2,0,2.4,x+5.5,.25,.7,'',{c:'dark'}),T('tt',-.4,.6,3.6,_('toplam ','total ')+f(T4)+' ms',{pill:1,c:'accent',fs:.5})]]};
  const karsi=(k)=>[[_('Sıralı 1 MiB','Sequential 1 MiB'),SIRALI,'ok'],[_('256 × rastgele 4 KiB','256 × random 4 KiB'),DAGINIK,'bad']].map(([s,v,c],i)=>{
      const x=-3+i*6,on=i<k,h=on?Math.max(.25,v/DAGINIK*5):.25;
      return[B('b'+i,x,0,0,2.6,h,2.6,'',{c,ghost:!on,hot:on&&i===k-1,flat:1}),T('bv'+i,x,h+.7,0,on?f(v,1)+' ms':'?',{pill:1,mono:1,fs:.46}),T('bn'+i,x,.2,2.6,s,{pill:1,fs:.4})]});

  /* 3 ve 4: flaş blokları. sayfa: '' boş, 'A' geçerli, '-A' geçersiz */
  const sayfa=(id,x,z,v,hot)=>B(id,x,.45,z,1,.5,1.1,v.replace('-',''),{c:v===''?'idle':v[0]==='-'?'bad':'p3',ghost:v==='',hot,flat:1,fs:.44});
  const blok=(bi,x,z,pages,ad,hot,erase)=>[P('blk'+bi,x,z,4.9,2,ad,{hot:erase}),pages.map((v,i)=>sayfa('pg'+bi+'_'+i,x-1.74+i*1.16,z,v,hot===i))];
  const nand=(a,b,o={})=>[blok(0,0,-1.8,a,_('Blok 0','Block 0'),o.h0,o.er===0),blok(1,0,1.8,b,_('Blok 1','Block 1'),o.h1,o.er===1),
    o.yaz&&T('yz',o.yaz[1],2.4,o.yaz[2],o.yaz[0],{pill:1,c:o.yaz[3]||'accent',fs:.44})];

  /* 4: FTL. mantıksal -> fiziksel eşleme, işlemlerle benzetim */
  const bosDurum=()=>({fl:[['','','',''],['','','','']],map:{},yaz:0,host:0});
  const koy=(s,l,host=true)=>{for(let b=0;b<2;b++)for(let i=0;i<4;i++){if(s.gc===b)continue;if(s.fl[b][i]===''){if(s.map[l]){const[ob,oi]=s.map[l];s.fl[ob][oi]='-'+l}s.fl[b][i]=l;s.map[l]=[b,i];s.yaz++;if(host)s.host++;return}}};
  const kopya=s=>JSON.parse(JSON.stringify(s));
  const d0=bosDurum();['A','B','C','D'].forEach(l=>koy(d0,l));
  const d1=kopya(d0);koy(d1,'A');koy(d1,'B');
  const d2=kopya(d1);delete d2.map.C;d2.fl[0][2]='-C';
  const d3=kopya(d2);d3.gc=0;Object.keys(d3.map).filter(l=>d3.map[l][0]===0).forEach(l=>koy(d3,l,false));
  const d4=kopya(d3);d4.fl[0]=['','','',''];delete d4.gc;
  const WA=d4.yaz/d4.host;
  const ftl=(s,o={})=>{
    const ls=['A','B','C','D'];
    return[blok(0,2,-2,s.fl[0],_('Blok 0','Block 0'),o.h0,o.er===0),blok(1,2,1.8,s.fl[1],_('Blok 1','Block 1'),o.h1,o.er===1),
      T('mh',-5,2,-3,_('FTL eşlemesi','FTL mapping'),{pill:1,fs:.42}),
      ls.map((l,i)=>{const m=s.map[l];return B('m'+l,-5,0,-1.8+i*1.25,3.2,.4,1.05,l+' → '+(m?'B'+m[0]+'.'+m[1]:'-'),{c:m?'p5':'bad',hot:(o.m||'').includes(l),flat:1,mono:1,fs:.44})}),
      o.ad&&T('ad',2,1.4,-4.2,o.ad,{pill:1,c:'accent',fs:.44})]};

  /* 5: aşınma */
  const asin=(c,o={})=>c.map((v,i)=>{const x=-4.5+i*3,h=Math.max(.2,v/90*4.5);return[o.k&&o.k[i]&&K('k'+o.k[i][0],x,h+1.3,0,o.k[i][1],{c:o.k[i][0]==='h'?'bad':'usr'}),B('w'+i,x,0,0,2,h,2,'',{c:v>60?'bad':'p3',hot:o.hot===i,flat:1}),T('wv'+i,x,h+.6,0,String(v),{pill:1,mono:1,fs:.5}),T('wn'+i,x,.2,2.1,_('blok ','block ')+i,{pill:1,fs:.4})]});
  const SIL=[90,2,1,3], ORT=SIL.reduce((a,b)=>a+b)/SIL.length;

  return{id:'hdd-ssd',goal:_('Sabit disk ve SSD veriyi nasıl saklar ve bir okumanın süresini ne belirler?','How do hard disks and SSDs store data, and what decides how long a read takes?'),
  steps:[
   {t:_('Plaka, iz, sektör, silindir','Platter, track, sector, cylinder'),cam:[28,48],body:[
     _('Sabit diskte veri dönen **plakaların** yüzeyinde durur. Yüzeydeki eşmerkezli halkalara **iz**, izin küçük dilimlerine **sektör** denir.','A hard disk stores data on the surfaces of spinning **platters**. The concentric rings on a surface are **tracks**, and a small slice of a track is a **sector**.'),
     _('Kafalar ortak bir kola bağlıdır ve birlikte hareket eder. Aynı yarıçaptaki izlerin tümü bir **silindir** oluşturur.','The heads share one arm and move together. All the tracks at the same radius form a **cylinder**.')],
    frames:[F(_('Plaka mil çevresinde döner; yüzeyi iz halkalarına ayrılmıştır.','The platter spins around the spindle; its surface is divided into tracks.'),disk({iz:0,ad:[_('iz','track'),-2.6,1.6,.5]})),
     F(_('İzler sektörlere bölünür. Okuma ve yazma sektör birimiyle yapılır.','Tracks are split into sectors. Reads and writes are done in whole sectors.'),disk({sek:1,tek:5,ad:[_('sektör','sector'),-1.5,1.6,-1.8]})),
     F(_('Kol, kafayı istenen ize götürür (arama).','The arm carries the head to the wanted track (seek).'),disk({sek:1,iz:1,kol:2.0,ad:[_('arama','seek'),3.6,2,1.6]})),
     F(_('Sonra istenen sektör kafanın altına dönene kadar beklenir.','Then it waits until the wanted sector rotates under the head.'),disk({sek:1,iz:1,kol:2.0,tek:0,ad:[_('dönme','rotation'),2.4,2,-.6]})),
     F(_('Birden çok plakada aynı yarıçaptaki izler bir silindirdir.','Across several platters, the tracks at one radius make up a cylinder.'),disk({n:3,iz:1,sil:1,kol:2.0,ad:[_('silindir','cylinder'),-2.4,4,0]}))]},
   {t:_('Bir okumanın süresi','The time of one read'),cam:[18,44],key:1,body:[
     _('**Erişim süresi = arama + dönme gecikmesi + aktarım.** '+RPM+' devirde ortalama dönme gecikmesi yarım turdur ('+f(DONME)+' ms). Arama '+ARAMA+' ms, hız 150 MB/s ise 4 KiB aktarımı yalnız '+f(aktar(4096),3)+' ms sürer.','**Access time = seek + rotational latency + transfer.** At '+RPM+' rpm the average rotational latency is half a turn ('+f(DONME)+' ms). With a '+ARAMA+' ms seek and 150 MB/s, moving 4 KiB takes only '+f(aktar(4096),3)+' ms.'),
     _('Bitişik 1 MiB tek arama ve tek dönmeyle okunur ('+f(SIRALI,1)+' ms). Dağınık '+ADET+' parçada bu bedel '+ADET+' kez ödenir. Sık hata: 150 MB/s’yi her erişim düzeninde geçerli sanmak.','A contiguous 1 MiB needs one seek and one rotation ('+f(SIRALI,1)+' ms). In '+ADET+' scattered pieces that price is paid '+ADET+' times. Common mistake: assuming 150 MB/s holds for any access pattern.')],
    frames:[F(_('Önce arama ('+ARAMA+' ms), sonra dönme beklemesi ('+f(DONME)+' ms).','First the seek ('+ARAMA+' ms), then the rotational wait ('+f(DONME)+' ms).'),sure(2)),
     F(_('4 KiB aktarımı çok kısa. Toplam yaklaşık '+f(T4)+' ms.','Transferring 4 KiB is tiny. About '+f(T4)+' ms in total.'),sure(4)),
     F(_('Sıralı 1 MiB okuma: '+f(SIRALI,1)+' ms.','Sequential 1 MiB read: '+f(SIRALI,1)+' ms.'),karsi(1)),
     F(_('Rastgele: '+ADET+' × '+f(T4)+' = '+f(DAGINIK,1)+' ms, yaklaşık '+Math.round(DAGINIK/SIRALI)+' kat yavaş.','Random: '+ADET+' × '+f(T4)+' = '+f(DAGINIK,1)+' ms, about '+Math.round(DAGINIK/SIRALI)+' times slower.'),karsi(2))]},
   {t:_('SSD: silmeden yazamazsın','SSD: no write without erase'),cam:[18,48],body:[
     _('SSD’de hareketli parça yoktur. Veri flaş bellekte **sayfa** birimiyle okunur ve yazılır, ama silme yalnız **blok** (çok sayıda sayfa) birimiyle yapılır.','An SSD has no moving parts. Flash is read and written in **pages**, but erased only in **blocks** of many pages.'),
     _('Dolu sayfanın üstüne yazılamaz. Kabaca okuma onlarca µs, yazma yüzlerce µs, blok silme ise ms düzeyindedir.','A written page cannot be overwritten in place. Roughly, a read takes tens of µs, a write hundreds of µs and a block erase milliseconds.')],
    frames:[F(_('Silinmiş blokta sayfalar boştur.','In an erased block the pages are empty.'),nand(['','','',''],['','','',''])),
     F(_('Yazma, boş sayfalara sırayla yapılır.','Writes go into empty pages, one after another.'),nand(['A','B','C',''],['','','',''],{h0:2})),
     F(_('A’yı yerinde değiştirmek mümkün değil.','Changing A in place is not possible.'),nand(['A','B','C','D'],['','','',''],{h0:0,yaz:[_('üstüne yazılamaz','cannot overwrite'),-1.8,-1.8,'bad']})),
     F(_('Yerinde değiştirmek için bütün blok silinmeli: öteki sayfalar da gider.','Doing it in place would mean erasing the whole block, taking the other pages too.'),nand(['','','',''],['','','',''],{er:0,yaz:[_('blok silindi','block erased'),0,-1.8,'bad']}))]},
   {t:_('FTL, TRIM ve çöp toplama','FTL, TRIM and garbage collection'),cam:[14,48],body:[
     _('**FTL** (flaş çeviri katmanı) mantıksal sayfa numarasını fiziksel yere eşler. Güncelleme boş bir sayfaya yazılır, eski kopya geçersiz sayılır.','The **FTL** (flash translation layer) maps logical page numbers to physical places. An update goes to an empty page and the old copy becomes invalid.'),
     _('**TRIM** ile işletim sistemi silinen dosyanın sayfalarını bildirir. **Çöp toplama** geçerli sayfaları taşıyıp bloğu siler; fazladan yazmaya **yazma büyütme** denir.','With **TRIM** the OS reports the pages of deleted files. **Garbage collection** moves valid pages and erases the block; the extra writing is **write amplification**.')],
    frames:[F(_('A, B, C, D yazıldı; tablo yerlerini tutuyor.','A, B, C and D are written; the table records where.'),ftl(d0)),
     F(_('A ve B güncellendi: yeni kopyalar Blok 1’de, eskiler geçersiz.','A and B are updated: new copies in block 1, old ones invalid.'),ftl(d1,{m:'AB'})),
     F(_('C dosyadan silindi; TRIM ile C’nin sayfası geçersiz işaretlendi.','C was deleted; TRIM marks its page as invalid.'),ftl(d2,{m:'C',h0:2,ad:'TRIM C'})),
     F(_('Çöp toplama, geçerli kalan D’yi başka bloğa kopyalar.','Garbage collection copies D, still valid, to another block.'),ftl(d3,{m:'D',ad:_('çöp toplama','garbage collection')})),
     F(_('Blok 0 silinir ve yeniden kullanıma açılır.','Block 0 is erased and becomes usable again.'),ftl(d4,{er:0,ad:_('silindi','erased')})),
     F(_('Sistem '+d4.host+' sayfa yazdı, flaşa '+d4.yaz+' yazıldı: büyütme '+f(WA)+'.','The host wrote '+d4.host+' pages, flash wrote '+d4.yaz+': amplification '+f(WA)+'.'),ftl(d4,{ad:d4.yaz+' / '+d4.host+' = '+f(WA)}))]},
   {t:_('Aşınma dengeleme','Wear levelling'),cam:[24,28],body:[
     _('Her flaş bloğu sınırlı sayıda silinebilir. Hep aynı bloklar kullanılırsa onlar erken ölür.','Each flash block survives a limited number of erases. If the same blocks are always used, they die early.'),
     _('**Aşınma dengeleme**, FTL’nin yazmaları bloklara yaymasıdır; gerekirse az değişen veriyi de taşır. SSD’de dosyayı **birleştirmenin** (defrag) faydası azdır, aşınma ekler.','**Wear levelling** is the FTL spreading writes over blocks, moving rarely changed data if needed. **Defragmenting** an SSD gains little and adds wear.')],
    frames:[F(_('Dengeleme yoksa sıcak veri hep aynı bloğu yıpratır.','Without levelling, hot data keeps wearing out the same block.'),asin(SIL,{hot:0,k:{0:['h',_('sıcak','hot')],2:['c',_('soğuk','cold')]}})),
     F(_('FTL soğuk veriyi yıpranmış bloğa, sıcak veriyi dinç bloklara taşır.','The FTL moves cold data to the worn block and hot data to fresh ones.'),asin(SIL,{hot:2,k:{0:['c',_('soğuk','cold')],2:['h',_('sıcak','hot')]}})),
     F(_('Aynı toplam silme dengeli dağılsaydı her blok '+ORT+' olurdu.','Spread evenly, the same total would be '+ORT+' erases per block.'),asin(SIL.map(()=>ORT)))]}],
  quiz:{q:_('SSD’de dolu bir sayfadaki veri güncellenince ne olur?','What happens when data in a written SSD page is updated?'),
   a:[_('Aynı sayfanın üstüne yazılır','The same page is overwritten'),_('Boş bir sayfaya yazılır, eski sayfa geçersiz olur','It is written to an empty page and the old one is marked invalid'),_('Tüm disk silinip yeniden yazılır','The whole drive is erased and rewritten')],ok:1,
   why:_('Flaş sayfası silinmeden yazılamaz ve silme blok birimindedir; FTL bu yüzden yeni yere yazar.','A flash page cannot be rewritten before an erase, and erasing is per block, so the FTL writes elsewhere.')}};
});
