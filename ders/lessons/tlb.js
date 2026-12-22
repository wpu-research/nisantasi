lesson(()=>{
  const TLBNS=2,MEM=80;                       // ns: TLB arama ve bir bellek erişimi
  const isabet=TLBNS+MEM,iska=TLBNS+2*MEM;
  const eat=a=>Math.round((a*isabet+(1-a)*iska)*100)/100;
  const sayi=v=>LANG==='tr'?String(v).replace('.',','):String(v);
  const yuzde=a=>LANG==='tr'?'%'+Math.round(a*100):Math.round(a*100)+'%';
  const A1=.8,A2=.98;
  const TABLO={0:9,1:4,2:12,3:7,4:3,5:8};

  /* TLB (4 girişli, LRU) için başvuru dizisi */
  const BAS=[1,3,1,1,3,4,0,1],KAP=4;
  const iz=[];{let t=[];for(const p of BAS){const h=t.some(e=>e===p);let atilan=null;
    if(h){}else{if(t.length===KAP){let eski=0,en=1e9;t.forEach((q,i)=>{const son=iz.map(x=>x.p).lastIndexOf(q);if(son<en){en=son;eski=i}});atilan=t[eski];t=t.map((q,i)=>i===eski?p:q)}else t=[...t,p]}
    iz.push({p,h,t:[...t],atilan})}}
  const ISAB=iz.filter(x=>x.h).length;

  /* 1-2: CPU, TLB, sayfa tablosu (bellekte), veri */
  const yol=(o)=>{
    const{p,at,tlb=[],hit}=o,out=[];
    out.push(P('pc',-7,0,2.8,2.8,'CPU'),M('cpu','cpu',-7,.45,0,{s:.85,label:'CPU',hot:at==='cpu'}));
    out.push(P('pt',-1.8,-3,4,5,'TLB',{hot:at==='tlb'}));
    for(let i=0;i<4;i++){const q=tlb[i];out.push(B('e'+i,-1.8,.45,-4.6+i*1.05,3.2,.35,.95,q==null?'-':q+' → '+TABLO[q],{c:'p5',mono:1,flat:1,ghost:q==null,hot:q===p&&(at==='tlb'||at==='data'),fs:.46}))}
    out.push(P('pm',5,0,5,9.4,_('Ana bellek','Main memory')));
    out.push(T('pth',3.8,2,-4.2,_('sayfa tablosu','page table'),{fs:.36}));
    for(let i=0;i<6;i++)out.push(B('pt'+i,3.8,.45,-3.6+i*.8,2,.3,.72,i+' → '+TABLO[i],{c:'kern',mono:1,flat:1,hot:at==='pt'&&i===p,fs:.4,in:1}));
    out.push(B('data',5,.45,2.8,3.6,.9,1.8,at==='data'?_('çerçeve ','frame ')+TABLO[p]+_('\nveri','\ndata'):_('veri\nçerçeveleri','data\nframes'),{c:'p1',hot:at==='data',flat:1,fs:.42,in:1}));
    const yer={cpu:[-7,1.2,0],tlb:[-1.8,1.3,-4.6+Math.max(0,tlb.indexOf(p))*1.05],miss:[-1.8,1.6,-1.2],pt:[3.8,1.2,-3.6+p*.8],data:[5,1.8,2.8]}[at];
    out.push(K('tk',...yer,'',{c:hit===false&&at!=='data'?'bad':'accent'}),T('tl',yer[0]-(at==='pt'?-2:0),yer[1]+.75,yer[2],o.lab||_('sayfa ','page ')+p,{pill:1,mono:1,c:hit===false?'bad':hit?'ok':'accent'}));
    if(at==='tlb'||at==='miss')out.push(L('w1',[[-5.6,.5,0],[-4,.5,0],[-3.9,.5,-2.4]],{c:'accent',flow:1,th:.08}));
    if(at==='pt')out.push(L('w2',[[.2,.6,-2.4],[1.5,.6,-2.4],[2.7,.6,-3.6+p*.8]],{c:'bad',flow:1,th:.08}));
    if(at==='data')out.push(L('w3',hit?[[.2,.6,-2.4],[1.3,.6,-1],[2.9,.9,2.6]]:[[2.7,.6,-3.6+p*.8],[2.3,.6,0],[3.6,.9,1.9]],{c:'ok',flow:1,th:.08}));
    return out};

  /* 3: etkin erişim süresi: süre blokları (x = ns) ve ağırlıklar */
  const S=.055,X0=-6;
  const sure=(k)=>{
    const out=[];
    const sira=(id,z,ad,parca,hot)=>{let x=X0;parca.forEach(([ns,lab,c],i)=>{const w=Math.max(ns*S,.35);out.push(B(id+i,x+w/2,0,z,w-.05,.6,1.5,ns<10?'':lab+'\n'+ns+' ns',{c,flat:1,hot,fs:.4}));x+=w});
      out.push(T(id+'a',X0-2,.6,z,ad,{fs:.44,c:hot?'accent':'ink'}),T(id+'s',x+1.4,.6,z,parca.reduce((s,q)=>s+q[0],0)+' ns',{mono:1,pill:1,c:hot?'accent':'muted',fs:.44}))};
    sira('h',-2.6,_('isabet','hit'),[[TLBNS,'TLB','p5'],[MEM,_('veri','data'),'p1']],k===1);
    sira('m',0,_('ıskalama','miss'),[[TLBNS,'TLB','p5'],[MEM,_('tablo','table'),'kern'],[MEM,_('veri','data'),'p1']],k===2);
    out.push(T('tlbn',X0,1.5,-3.6,'TLB '+TLBNS+' ns',{fs:.36,c:'p5'}));
    if(k>=3){const a=k===3?A1:A2,v=eat(a);
      out.push(B('ea',X0+v*S/2,0,2.8,v*S,.6,1.5,_('ortalama ','average ')+sayi(v)+' ns',{c:'ok',hot:1,flat:1,fs:.44}),
        T('eal',X0-2,.6,2.8,_('isabet ','hit ratio ')+yuzde(a),{fs:.44,c:'ok'}),
        T('eaf',-1,.3,4.8,sayi(a)+' × '+isabet+' + '+sayi(Math.round((1-a)*100)/100)+' × '+iska+' = '+sayi(v)+' ns',{mono:1,pill:1,fs:.44,c:'ok'}))}
    return out};

  /* 4: başvuru dizisi ve 4 girişli TLB */
  const dizi=(k)=>{
    const out=[T('rs',0,1.4,-4.6,_('başvurulan sayfalar','referenced pages'))];
    BAS.forEach((p,i)=>out.push(B('r'+i,-5.6+i*1.6,0,-3.2,1.4,.5,1.4,String(p),{c:i<k?(iz[i].h?'ok':'bad'):'idle',hot:i===k-1,fs:.7,flat:1,mono:1})));
    out.push(P('pt',0,1,10.6,3,'TLB'));
    const t=k?iz[k-1].t:[];
    for(let i=0;i<KAP;i++){const q=t[i];out.push(B(q==null?'bos'+i:'s'+q,-3.6+i*2.4,.45,1,2.1,.6,1.8,q==null?'-':q+' → '+TABLO[q],{c:'p5',ghost:q==null,hot:k>0&&q===iz[k-1].p,flat:1,mono:1,fs:.48}))}
    if(k)out.push(K('tk',-5.6+(k-1)*1.6,1,-3.2,'',{c:iz[k-1].h?'ok':'bad'}));
    const h=iz.slice(0,k).filter(x=>x.h).length;
    out.push(T('sc',0,.3,4.6,_('isabet ','hits ')+h+' / '+k,{pill:1,mono:1,c:'accent',fs:.46}));
    return out};

  /* 5: bağlam değişimi: ASID'siz boşaltma, ASID ile birlikte durma */
  const baglam=(asid,an)=>{
    const out=[P('cp',0,-3.8,5,2.2,_('Çalışan süreç','Running process')),M('app','run',0,.45,-3.8,{label:an<2?'P1':'P2',c:an<2?'p1':'p2',hot:an===2}),
      P('pt',0,1,9,6,asid?_('TLB (ASID’li)','TLB (with ASIDs)'):_('TLB (ASID’siz)','TLB (no ASIDs)'))];
    const ilk=[[1,1,4],[1,3,7]],yeni=[[2,1,11],[2,0,5]];
    let e=an===0?ilk:an===1?ilk:asid?(an===2?ilk:[...ilk,...yeni]):(an===2?[]:yeni);
    for(let i=0;i<4;i++){const q=e[i],z=-.9+i*1.25;
      out.push(B('en'+i,0,.45,z,6.6,.4,1.05,q?(asid?'ASID '+q[0]+' · ':'')+_('sayfa ','page ')+q[1]+' → '+q[2]:_('boş','empty'),{c:q?'p'+q[0]:'idle',ghost:!q,flat:1,mono:1,fs:.46,hot:an===3&&q&&q[0]===2}))}
    if(!asid&&an===2)out.push(T('fl',0,2.2,1,_('boşaltıldı (flush)','flushed'),{pill:1,c:'bad',fs:.46}));
    return out};

  return{id:'tlb',goal:_('Sayfa tablosu bellekteyse her erişim iki erişime mi dönüşür?','If the page table lives in memory, does every access turn into two?'),
  steps:[
   {t:_('TLB ıskalaması','A TLB miss'),body:[
     _('Sayfa tablosu ana bellektedir. Önbellek olmasa her veri erişimi için önce tabloya, sonra veriye gidilir: iki bellek erişimi.','The page table lives in main memory. Without a cache every data access would need one trip to the table and another to the data.'),
     _('**TLB** (translation lookaside buffer), son kullanılan sayfa → çerçeve eşlemelerini tutan küçük ve çok hızlı bir donanım önbelleğidir.','The **TLB** (translation lookaside buffer) is a small, very fast hardware cache of recently used page-to-frame mappings.')],
    frames:[F(_('CPU sayfa 2’ye erişmek istiyor.','The CPU wants to access page 2.'),yol({p:2,at:'cpu',tlb:[5,0]})),
     F(_('Önce TLB’ye bakılır: sayfa 2 yok. Bu bir ıskalama.','The TLB is checked first: page 2 is not there. That is a miss.'),yol({p:2,at:'miss',tlb:[5,0],hit:false})),
     F(_('Bellekteki sayfa tablosu okunur: sayfa 2, çerçeve 12.','The page table in memory is read: page 2 is in frame 12.'),yol({p:2,at:'pt',tlb:[5,0],hit:false})),
     F(_('Eşleme TLB’ye yazılır ve veriye erişilir. Toplam iki bellek erişimi.','The mapping is stored in the TLB and the data is read: two memory accesses.'),yol({p:2,at:'data',tlb:[5,0,2],hit:false}))]},
   {t:_('TLB isabeti','A TLB hit'),body:[
     _('Eşleme TLB’de bulunursa tabloya gidilmez. TLB tüm girişlerini aynı anda karşılaştırır, bu yüzden arama çok kısadır.','If the mapping is in the TLB, the table is skipped. The TLB compares all its entries at once, so the lookup is very short.'),
     _('Programlar bir süre aynı sayfalarda dolaşır (**yerellik**). Bu yüzden onlarca ya da birkaç bin girişli bir TLB bile çoğu erişimi yakalar.','Programs stay on the same pages for a while (**locality**), so even a TLB with tens to a few thousand entries catches most accesses.')],
    frames:[F(_('CPU yine sayfa 2’den bir adres üretti.','The CPU issues another address in page 2.'),yol({p:2,at:'cpu',tlb:[5,0,2]})),
     F(_('TLB’de var: isabet.','It is in the TLB: a hit.'),yol({p:2,at:'tlb',tlb:[5,0,2],hit:true,lab:_('isabet','hit')})),
     F(_('Doğrudan veriye gidilir. Tek bellek erişimi yeter.','Straight to the data: one memory access is enough.'),yol({p:2,at:'data',tlb:[5,0,2],hit:true,lab:_('isabet','hit')}))]},
   {t:_('Etkin erişim süresi','Effective access time'),cam:[18,44],body:[
     _('**İsabet oranı** α, erişimlerin TLB’de bulunan kısmıdır. **Etkin erişim süresi** = α × isabet süresi + (1 − α) × ıskalama süresi.','The **hit ratio** α is the share of accesses found in the TLB. **Effective access time** = α × hit time + (1 − α) × miss time.'),
     _('Burada TLB araması ~2 ns, bellek ~80 ns alınmıştır. Sık yapılan hata: ıskalamada TLB araması ve iki bellek erişimi birlikte sayılmalıdır.','Here a TLB lookup is taken as ~2 ns and memory as ~80 ns. A common mistake: a miss costs the TLB lookup plus two memory accesses.')],
    frames:[F(_('Süreler: TLB ~2 ns, bir bellek erişimi ~80 ns.','Timings: TLB ~2 ns, one memory access ~80 ns.'),sure(0)),
     F(_('İsabet: ','A hit: ')+TLBNS+' + '+MEM+' = '+isabet+' ns.',sure(1)),
     F(_('Iskalama: ','A miss: ')+TLBNS+' + '+MEM+' + '+MEM+' = '+iska+' ns.',sure(2)),
     F(yuzde(A1)+_(' isabetle ortalama ',' hits gives an average of ')+sayi(eat(A1))+' ns.',sure(3)),
     F(yuzde(A2)+_(' isabetle ',' hits brings it to ')+sayi(eat(A2))+_(' ns: TLB’siz 160 ns’nin yarısına yakın.',' ns, close to half of the 160 ns without a TLB.'),sure(4))]},
   {t:_('TLB dolunca','When the TLB is full'),cam:[20,42],body:[
     _('TLB küçüktür. Doluyken yeni bir eşleme gelirse bir giriş atılır; burada en uzun süredir kullanılmayan (LRU) atılıyor.','The TLB is small. When it is full, a new mapping evicts an entry; here the least recently used one goes (LRU).'),
     _('Gerçek donanım LRU’yu yaklaşık uygular ya da başka bir politika kullanır. Bazı girişler, örneğin çekirdek sayfaları, sabitlenebilir.','Real hardware only approximates LRU or uses another policy. Some entries, such as kernel pages, can be pinned.')],
    frames:[F(_('4 girişli boş bir TLB ve sekiz başvuru.','An empty 4-entry TLB and eight references.'),dizi(0)),
     F(_('1 ve 3 ilk kez geliyor: iki ıskalama.','1 and 3 appear for the first time: two misses.'),dizi(2)),
     F(_('1, 1, 3 hazır bulunuyor: üç isabet.','1, 1 and 3 are already there: three hits.'),dizi(5)),
     F(_('4 ve 0 yeni. TLB dolar.','4 and 0 are new. The TLB fills up.'),dizi(7)),
     F(_('Son 1 de isabet. Toplam ','The final 1 hits too. In total ')+ISAB+' / '+BAS.length+_(' isabet.',' hits.'),dizi(8))]},
   {t:_('Bağlam değişimi ve ASID','Context switches and ASIDs'),body:[
     _('Her sürecin tablosu farklıdır: P1’in “sayfa 1”i ile P2’ninki başka çerçevelerdedir. Eski girişler yeni süreç için kullanılamaz.','Each process has its own table: page 1 of P1 and page 1 of P2 sit in different frames. Old entries must not serve the new process.'),
     _('Ya TLB her bağlam değişiminde boşaltılır ya da her girişe **ASID** (adres uzayı kimliği) eklenir. ASID ile girişler yan yana durur, dönüşte ıskalama azalır.','Either the TLB is flushed on every context switch, or each entry is tagged with an **ASID** (address-space identifier). With ASIDs entries coexist, so there are fewer misses on return.')],
    frames:[F(_('ASID’siz: TLB’de P1’in iki eşlemesi var.','Without ASIDs: the TLB holds two mappings of P1.'),baglam(0,0)),
     F(_('P2’ye geçilince TLB boşaltılır.','On the switch to P2 the TLB is flushed.'),baglam(0,2)),
     F(_('P2 her sayfa için yeniden ıskalar.','P2 has to miss again on every page.'),baglam(0,3)),
     F(_('ASID’li: her girişin sahibi yazılı.','With ASIDs: every entry records its owner.'),baglam(1,1)),
     F(_('P2’nin girişleri eklenir, P1’inkiler de kalır.','P2 adds its entries and those of P1 stay.'),baglam(1,3))]}],
  quiz:{q:_('TLB araması 2 ns, bellek 80 ns, isabet oranı %90. Etkin erişim süresi nedir?','TLB lookup 2 ns, memory 80 ns, hit ratio 90%. What is the effective access time?'),
   a:['82 ns',sayi(eat(.9))+' ns','162 ns'],ok:1,why:_('0,9 × 82 + 0,1 × 162 = 90 ns.','0.9 × 82 + 0.1 × 162 = 90 ns.')}};
});
