lesson(()=>{
  /* süreçlerin fiziksel bellekteki yeri: [taban, sınır] */
  const PR=[[20000,18000],[52000,12000],[70000,16000]],SON=96000,OLCEK=6000;
  const cevir=(i,la)=>la<PR[i][1]?PR[i][0]+la:null;
  const X=a=>-8+a/OLCEK;

  /* fiziksel bellek şeridi (x boyunca) */
  const serit=(z,hot,o={})=>{
    const par=[['os',0,20000,_('İşletim\nsistemi','Operating\nsystem'),'kern'],['p1',20000,38000,'P1','p1'],['b1',38000,52000,_('boş','free'),null],['p2',52000,64000,'P2','p2'],['b2',64000,70000,_('boş','free'),null],['p3',70000,86000,'P3','p3'],['b3',86000,SON,_('boş','free'),null]];
    return[par.map(([id,a,b,s,c])=>B('m'+id,(X(a)+X(b))/2,0,z,(b-a)/OLCEK-.06,c?1:.3,2,s,{c:c||'idle',ghost:!c,hot:id===hot,flat:1,fs:.56})),
      (o.adr||[0,20000,38000,52000,64000,96000]).map(a=>T('ax'+a,X(a),.25,z+1.55,String(a),{mono:1,c:'muted',fs:.48}))]};

  /* 1: mantıksal adres her süreçte 0'dan başlar */
  const gorunum=(sec,la,ok)=>{
    const xs=[-5,0,5];
    return[serit(2.2,ok&&sec>=0?'p'+(sec+1):null),
      PR.map(([b,l],i)=>[B('v'+i,xs[i],0,-1.9,3.8,.4,2,'P'+(i+1)+'\n0 … '+(l-1),{c:'p'+(i+1),hot:sec===i,flat:1,fs:.6,mono:1})]),
      T('vt',0,1.3,-3.5,_('Süreçlerin gördüğü adresler (mantıksal)','What processes see (logical)'),{fs:.55}),
      sec>=0&&K('tk',ok?X(cevir(sec,la)):xs[sec],ok?1.15:.55,ok?2.2:-1.5),
      sec>=0&&T('la',xs[sec],.5,-.1,_('adres ','address ')+la,{pill:1,c:'accent',mono:1,fs:.5}),
      ok&&L('yol',[[xs[sec],.6,-.8],[X(cevir(sec,la)),1.25,1.8]],{c:'accent',flow:1,th:.07}),
      ok&&T('pa',X(cevir(sec,la)),.3,5.2,_('fiziksel ','physical ')+cevir(sec,la),{pill:1,c:'ok',mono:1,fs:.5})]};

  /* 2-3: MMU: sınır karşılaştırıcısı, taban toplayıcısı */
  const mmu=(o)=>{
    const i=o.p||0,[taban,sinir]=PR[i],la=o.la,fa=cevir(i,la),yer={cpu:[-6.8,1.15,-3],lim:[-2.4,1.55,-3],add:[2.4,1.55,-3],ram:[fa===null?0:X(fa),1.2,2.6],trap:[-2.4,.85,-.2]}[o.at];
    return[serit(2.6,o.at==='ram'?'p'+(i+1):null,{adr:[0,taban,taban+sinir,96000]}),
      P('pc',-6.8,-3,2.6,2.4,'CPU'),M('cpu','cpu',-6.8,.45,-3,{s:.8,label:'CPU',hot:o.at==='cpu'}),
      P('pmmu',0,-3,7.4,2.6,'MMU'),
      B('lim',-2.4,.45,-3,2.8,.8,1.6,'< '+sinir,{c:o.at==='trap'?'bad':'p4',hot:o.at==='lim'||o.at==='trap',flat:1,mono:1,fs:.5}),
      B('add',2.4,.45,-3,2.8,.8,1.6,'+ '+taban,{c:'p5',hot:o.at==='add',flat:1,mono:1,fs:.5}),
      T('tl',-2.4,2.3,-3.9,_('sınır yazmacı','limit register'),{fs:.5}),T('tb',2.4,2.3,-3.9,_('taban yazmacı','base register'),{fs:.5}),
      L('w1',[[-5.4,.7,-3],[-3.9,.7,-3]],{c:o.at==='lim'?'accent':'line',flow:o.at==='lim',th:.08}),
      L('w2',[[-.9,.7,-3],[.9,.7,-3]],{c:o.at==='add'?'ok':'line',flow:o.at==='add',th:.08}),
      L('w3',[[2.4,.7,-2.1],[2.4,.7,0],[fa===null?2.4:X(fa),1.15,2.2]],{c:o.at==='ram'?'ok':'line',flow:o.at==='ram',th:.08}),
      o.at==='trap'&&L('w4',[[-2.4,.7,-2.1],[-2.4,.7,-.4]],{c:'bad',flow:1,th:.09}),
      o.at==='trap'&&T('trp',.4,1.2,-.4,_('tuzak (trap): çekirdeğe','trap: into the kernel'),{c:'bad',pill:1}),
      K('tk',...yer,'',{c:o.at==='trap'?'bad':'accent'}),
      T('val',yer[0],yer[1]+.8,yer[2],o.at==='add'||o.at==='ram'?String(fa):String(la),{pill:1,mono:1,c:o.at==='trap'?'bad':o.at==='add'||o.at==='ram'?'ok':'accent',fs:.4})]};

  /* 4: adres bağlama zamanları */
  const bagla=(k,o={})=>{
    const ad=[_('Derleme zamanı','Compile time'),_('Yükleme zamanı','Load time'),_('Çalışma zamanı','Execution time')],z=[-3.4,0,3.4];
    const tasindi=k===2&&o.t;
    return[ad.map((s,i)=>[P('r'+i,.7,z[i],17.4,2.6,'',{hot:k===i}),T('rn'+i,-5.9,1.1,z[i],s,{c:k===i?'accent':'ink',fs:.58})]),
      M('doc','src',-1.9,.45,z[0],{hot:k===0&&!o.t}),T('srct',-1.9,2.1,z[0],_('kaynak kod','source code'),{fs:.48}),
      B('c0',1.9,.45,z[0],3.2,.6,1.5,'load 74128',{c:'p1',mono:1,hot:k===0,fs:.54}),T('n0',7,.9,z[0],o.t&&k===0?_('yer değişirse yeniden derle','move it: recompile'):_('adres sabit','address is fixed'),{c:o.t&&k===0?'bad':'muted',fs:.46}),
      B('r10',-1.8,.45,z[1],2.6,.6,1.5,'load +128',{c:'p2',mono:1,fs:.52}),B('c1',1.9,.45,z[1],3.2,.6,1.5,k>=1?'load 74128':'?',{c:'p2',mono:1,hot:k===1,ghost:k<1,fs:.54}),
      T('n1',7,.9,z[1],o.t&&k===1?_('yer değişirse yeniden yükle','move it: reload'):_('yükleyici tabanı ekler','loader adds the base'),{c:o.t&&k===1?'bad':'muted',fs:.46}),
      B('r20',tasindi?1.9:-1.8,.45,z[2],2.6,.6,1.5,'load 128',{c:'p3',mono:1,hot:k===2,fs:.54}),
      B('c2',6,.45,z[2],3.2,.6,1.5,k<2?'MMU: ?':tasindi?'30000 + 128':'74000 + 128',{c:'p5',mono:1,hot:k===2,ghost:k<2,fs:.48}),
      tasindi&&T('n2',6.6,.9,z[2]+1.9,_('yalnız taban değişti','only the base changed'),{c:'ok',pill:1,fs:.46}),
      k===0&&L('a0',[[-1.2,.75,z[0]],[.2,.75,z[0]]],{c:'accent',flow:1,th:.08}),
      k===1&&L('a1',[[-.5,.75,z[1]],[.2,.75,z[1]]],{c:'accent',flow:1,th:.08}),
      k===2&&L('a2',[[tasindi?3.3:-.5,.75,z[2]],[4.3,.75,z[2]]],{c:'accent',flow:1,th:.08})]};

  return{id:'adres-uzayi',goal:_('Her süreç 0 adresinden başladığını sanıyorsa, bellekteki gerçek yeri kim bulur?','If every process thinks it starts at address 0, who finds its real place in memory?'),
  steps:[
   {t:_('İki tür adres','Two kinds of address'),cam:[10,42],body:[
     _('İşlemcinin ürettiği adres **mantıksal adres**tir (sanal adres de denir). Bellek biriminin gördüğü adres ise **fiziksel adres**tir.','The address the CPU generates is the **logical address** (also called virtual). The address the memory unit sees is the **physical address**.'),
     _('Bir sürecin kullanabildiği mantıksal adreslerin tümü onun **adres uzayı**dır. Süreçler aynı numarayı kullanabilir ama farklı yerlere gider.','All the logical addresses a process may use form its **address space**. Processes can use the same number and still reach different places.')],
    frames:[F(_('Arkada her sürecin kendi adres uzayı, önde tek bir fiziksel bellek.','At the back, one address space per process. In front, a single physical memory.'),gorunum(-1)),
     F(_('P1, 100 numaralı adresi okumak istiyor.','P1 wants to read address 100.'),gorunum(0,100)),
     F(_('Gerçek yer: 20000 + 100 = ','The real location: 20000 + 100 = ')+cevir(0,100)+'.',gorunum(0,100,1)),
     F(_('P2 de 100 diyor, ama onun 100’ü başka bir yer: ','P2 says 100 as well, but its 100 is elsewhere: ')+cevir(1,100)+'.',gorunum(1,100,1)),
     F(_('P3 için aynı adres ','For P3 the same address is ')+cevir(2,100)+_('. Süreçler birbirinin yerini bilmez.','. No process knows where the others are.'),gorunum(2,100,1))]},
   {t:_('MMU: taban ve sınır','The MMU: base and limit'),cam:[12,42],body:[
     _('Çeviriyi her bellek erişiminde donanım yapar. Bu birime **bellek yönetim birimi** (MMU) denir.','Hardware performs the translation on every memory access. That unit is the **memory management unit** (MMU).'),
     _('En basit MMU iki yazmaç tutar: **sınır** (adres uzayının boyu) ve **taban** (fiziksel başlangıç). Önce sınır denetlenir, sonra taban eklenir.','The simplest MMU holds two registers: the **limit** (size of the address space) and the **base** (physical start). It checks the limit first, then adds the base.')],
    frames:[F(_('P2 çalışıyor: taban 52000, sınır 12000. CPU 3500 adresini üretti.','P2 is running: base 52000, limit 12000. The CPU produced address 3500.'),mmu({p:1,la:3500,at:'cpu'})),
     F(_('Önce denetim: 3500 < 12000, adres geçerli.','First the check: 3500 < 12000, so the address is valid.'),mmu({p:1,la:3500,at:'lim'})),
     F(_('Sonra toplama: 3500 + 52000 = ','Then the addition: 3500 + 52000 = ')+cevir(1,3500)+'.',mmu({p:1,la:3500,at:'add'})),
     F(_('Belleğe giden adres ','The address that reaches memory is ')+cevir(1,3500)+_('. Program bunu hiç görmez.','. The program never sees it.'),mmu({p:1,la:3500,at:'ram'})),
     F(_('Son geçerli adres 11999’dur ve ','The last valid address is 11999, which maps to ')+cevir(1,11999)+_(' olur.','.'),mmu({p:1,la:11999,at:'ram'}))]},
   {t:_('Sınır aşılırsa','When the limit is exceeded'),cam:[12,42],body:[
     _('Sınırı aşan bir adres belleğe hiç ulaşmaz. Donanım **tuzak** (trap) üretir, çekirdek devreye girer ve genellikle süreci sonlandırır.','An address past the limit never reaches memory. The hardware raises a **trap**, the kernel takes over and usually terminates the process.'),
     _('Taban ve sınır yazmaçlarını yalnız çekirdek, ayrıcalıklı komutlarla değiştirebilir. Yoksa koruma anlamsız olurdu. Sık yapılan hata: koşul “<” olmalı, sınır değerinin kendisi de geçersizdir.','Only the kernel may change base and limit, using privileged instructions, or the protection would be worthless. A common mistake: the test is “<”, so an address equal to the limit is already invalid.')],
    frames:[F(_('P2 bu kez 12500 adresini üretiyor.','This time P2 produces address 12500.'),mmu({p:1,la:12500,at:'cpu'})),
     F(_('12500 < 12000 yanlış. Toplayıcıya geçilmez.','12500 < 12000 is false. It never reaches the adder.'),mmu({p:1,la:12500,at:'lim'})),
     F(_('Tuzak: bellek erişimi yapılmaz, denetim çekirdeğe geçer.','Trap: no memory access happens and control passes to the kernel.'),mmu({p:1,la:12500,at:'trap'})),
     F(_('12000 da geçersiz: geçerli aralık 0 ile 11999 arasıdır.','12000 is invalid too: the valid range is 0 to 11999.'),mmu({p:1,la:12000,at:'trap'})),
     F(_('P1’e geçildi: çekirdek yeni tabanı ve sınırı yükler. Artık 12500 geçerli.','Switch to P1: the kernel loads new base and limit. Now 12500 is valid.'),mmu({p:0,la:12500,at:'ram'}))]},
   {t:_('Adres ne zaman bağlanır?','When is an address bound?'),cam:[10,46],body:[
     _('Koddaki bir adın gerçek adrese bağlanması **derleme**, **yükleme** ya da **çalışma** zamanında olabilir. Ne kadar geç bağlanırsa süreç o kadar kolay taşınır.','A name in the code can be bound to a real address at **compile**, **load** or **execution** time. The later the binding, the easier the process is to move.'),
     _('Günümüz genel amaçlı sistemleri çalışma zamanında bağlama kullanır. Bunun için MMU donanımı gerekir.','Modern general-purpose systems bind at execution time, which requires MMU hardware.')],
    frames:[F(_('Derleme zamanı: yer önceden biliniyorsa derleyici gerçek adresi yazar.','Compile time: if the location is known, the compiler writes the real address.'),bagla(0)),
     F(_('Program başka yere konacaksa yeniden derlemek gerekir.','To place the program elsewhere, it has to be compiled again.'),bagla(0,{t:1})),
     F(_('Yükleme zamanı: kod göreli kalır, yükleyici 74000’i ekler.','Load time: the code stays relative and the loader adds 74000.'),bagla(1)),
     F(_('Çalışırken taşınamaz; yeni yer için yeniden yüklenir.','It cannot move while running; a new place means loading it again.'),bagla(1,{t:1})),
     F(_('Çalışma zamanı: kod 128 der, MMU her erişimde tabanı ekler.','Execution time: the code says 128 and the MMU adds the base on every access.'),bagla(2)),
     F(_('Süreç taşınırsa yalnız taban yazmacı değişir, kod aynı kalır.','If the process moves, only the base register changes. The code stays as it is.'),bagla(2,{t:1}))],key:5}],
  quiz:{q:_('Taban 30000, sınır 5000. Süreç 5200 mantıksal adresine erişirse ne olur?','Base 30000, limit 5000. What happens if the process accesses logical address 5200?'),
   a:[_('35200 fiziksel adresi okunur','Physical address 35200 is read'),_('MMU tuzak üretir ve çekirdek devreye girer','The MMU traps and the kernel takes over'),_('200 numaralı adrese sarılır','It wraps around to address 200')],ok:1,
   why:_('5200, sınırdan küçük değildir; toplama yapılmadan tuzak oluşur.','5200 is not less than the limit, so it traps before any addition.')}};
});
