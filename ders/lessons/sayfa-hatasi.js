lesson(()=>{
  const MEM=100,HATA=5e6;                         // ns: bellek erişimi ve sayfa hatası hizmeti (~5 ms)
  const eat=p=>(1-p)*MEM+p*HATA;
  const ESIK=0.1*MEM/(HATA-MEM);                  // en çok %10 yavaşlama için p
  const BIRDE=Math.round(1/ESIK);
  const tr=(v,o={})=>v.toLocaleString(LANG==='tr'?'tr-TR':'en-US',o);
  const P1=.001,E1=eat(P1),KAT=Math.round(E1/MEM);
  /* saf istek üzerine sayfalama: başvuru dizisi, yeterli çerçeve */
  const BAS=[0,1,0,2,1,3,0];
  const IZ=[];{const b=[];for(const p of BAS){const h=b.includes(p);if(!h)b.push(p);IZ.push({p,h,b:[...b]})}}
  const HS=IZ.filter(x=>!x.h).length;
  const Z=i=>-3+i*1.5;

  /* 1-2: CPU, sayfa tablosu, bellek, disk */
  const sahne=(o={})=>{
    const tab=o.tab||[9,null,4,null],out=[T('ht',-3,1.2,-4.8,_('sayfa tablosu','page table')),
      P('pc',-7.6,0,2.6,2.8,'CPU',{hot:o.at==='cpu'}),M('cpu','cpu',-7.6,.45,0,{s:.8,label:'CPU',hot:o.at==='cpu'}),
      P('pm',2.2,0,4,8,_('Bellek','Memory')),P('pd',8,0,3.4,8,_('Disk (takas alanı)','Disk (swap space)'),{hot:o.at==='disk'})];
    tab.forEach((f,i)=>out.push(B('t'+i,-3,0,Z(i),3.2,.4,1.2,i+':  '+(f==null?'-  i':f+'  v'),{c:f==null?'idle':'ok',mono:1,flat:1,hot:o.i===i,fs:.5})));
    ['A','B','C','D'].forEach((s,i)=>out.push(B('d'+i,8,.45,Z(i),2.4,.4,1.2,_('sayfa ','page ')+i+' ('+s+')',{c:'p'+(i+1),flat:1,hot:o.at==='disk'&&o.i===i,fs:.4,in:1})));
    const bos=[[9,0],[4,2]];
    bos.forEach(([f,p],k)=>out.push(B('m'+p,2.2,.45,Z(k),3,.4,1.2,f+': '+_('sayfa ','page ')+p,{c:'p'+(p+1),flat:1,fs:.42,in:1})));
    if(o.gelen)out.push(B('new',o.gelen==='yol'?5.2:2.2,o.gelen==='yol'?1.4:.45,o.gelen==='yol'?Z(1):Z(2),3,.4,1.2,'6: '+_('sayfa ','page ')+1,{c:'p2',hot:1,flat:1,fs:.42,in:1}));
    else out.push(B('bos6',2.2,.45,Z(2),3,.15,1.2,_('6: boş','6: free'),{c:'idle',ghost:o.sec!==1,hot:o.sec===1,flat:1,fs:.4,in:1}));
    out.push(B('os',-7.6,0,3.4,2.6,.9,1.6,_('Çekirdek','Kernel'),{c:'kern',hot:o.at==='os',flat:1,fs:.46}));
    if(o.at==='cpu')out.push(L('a',[[-6.2,.6,0],[-5,.6,Z(1)],[-4.7,.6,Z(1)]],{c:'accent',flow:1,th:.08}));
    if(o.at==='os')out.push(L('a',[[-7.6,.8,1.5],[-7.6,.8,2.5]],{c:'bad',flow:1,th:.09}));
    if(o.at==='disk')out.push(L('a',[[6.4,1.2,Z(1)],[3.9,1.2,Z(1)]],{c:'p2',flow:1,th:.09}));
    if(o.i!=null&&!o.at&&!o.sec&&!o.gelen)out.push(K('tk',-3,.6,Z(o.i),'',{c:tab[o.i]==null?'bad':'ok'}));
    if(o.lab)out.push(T('lab',-7.6,2.1,3.4,o.lab,{pill:1,c:o.ok?'ok':'bad',fs:.42}));
    return out};

  /* 3: etkin erişim süresi sütunları (yükseklik logaritmik) */
  const PS=[0,1e-6,1e-4,1e-3];
  const sutun=(k)=>{
    const out=[];
    PS.forEach((p,i)=>{const x=-5.4+i*3.6,al=i<k,v=eat(p),h=al?.7+Math.log10(v/MEM)*2.2:.1;
      out.push(P('g'+i,x,0,3,2.6,'p = '+tr(p,{maximumFractionDigits:6}),{hot:al&&i===k-1}),
        B('b'+i,x,.45,0,1.9,h,1.6,'',{c:p>=1e-4?'bad':'p1',ghost:!al,hot:al&&i===k-1,flat:1}),
        al&&T('v'+i,x,h+1,0,tr(v,{maximumFractionDigits:1})+' ns',{mono:1,pill:1,fs:.44,c:i===k-1?'accent':'ink'}))});
    out.push(T('not',0,.3,3.2,_('sütun yüksekliği logaritmik','column height is logarithmic'),{c:'muted',fs:.36}));
    return out};

  /* 4: küçük ve büyük hata */
  const tur=(k)=>{
    const out=[P('a',-6,-.5,3.4,6,_('Sayfa tabloları','Page tables')),P('m',0,-.5,4.4,6,_('Bellek','Memory')),P('d',6,-.5,3.4,6,'Disk',{hot:k>=3}),
      B('p1',-6,.45,-2,2.6,.5,1.6,k>=2?'P1: → 5':'P1: i',{c:'p1',mono:1,flat:1,hot:k===1||k===2,in:1,fs:.46}),
      B('p2',-6,.45,1,2.6,.5,1.6,'P2: → 5',{c:'p2',mono:1,flat:1,in:1,fs:.46}),
      B('lib',0,.45,0,3.4,.6,1.6,_('5: ortak\nkitaplık','5: shared\nlibrary'),{c:'p5',flat:1,hot:k===1||k===2,in:1,fs:.44}),
      L('l2',[[-4.6,.8,1],[-1.8,.8,.3]],{c:'p2',th:.07}),
      B('dk',6,.45,0,2.4,.5,1.6,_('veri\nsayfası','data\npage'),{c:'p3',flat:1,hot:k>=3,in:1,fs:.44})];
    if(k>=2)out.push(L('l1',[[-4.6,.8,-2],[-1.8,.8,-.4]],{c:'ok',flow:k===2,th:.08}));
    if(k>=4)out.push(B('yeni',0,.45,-2.4,3.4,.6,1.4,_('8: veri\nsayfası','8: data\npage'),{c:'p3',flat:1,hot:1,in:1,fs:.44}),L('dy',[[4.6,.9,0],[1.9,.9,-2.4]],{c:'accent',flow:1,th:.09}));
    if(k===2)out.push(T('s',-2.5,2.8,-2.6,_('küçük hata: disk yok, ~µs','minor fault: no disk, ~µs'),{pill:1,c:'ok',fs:.48}));
    if(k===4)out.push(T('s',1,2.8,-3.4,_('büyük hata: disk okuması, ~ms','major fault: disk read, ~ms'),{pill:1,c:'bad',fs:.48}));
    return out};

  /* 5: saf istek üzerine sayfalama */
  const saf=(k)=>{
    const out=[T('h',0,1.5,-4.4,_('başvuru dizisi','reference string'))];
    BAS.forEach((p,i)=>out.push(B('r'+i,-5.4+i*1.8,0,-3,1.5,.5,1.5,String(p),{c:i<k?(IZ[i].h?'ok':'bad'):'idle',hot:i===k-1,flat:1,mono:1,fs:.7})));
    out.push(P('m',0,1,9.4,3,_('Sürecin çerçeveleri','Frames of the process')));
    const b=k?IZ[k-1].b:[];
    for(let i=0;i<4;i++){const q=b[i];out.push(B(q==null?'bos'+i:'s'+q,-3.3+i*2.2,.45,1,1.9,.8,1.8,q==null?'-':_('sayfa ','page ')+q,{c:q==null?'idle':'p'+(q+1),ghost:q==null,flat:1,hot:k>0&&q===IZ[k-1].p,fs:.46}))}
    if(k)out.push(K('tk',-5.4+(k-1)*1.8,1,-3,'',{c:IZ[k-1].h?'ok':'bad'}));
    out.push(T('sc',0,.2,5,_('sayfa hatası: ','page faults: ')+IZ.slice(0,k).filter(x=>!x.h).length+' / '+k,{pill:1,mono:1,c:'bad',fs:.48}));
    return out};

  return{id:'sayfa-hatasi',goal:_('Programın tamamı bellekte değilse, olmayan bir sayfaya dokunulduğunda ne olur?','If a program is not fully in memory, what happens when it touches a missing page?'),
  steps:[
   {t:_('Geçerli ve geçersiz bit','The valid–invalid bit'),body:[
     _('**İstek üzerine sayfalama** bir sayfayı yalnız ilk kez gerektiğinde belleğe getirir. Böylece açılış hızlanır ve daha çok süreç sığar.','**Demand paging** brings a page into memory only when it is first needed. Programs start faster and more processes fit.'),
     _('Tablodaki bit sayfanın durumunu söyler. **v**: sayfa geçerli ve bellekte. **i**: ya adres uzayında yok ya da şu an bellekte değil.','A bit in each entry tells the state. **v**: the page is legal and in memory. **i**: either it is outside the address space or it is not in memory right now.')],
    frames:[F(_('Dört sayfanın hepsi diskte, yalnız ikisi bellekte.','All four pages are on disk, only two are in memory.'),sahne()),
     F(_('Sayfa 0 için bit v: erişim doğrudan çerçeve 9’a gider.','Page 0 is marked v: the access goes straight to frame 9.'),sahne({i:0})),
     F(_('Sayfa 2 de bellekte, çerçeve 4’te.','Page 2 is also in memory, in frame 4.'),sahne({i:2})),
     F(_('Sayfa 1 ve 3 için bit i: dokunulursa donanım tuzak üretir.','Pages 1 and 3 are marked i: touching them makes the hardware trap.'),sahne({i:1}))]},
   {t:_('Sayfa hatasının adımları','Servicing a page fault'),body:[
     _('Bellekte olmayan sayfaya erişim **sayfa hatası** (page fault) tuzağı üretir. Çekirdek önce adresin yasal olup olmadığına bakar; değilse süreci sonlandırır.','Accessing a page that is not in memory raises a **page fault** trap. The kernel first checks whether the address is legal, and terminates the process if not.'),
     _('Yasalsa boş çerçeve bulur, sayfayı diskten okur, tabloyu günceller ve **aynı komutu yeniden başlatır**. Disk beklerken CPU başka sürece verilir.','If it is legal, the kernel finds a free frame, reads the page from disk, updates the table and **restarts the same instruction**. While the disk works, the CPU runs another process.')],
    frames:[F(_('Komut sayfa 1’e erişiyor; tablodaki bit i.','An instruction accesses page 1; its bit is i.'),sahne({at:'cpu',i:1})),
     F(_('Tuzak: çekirdek devreye girer, adres yasal mı diye bakar.','Trap: the kernel takes over and checks that the address is legal.'),sahne({at:'os',i:1,lab:_('sayfa hatası','page fault')})),
     F(_('Boş çerçeve listesinden 6 numaralı çerçeve alınır.','Frame 6 is taken from the free-frame list.'),sahne({i:1,sec:1})),
     F(_('Disk sayfayı çerçeveye okur. Bu milisaniyeler sürer.','The disk reads the page into the frame. This takes milliseconds.'),sahne({at:'disk',i:1,gelen:'yol'})),
     F(_('Tablo güncellenir: sayfa 1 → 6, bit v.','The table is updated: page 1 → 6, bit v.'),sahne({i:1,gelen:'var',tab:[9,6,4,null]})),
     F(_('Komut baştan çalıştırılır ve bu kez başarılı olur.','The instruction is restarted and succeeds this time.'),sahne({at:'cpu',i:1,gelen:'var',tab:[9,6,4,null],lab:_('başarılı','success'),ok:1}))],key:4},
   {t:_('Etkin erişim süresi','Effective access time'),cam:[24,30],body:[
     _('Sayfa hatası oranı **p** ise etkin erişim süresi = (1 − p) × bellek süresi + p × hata hizmet süresi. Burada ~100 ns ve ~5 ms.','With page-fault rate **p**, effective access time = (1 − p) × memory time + p × fault service time. Here ~100 ns and ~5 ms.'),
     _('p = 0,001 bile erişimi onlarca kat yavaşlatır. Yavaşlamayı %10’un altında tutmak için yaklaşık '+tr(BIRDE)+' erişimde en çok bir hata olmalıdır.','Even p = 0.001 slows access down dozens of times. To stay under a 10% slowdown there may be at most about one fault in '+tr(BIRDE)+' accesses.')],
    frames:[F(_('Hata yoksa her erişim ~100 ns.','With no faults every access takes ~100 ns.'),sutun(1)),
     F(_('Milyonda bir hata: ','One fault in a million: ')+tr(eat(1e-6),{maximumFractionDigits:1})+' ns.',sutun(2)),
     F(_('On binde bir hata: ','One in ten thousand: ')+tr(eat(1e-4),{maximumFractionDigits:1})+' ns.',sutun(3)),
     F(_('Binde bir hata: ','One in a thousand: ')+tr(E1,{maximumFractionDigits:1})+_(' ns, yaklaşık ',' ns, roughly ')+KAT+_(' kat yavaş.',' times slower.'),sutun(4))]},
   {t:_('Küçük ve büyük hata','Minor and major faults'),body:[
     _('**Küçük hata** (minor fault) sayfa diskten okunmadan giderilir: yalnız eşleme kurmak (ortak kitaplık) ya da yeni bir çerçeve ayırıp sıfırlamak veya kopyalamak gerekebilir.','A **minor fault** is resolved without reading from disk: it may only need a mapping (shared library), or a new frame that is zero-filled or copied.'),
     _('**Büyük hata**da (major fault) sayfanın diskten okunması gerekir. Linux’ta `ps -o min_flt,maj_flt` iki sayacı ayrı gösterir.','In a **major fault** the page has to be read from disk. On Linux, `ps -o min_flt,maj_flt` shows the two counters separately.')],
    frames:[F(_('P2 ortak kitaplığı zaten kullanıyor: çerçeve 5 bellekte.','P2 already uses a shared library: it sits in frame 5.'),tur(0)),
     F(_('P1 kitaplığa ilk kez dokunuyor: tablosunda eşleme yok.','P1 touches the library for the first time: it has no mapping yet.'),tur(1)),
     F(_('Sayfa hazır; yalnız P1’in tablosu güncellenir. Küçük hata.','The page is ready; only the table of P1 is updated. A minor fault.'),tur(2)),
     F(_('Şimdi P1 yalnız diskte duran bir sayfaya erişiyor.','Now P1 accesses a page that exists only on disk.'),tur(3)),
     F(_('Sayfa diskten okunur. Büyük hata.','The page is read from disk. A major fault.'),tur(4))]},
   {t:_('Saf istek üzerine sayfalama','Pure demand paging'),body:[
     _('Saf biçimde süreç bellekte **hiç sayfa olmadan** başlar; her sayfa ilk dokunuşta hata verir. Yeterli çerçeve varsa sonraki erişimler hata vermez.','In the pure form a process starts with **no pages in memory**, and each page faults on first touch. With enough frames, later accesses do not fault.'),
     _('Programlar kısa sürede az sayıda sayfada dolaştığı için (yerellik) hata oranı pratikte çok düşük kalır.','Programs stay within a few pages over short periods (locality), so in practice the fault rate stays very low.')],
    frames:[F(_('Başlangıçta çerçeveler boş.','At the start the frames are empty.'),saf(0)),
     F(_('0 ve 1 ilk kez: iki hata.','0 and 1 for the first time: two faults.'),saf(2)),
     F(_('0 zaten bellekte: hata yok. 2 yeni: hata.','0 is already in memory: no fault. 2 is new: a fault.'),saf(4)),
     F(_('1 hazır, 3 yeni.','1 is present, 3 is new.'),saf(6)),
     F(BAS.length+_(' erişimde ',' accesses caused ')+HS+_(' hata: her ayrı sayfa için bir tane.',' faults: one per distinct page.'),saf(7))]}],
  quiz:{q:_('Bellek 100 ns, sayfa hatası hizmeti 5 ms, p = 0,0002. Etkin erişim süresi yaklaşık nedir?','Memory 100 ns, fault service 5 ms, p = 0.0002. What is the effective access time?'),
   a:['~100 ns',_('~1,1 µs','~1.1 µs'),'~5 ms'],ok:1,why:_('0,9998 × 100 + 0,0002 × 5.000.000 ≈ 1100 ns.','0.9998 × 100 + 0.0002 × 5,000,000 ≈ 1100 ns.')}};
});
