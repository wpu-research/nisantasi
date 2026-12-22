lesson(()=>{
  const OFS=12,SAYFA=2**OFS,PTE=4,ADET=2**(32-OFS),DUZ=ADET*PTE,IC=2**10*PTE;
  const VA=0x00C05A10,P1=VA>>>22,P2=(VA>>>12)&1023,D=VA&4095;
  const hex=(v,n)=>v.toString(16).toUpperCase().padStart(n,'0');
  const mb=b=>b/1024/1024,kb=b=>b/1024;
  /* kod+veri altta 4 MB, yığın üstte 4 MB: kaç iç tablo? */
  const ICADET=2,IKI=IC+ICADET*IC;
  /* karma tablo */
  const KOVA=8,VPN=[18,42,66],h=v=>v%KOVA;
  /* 64 bit: 48 bit sanal adres */
  const DUZ64=2**(48-OFS)*8;

  /* 1: düz tablo */
  const duz=(k)=>{
    const out=[
      B('pn',-4.6,0,-3.6,5,.7,1.4,_('sayfa no: 20 bit','page number: 20 bits'),{c:'p1',flat:1,hot:k===1,fs:.56}),
      B('of',.1,0,-3.6,3.4,.7,1.4,_('ofset: 12 bit','offset: 12 bits'),{c:'p4',flat:1,hot:k===1,fs:.56}),
      T('va',-2.6,1.9,-5.2,_('32 bit mantıksal adres','32-bit logical address'),{fs:.52})];
    const n=k<2?1:k===2?8:8;
    for(let i=0;i<8;i++)out.push(B('e'+i,-5.6+i*1.3,0,0,1.2,i<n?.5:.15,2,i<n?PTE+' B':'',{c:'kern',ghost:i>=n,flat:1,fs:.52}));
    out.push(T('dots',5.6,.5,0,'… 2²⁰',{mono:1,fs:.6}));
    if(k>=2)out.push(T('sz',-4,.3,6,ADET+' × '+PTE+' B = '+mb(DUZ)+' MB',{pill:1,mono:1,fs:.58,c:'bad'}));
    if(k>=3)for(let i=0;i<5;i++)out.push(M('app','ap'+i,-4.8+i*2,0,3.2,{s:.8,label:'P'+(i+1),c:'p'+(i+1)}),B('tb'+i,-4.8+i*2,0,4.4,1.5,.5,.8,mb(DUZ)+' MB',{c:'bad',flat:1,hot:1,fs:.5}));
    if(k>=3)out.push(T('tot',3.6,.3,6,'100 '+_('süreç: ','processes: ')+100*mb(DUZ)+' MB',{pill:1,fs:.52,c:'bad'}));
    return out};

  /* 2-3: iki düzeyli */
  const iki=(at,o={})=>{
    const out=[B('a1',-5.4,0,-4.6,3.2,.7,1.3,at>0?'p1 = '+P1:'10 bit',{c:'p1',flat:1,mono:1,hot:at===1,fs:.54}),
      B('a2',-1.9,0,-4.6,3.2,.7,1.3,at>0?'p2 = '+P2:'10 bit',{c:'p5',flat:1,mono:1,hot:at===2,fs:.54}),
      B('a3',1.9,0,-4.6,3.8,.7,1.3,at>0?'d = '+D:'12 bit',{c:'p4',flat:1,mono:1,hot:at===3,fs:.54}),
      T('va',-1.6,2,-6,_('mantıksal adres ','logical address ')+'0x'+hex(VA,8),{mono:1,fs:.52})];
    out.push(P('o',-6,.6,3.6,6.4,_('dış tablo','outer table')),P('i',0,.6,3.6,6.4,_('iç tablo','inner table')+(at>=2?' #'+P1:'')),P('f',6,.6,3.6,6.4,_('çerçeve','frame')));
    for(let i=0;i<6;i++){const z=-1.8+i*.95;
      const sec=at>=1&&i===P1;out.push(B('oe'+i,-6,.45,z,2.8,.3,.85,i+(sec?' → #'+P1:''),{c:'p1',mono:1,flat:1,hot:sec&&at===1,fs:.56}));
      const s2=at>=2&&i===P2;out.push(B('ie'+i,0,.45,z,2.8,.3,.85,i+(s2?' → 77':''),{c:'p5',mono:1,flat:1,hot:s2&&at===2,fs:.56}));}
    out.push(B('fr',6,.45,.6,2.8,.4,4.6,'77',{c:'ok',flat:1,ghost:at<3,fs:.6,mono:1}));
    if(at===1)out.push(L('w',[[-5.4,.6,-3.9],[-6,.9,-1.8+P1*.95]],{c:'accent',flow:1,th:.08}));
    if(at===2)out.push(L('w',[[-4.5,.9,-1.8+P1*.95],[-2.9,.9,-1.8+P1*.95],[-1.5,.9,-1.8+P2*.95]],{c:'accent',flow:1,th:.08}));
    if(at===3)out.push(L('w',[[1.5,.9,-1.8+P2*.95],[4.5,1,.6]],{c:'ok',flow:1,th:.08}),K('tk',6,1.1,-1.3+D/SAYFA*3.6,'',{c:'accent'}),T('tkl',6,2,-1.3+D/SAYFA*3.6,_('ofset ','offset ')+D,{pill:1,mono:1,c:'ok',fs:.5}));
    return out};

  /* 3: tasarruf: yalnız gereken iç tablolar var */
  const tasarruf=(k)=>{
    const out=[B('uz',-6,0,0,2.4,.2,8,'',{c:'hw'}),T('uzl',-5.6,1,-4.8,_('4 GB adres uzayı','4 GB address space'),{fs:.52}),
      B('kod',-6,.2,-3.2,2.2,.5,1.4,_('kod,\nveri','code,\ndata'),{c:'p1',flat:1,fs:.52,in:1}),B('yig',-6,.2,3.2,2.2,.5,1.4,_('yığın','stack'),{c:'p3',flat:1,fs:.52,in:1}),
      T('bos',-6,.8,0,_('boş','unused'),{c:'muted',fs:.5}),
      B('dis',-1,0,0,2.4,.8,4,_('dış\ntablo\n4 KB','outer\ntable\n4 KB'),{c:'p1',flat:1,hot:k===0,fs:.54})];
    const yer=[-3.2,-1.6,0,1.6,3.2];
    yer.forEach((z,i)=>{const var_=i===0||i===4,g=k>=1&&var_;
      out.push(B('ic'+i,4,0,z,2.8,g?.8:.15,1.3,g?_('iç tablo\n4 KB','inner table\n4 KB'):'',{c:'p5',ghost:!g,flat:1,hot:k===1&&var_,fs:.52}));
      if(g)out.push(L('l'+i,[[.3,.6,z*.5],[2.5,.6,z]],{c:'p5',th:.06,flow:k===1}))});
    if(k>=2)out.push(T('t',.6,2,-5,_('toplam ','total ')+kb(IKI)+' KB  ('+_('düz: ','flat: ')+mb(DUZ)+' MB)',{pill:1,fs:.56,c:'ok'}));
    if(k>=3)out.push(T('t2',-3,.3,5.4,_('TLB ıskasında 2 tablo + 1 veri erişimi','TLB miss: 2 table + 1 data access'),{pill:1,fs:.52,c:'bad'}));
    return out};

  /* 4: karma ve ters tablo */
  const karma=(k)=>{
    const out=[B('q',-6.4,0,0,2.4,.7,1.4,_('sayfa ','page ')+VPN[2],{c:'p1',flat:1,hot:k===1,fs:.46}),T('hf',-6.4,1.6,0,'h(p) = p mod '+KOVA,{mono:1,fs:.4})];
    for(let i=0;i<KOVA;i++)out.push(B('k'+i,-2.6,0,-4.2+i*1.2,1.4,.4,1.05,String(i),{c:'kern',mono:1,flat:1,hot:k>=1&&i===h(VPN[2]),fs:.5}));
    VPN.forEach((v,i)=>out.push(B('z'+i,.3+i*2.8,0,-4.2+h(v)*1.2,2.3,.5,1.05,v+' → '+(20+i*3),{c:'p5',mono:1,flat:1,hot:(k===2&&i<2)||(k===3&&i===2),fs:.44})));
    if(k>=1)out.push(L('w0',[[-5.1,.4,0],[-3.4,.4,-4.2+h(VPN[2])*1.2]],{c:'accent',flow:1,th:.07}));
    const z=-4.2+h(VPN[2])*1.2;
    if(k>=2)out.push(K('tk',.3+(k===3?2:1)*2.8,1,z,'',{c:k===3?'ok':'accent'}),T('tl',.3+(k===3?2:1)*2.8,1.8,z,k===3?_('eşleşti','match'):_('eşleşmedi','no match'),{pill:1,c:k===3?'ok':'bad'}));
    return out};
  const TERS=[[2,7],[1,3],[3,0],[1,5],[2,1],[3,4]],ARA=[1,5],BUL=TERS.findIndex(e=>e[0]===ARA[0]&&e[1]===ARA[1]);
  const ters=(k)=>{
    const out=[B('q',-6,0,0,3.4,.7,1.6,'pid '+ARA[0]+' · '+_('sayfa ','page ')+ARA[1],{c:'p1',flat:1,hot:k===0,mono:1,fs:.44}),
      T('h',0,1.1,-4.6,_('çerçeve no → (pid, sayfa)','frame no → (pid, page)'))];
    TERS.forEach(([pid,s],i)=>out.push(B('r'+i,0,0,-3.4+i*1.25,4.4,.4,1.1,i+':  pid '+pid+' · '+_('sayfa ','page ')+s,{c:i===BUL&&k>=2?'ok':'p5',mono:1,flat:1,hot:k>=1&&(k>=2?i===BUL:i<BUL),fs:.44})));
    if(k>=1)out.push(K('tk',2.8,.6,-3.4+(k>=2?BUL:1)*1.25,'',{c:k>=2?'ok':'accent'}));
    if(k>=2)out.push(L('w',[[2.4,.3,-3.4+BUL*1.25],[5,.3,-3.4+BUL*1.25]],{c:'ok',flow:1,th:.08}),B('res',6.4,0,-3.4+BUL*1.25,2.6,.7,1.4,_('çerçeve ','frame ')+BUL,{c:'ok',hot:1,flat:1,fs:.44}));
    return out};

  /* 5: dört düzey */
  const dort=(k)=>{
    const ad=['PML4','PDPT','PD','PT'],out=[T('va',0,2.4,-3.6,'9 + 9 + 9 + 9 + 12 = 48 bit',{pill:1,mono:1,fs:.5,c:'accent'})];
    ad.forEach((a,i)=>{const x=-7+i*3.5,al=k>i;
      out.push(P('p'+i,x,0,2.9,3.4,_('düzey ','level ')+(4-i),{hot:al&&i===k-1}),
        B('t'+i,x,.45,0,2.2,1.2,2.2,a+'\n512 '+_('giriş','entries'),{c:'p'+(i+1),face:'front',flat:1,hot:al&&i===k-1,fs:.4}));
      if(i&&al)out.push(L('w'+i,[[x-2.3,1,0],[x-1.2,1,0]],{c:'accent',flow:1,th:.1}))});
    out.push(B('veri',7,0,0,2.4,1.2,2.2,_('veri\nçerçevesi','data\nframe'),{c:'ok',face:'front',flat:1,ghost:k<5,hot:k===5,fs:.44}));
    if(k===5)out.push(L('w4',[[4.7,1,0],[5.7,1,0]],{c:'ok',flow:1,th:.1}),T('n',0,.3,4.6,_('TLB ıskası: 4 tablo + 1 veri = 5 bellek erişimi','TLB miss: 4 table + 1 data = 5 memory accesses'),{pill:1,fs:.48,c:'bad'}));
    return out};

  return{id:'sayfa-tablolari',goal:_('Her süreçte milyonlarca sayfa olabiliyorsa tablo belleğe nasıl sığar?','If a process can have millions of pages, how does its table fit in memory?'),
  steps:[
   {t:_('Düz tablo ne kadar yer tutar?','How big is a flat table?'),cam:[10,40],body:[
     _('32 bit adres ve 4 KB sayfada ofset 12 bittir, geriye 20 bit sayfa numarası kalır. Yani süreç başına 2²⁰ (yaklaşık bir milyon) giriş.','With 32-bit addresses and 4 KB pages the offset takes 12 bits, leaving 20 bits of page number: 2²⁰ (about a million) entries per process.'),
     _('Giriş 4 bayt ise tablo 4 MB eder ve **bitişik** durmak zorundadır. Süreç belleğinin çok azını kullansa bile.','With 4-byte entries the table takes 4 MB, and it must be **contiguous**, even if the process uses very little memory.')],
    frames:[F(_('32 bitlik adres iki parçadır.','A 32-bit address has two parts.'),duz(0)),
     F(_('Sayfa numarası 20 bit: tabloda 2²⁰ giriş gerekir.','A 20-bit page number means the table needs 2²⁰ entries.'),duz(1)),
     F(ADET+_(' giriş × ',' entries × ')+PTE+_(' bayt = ',' bytes = ')+mb(DUZ)+' MB.',duz(2)),
     F(_('Her sürecin kendi tablosu var: 100 süreçte ','Every process has its own table: 100 processes need ')+100*mb(DUZ)+' MB.',duz(3))]},
   {t:_('İki düzeyli tablo','Two-level paging'),cam:[10,46],body:[
     _('Tablonun kendisi de sayfalanır. 20 bitlik numara 10 + 10 olarak bölünür: **p1** dış tabloda, **p2** iç tabloda indistir.','The table itself is paged. The 20-bit number is split into 10 + 10: **p1** indexes the outer table and **p2** the inner one.'),
     _('Her tablo 1024 giriş × 4 bayt = 4 KB, yani tam bir çerçeve. Bu bölüşe **10-10-12** denir.','Each table holds 1024 entries × 4 bytes = 4 KB, exactly one frame. This split is called **10-10-12**.')],
    frames:[F(_('Adres üç alana ayrılır: 10, 10 ve 12 bit.','The address splits into three fields: 10, 10 and 12 bits.'),iki(0)),
     F('0x'+hex(VA,8)+': p1 = '+P1+', p2 = '+P2+', d = '+D+'.',iki(1)),
     F(_('Dış tablonun ','Entry ')+P1+_('. girişi hangi iç tabloya bakılacağını söyler.',' of the outer table says which inner table to use.'),iki(2)),
     F(_('İç tablonun ','Entry ')+P2+_('. girişi çerçeve 77’yi verir; ofset eklenir.',' of the inner table gives frame 77; the offset is added.'),iki(3))]},
   {t:_('Kazanç ve bedel','Gain and cost'),cam:[10,46],body:[
     _('Kazanç, kullanılmayan bölgeler için iç tablo **hiç ayrılmamasından** gelir. Dış girişleri geçersiz bırakmak yeter.','The saving comes from **not allocating** inner tables for unused regions. Marking the outer entries invalid is enough.'),
     _('Bedeli ek bellek erişimidir. TLB bu yüzden vazgeçilmezdir. Sık yapılan hata: tüm sayfalar kullanılırsa iki düzey düz tablodan biraz **daha çok** yer tutar.','The price is extra memory accesses, which is why the TLB matters so much. A common mistake: if every page is used, two levels take slightly **more** space than a flat table.')],
    frames:[F(_('Süreç yalnız en alttaki ve en üstteki 4 MB’ı kullanıyor.','The process uses only the lowest and highest 4 MB.'),tasarruf(0)),
     F(_('Yalnız iki iç tablo oluşturulur; ötekiler yoktur.','Only two inner tables are created; the others do not exist.'),tasarruf(1)),
     F('1 + '+ICADET+_(' tablo × 4 KB = ',' tables × 4 KB = ')+kb(IKI)+' KB.',tasarruf(2)),
     F(_('Karşılığında TLB ıskasında iki tablo okunur.','In exchange, a TLB miss reads two tables.'),tasarruf(3))],key:2},
   {t:_('Karma ve ters tablolar','Hashed and inverted tables'),body:[
     _('**Karma sayfa tablosu**nda sayfa numarası bir kovaya karılır; çakışanlar zincire eklenir. Geniş ve seyrek adres uzaylarında işe yarar.','In a **hashed page table** the page number hashes to a bucket, and collisions are chained. It suits large, sparse address spaces.'),
     _('**Ters sayfa tablosu**nda süreç başına değil, **çerçeve başına** bir giriş vardır. 4 GB bellekte 2²⁰ giriş; 8 baytlık girişle toplam 8 MB. Arama yavaştır, genellikle karma ile hızlandırılır ve sayfa paylaşımı zorlaşır.','An **inverted page table** has one entry per **frame**, not per process. 4 GB of memory gives 2²⁰ entries, 8 MB in total at 8 bytes each. Searching is slow, usually sped up by hashing, and page sharing gets harder.')],
    frames:[F(_('Karma tablo: sekiz kova, çakışanlar aynı zincirde.','Hashed table: eight buckets, colliding pages share a chain.'),karma(0)),
     F(VPN[2]+' mod '+KOVA+' = '+h(VPN[2])+_('. O kovanın zinciri taranır.','. That bucket’s chain is searched.'),karma(1)),
     F(VPN[0]+_(' ve ',' and ')+VPN[1]+_(' aynı kovada ama aranan sayfa değil.',' share the bucket but are not the page we want.'),karma(2)),
     F(_('Üçüncü düğüm eşleşir: çerçeve ','The third node matches: frame ')+(20+2*3)+'.',karma(3)),
     F(_('Ters tablo: aranan (pid 1, sayfa 5) satır satır karşılaştırılır.','Inverted table: (pid 1, page 5) is compared row by row.'),ters(1)),
     F(_('Eşleşen satırın sırası çerçeve numarasıdır: ','The position of the matching row is the frame number: ')+BUL+'.',ters(2))],key:3},
   {t:_('64 bitte dört düzey','Four levels on 64-bit'),body:[
     _('64 bit sistemler adresin tamamını kullanmaz; x86-64’te yaygın biçim 48 bittir. 48 bit için düz tablo 2³⁶ × 8 bayt = 512 GB olurdu.','64-bit systems do not use the whole address; the common x86-64 form has 48 bits. A flat table for 48 bits would be 2³⁶ × 8 bytes = 512 GB.'),
     _('Bunun yerine **dört düzey** kullanılır; her tablo 512 giriş × 8 bayt = 4 KB’dir. Beş düzeyli (57 bit) biçim de vardır.','Instead **four levels** are used, each table being 512 entries × 8 bytes = 4 KB. A five-level (57-bit) form also exists.')],
    frames:[F(_('Düz tablo ','A flat table would be ')+DUZ64/1024**3+_(' GB olurdu; mümkün değil.',' GB, which is out of the question.'),dort(0)),
     F(_('İlk 9 bit en üst tabloyu indisler.','The first 9 bits index the top table.'),dort(1)),
     F(_('Her giriş bir sonraki düzeyin tablosunu gösterir.','Each entry points to the table of the next level.'),dort(3)),
     F(_('Son tablo çerçeve numarasını verir.','The last table gives the frame number.'),dort(4)),
     F(_('TLB ıskalaması burada pahalıdır: beş bellek erişimi.','A TLB miss is expensive here: five memory accesses.'),dort(5))]}],
  quiz:{q:_('32 bit adres, 8 KB sayfa, 4 baytlık giriş. Düz sayfa tablosu ne kadar yer tutar?','32-bit addresses, 8 KB pages, 4-byte entries. How large is a flat page table?'),
   a:['4 MB','2 MB','8 MB'],ok:1,why:_('Ofset 13 bit, 2¹⁹ giriş × 4 bayt = 2 MB.','The offset is 13 bits, so 2¹⁹ entries × 4 bytes = 2 MB.')}};
});
