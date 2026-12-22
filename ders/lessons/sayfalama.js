lesson(()=>{
  const BOY=4096,SUREC=17000,CERCEVE=[5,2,7,1,6],NF=8;
  const sayfaSayisi=(boy,s)=>Math.ceil(boy/s),israf=(boy,s)=>sayfaSayisi(boy,s)*s-boy;
  const bol=a=>({p:Math.floor(a/BOY),d:a%BOY});
  const cevir=a=>{const{p,d}=bol(a);return CERCEVE[p]*BOY+d};
  const hex=(v,n=4)=>v.toString(16).toUpperCase().padStart(n,'0');
  const N=sayfaSayisi(SUREC,BOY),BOS=israf(SUREC,BOY),Z=i=>-4.2+i*1.2;

  /* 1: mantıksal sayfalar, sayfa tablosu, fiziksel çerçeveler */
  const harita=(k,o={})=>{
    const out=[T('h1',-5.4,1,-5.6,_('süreç (sayfalar)','process (pages)'),{fs:.52}),T('h2',0,1,-5.6,_('sayfa tablosu','page table'),{fs:.52}),T('h3',5.6,1,-5.6,_('fiziksel bellek (çerçeveler)','physical memory (frames)'),{fs:.52})];
    for(let i=0;i<N;i++){
      out.push(B('s'+i,-5.4,0,Z(i),3,.4,1,_('sayfa ','page ')+i,{c:'p1',flat:1,hot:o.i===i,fs:.62}));
      out.push(B('t'+i,0,0,Z(i),2.8,.3,1,i<k?i+' → '+CERCEVE[i]:i+' → ?',{c:'kern',flat:1,hot:o.i===i,mono:1,fs:.64,ghost:i>=k}));
    }
    for(let f=0;f<NF;f++){
      const i=CERCEVE.indexOf(f),dolu=i>=0&&i<k;
      out.push(B('f'+f,5.6,0,Z(f),3.8,.18,1,i<0?f+_(': başka süreç',': other process'):String(f),{c:i<0?'hw':'idle',ghost:i>=0&&!dolu,flat:1,fs:.54}));
      if(dolu)out.push(B('c'+i,5.6,.18,Z(f),3.4,.35,.85,f+_(': sayfa ',': page ')+i,{c:'p1',hot:o.i===i,flat:1,fs:.56,in:1}));
    }
    if(o.i!=null)out.push(L('a1',[[-3.8,.3,Z(o.i)],[-1.6,.3,Z(o.i)]],{c:'accent',flow:1,th:.07}),L('a2',[[1.5,.3,Z(o.i)],[3.6,.45,Z(CERCEVE[o.i])]],{c:'accent',flow:1,th:.07}));
    return out};

  /* 2: adresi bölme */
  const adres=(a,at)=>{
    const{p,d}=bol(a),f=CERCEVE[p],pa=cevir(a),o=[];
    o.push(T('lt',-5,1.6,-5,_('mantıksal adres ','logical address ')+a+' = 0x'+hex(a),{mono:1,fs:.42}));
    o.push(B('lp',-6.6,0,-3.4,2.2,.7,1.4,at>0?_('sayfa\n','page\n')+p:'0x'+hex(a)[0],{c:'p1',mono:1,hot:at===1||at===2,flat:1,fs:.4}));
    o.push(B('lo',-3.6,0,-3.4,3.4,.7,1.4,at>0?_('ofset ','offset ')+d:'0x'+hex(a).slice(1),{c:'p4',mono:1,hot:at===1,flat:1,fs:.44}));
    for(let i=0;i<N;i++)o.push(B('t'+i,-6.4,0,-.8+i*1.05,1.6,.3,.95,i+' → '+CERCEVE[i],{c:'kern',mono:1,hot:at>=2&&i===p,flat:1,fs:.38}));
    o.push(T('tt',-8.3,.6,1.3,_('tablo','table')));
    o.push(B('pp',1.5,0,-3.4,2.2,.7,1.4,at>=3?_('çerçeve\n','frame\n')+f:'?',{c:'p5',mono:1,ghost:at<3,hot:at===3,flat:1,fs:.36}),
      B('po',4.6,0,-3.4,3.4,.7,1.4,at>=3?_('ofset ','offset ')+d:'?',{c:'p4',mono:1,ghost:at<3,flat:1,fs:.44}));
    o.push(T('pt',3.6,1.6,-5,at>=4?_('fiziksel ','physical ')+pa+' = 0x'+hex(pa):_('fiziksel adres','physical address'),{mono:1,fs:.42,c:at>=4?'ok':'ink'}));
    o.push(B('mem',3.6,0,1.6,5.4,.3,3.6,'',{c:'hw'}),B('frm',3.6,.3,1.6,4.6,.25,2.8,_('çerçeve ','frame ')+(at>=3?f:'?'),{c:'p1',ghost:at<3,flat:1,fs:.44,in:1}));
    if(at===2)o.push(L('m1',[[-6.4,.5,-2.6],[-6.4,.5,-.8+p*1.05-.3]],{c:'accent',flow:1,th:.07}));
    if(at===3)o.push(L('m2',[[-5.5,.4,-.8+p*1.05],[1.8,.4,-.8+p*1.05],[1.8,.4,-2.6]],{c:'p5',flow:1,th:.07}));
    if(at===1||at===4)o.push(L('m3',[[-1.8,.35,-3.4],[.9,.35,-3.4]],{c:at===4?'ok':'line',flow:1,th:.08}));
    if(at>=4)o.push(K('tk',3.6,.7,1.6+d/BOY*2-1,'',{c:'ok'}),T('tkl',6.5,.9,1.6+d/BOY*2-1,_('ofset ','offset ')+d,{pill:1,c:'ok',mono:1}));
    return o};

  /* 3: iç parçalanma: sürecin sayfaları kule olarak */
  const dolum=(k)=>{
    const o=[T('dt',1.4,3.6,-2.6,_('süreç boyu: ','process size: ')+SUREC+_(' bayt',' bytes'),{pill:1,c:'accent',fs:.46})];
    for(let i=0;i<N;i++){const x=-5.6+i*2.8,al=i<k,dolu=Math.min(BOY,SUREC-i*BOY);
      o.push(P('b'+i,x,0,2.4,2.4,_('sayfa ','page ')+i,{hot:al&&i===k-1}));
      if(al){o.push(B('d'+i,x,.45,0,2,dolu/BOY*2,1.8,String(dolu),{c:'p1',face:'front',flat:1,mono:1,fs:.46}));
        if(dolu<BOY)o.push(B('w'+i,x,.45+dolu/BOY*2,0,2,(BOY-dolu)/BOY*2,1.8,(BOY-dolu)+_(' boş',' idle'),{c:'bad',hot:1,face:'front',flat:1,fs:.42}))}}
    return o};

  /* 4: koruma ve geçerlilik bitleri */
  const BIT=['r-x','r--','rw-','rw-','rw-'];
  const koruma=(o={})=>{
    const out=[T('ht',1.4,1.1,-5.2,_('sayfa · çerçeve · izin · geçerli','page · frame · permission · valid'))];
    for(let i=0;i<7;i++){const z=-4.2+i*1.15,var_=i<N,h=o.i===i;
      out.push(B('n'+i,-3.6,0,z,1,.3,1,String(i),{c:'idle',mono:1,flat:1,hot:h,fs:.44}),
        B('fr'+i,-2,0,z,1.8,.3,1,var_?String(CERCEVE[i]):'-',{c:'p5',mono:1,flat:1,hot:h,fs:.44,ghost:!var_}),
        B('pr'+i,.1,0,z,2,.3,1,var_?BIT[i]:'---',{c:'p4',mono:1,flat:1,hot:h,fs:.44,ghost:!var_}),
        B('v'+i,2,0,z,1.4,.3,1,var_?'v':'i',{c:var_?'ok':'bad',mono:1,flat:1,hot:h&&!var_,fs:.46}))}
    if(o.i!=null){const z=-4.2+o.i*1.15;
      out.push(B('cpu',-7,0,z,2.2,.8,1.1,o.is,{c:'usr',hot:1,flat:1,mono:1,fs:.38}),L('rq',[[-5.8,.4,z],[-4.3,.4,z]],{c:o.bad?'bad':'ok',flow:1,th:.08}),
        T('sn',5.2,.6,z,o.bad?_('tuzak!','trap!'):_('izin var','allowed'),{pill:1,c:o.bad?'bad':'ok',fs:.42}))}
    return out};

  /* 5: sayfa boyu seçimi */
  const SEC=[1024,4096,16384];
  const secim=(k)=>SEC.map((s,i)=>{const x=-5+i*5,n=sayfaSayisi(SUREC,s),w=israf(SUREC,s),al=i<k;
    return[P('g'+i,x,0,3.8,3.2,s/1024+' KB '+_('sayfa','pages'),{hot:al&&i===k-1}),
      B('e'+i,x-.9,.45,0,1.3,al?n*.2:.1,1.3,al?String(n):'',{c:'kern',face:'front',flat:1,ghost:!al,hot:al&&i===k-1,fs:.5}),
      B('is'+i,x+.9,.45,0,1.3,al?Math.max(.6,w/4000):.1,1.3,al?String(w):'',{c:'bad',face:'front',flat:1,ghost:!al,fs:.42}),
      T('te'+i,x-.9,al?n*.2+1:1,0,_('giriş','entries'),{fs:.32,c:'muted'}),T('ti'+i,x+.9,al?Math.max(.6,w/4000)+1:1,0,_('israf B','waste B'),{fs:.32,c:'muted'})]});

  const P0=bol(9500),P1=bol(4100);
  return{id:'sayfalama',goal:_('Süreç bellekte dağınık duruyorsa adresleri nasıl doğru yere gider?','If a process is scattered all over memory, how do its addresses still reach the right place?'),
  steps:[
   {t:_('Sayfa, çerçeve, tablo','Page, frame, table'),cam:[10,50],body:[
     _('Mantıksal bellek eşit boylu **sayfa**lara, fiziksel bellek aynı boyda **çerçeve**lere bölünür. Her sayfa herhangi bir boş çerçeveye konabilir.','Logical memory is split into equal-sized **pages**, physical memory into **frames** of the same size. Any page can go into any free frame.'),
     _('Hangi sayfanın hangi çerçevede olduğunu sürece özel **sayfa tablosu** tutar. Bitişik yer gerekmediği için dış parçalanma kalmaz.','A per-process **page table** records which frame holds each page. No contiguous space is needed, so external fragmentation disappears.')],
    frames:[F(_('Süreç ','The process is ')+SUREC+_(' bayt: 4 KB’lik ',' bytes: ')+N+_(' sayfa.',' pages of 4 KB.'),harita(0)),
     F(_('Sayfa 0, çerçeve ','Page 0 goes to frame ')+CERCEVE[0]+_('’e yüklenir ve tabloya yazılır.',' and the table records it.'),harita(1,{i:0})),
     F(_('Sayfa 1, çerçeve ','Page 1 goes to frame ')+CERCEVE[1]+_('’ye gider. Sıra korunmak zorunda değil.','. The order does not have to be kept.'),harita(2,{i:1})),
     F(_('Sayfa 2 ve 3 de boş çerçevelere dağılır.','Pages 2 and 3 are scattered into free frames too.'),harita(4,{i:3})),
     F(_('Sayfa 4 de yüklendi. Süreç dağınık ama tablo her parçayı bulur.','Page 4 is loaded. The process is scattered, yet the table finds every piece.'),harita(N))]},
   {t:_('Adresi ikiye bölmek','Splitting the address'),body:[
     _('Sayfa boyu 4 KB = 4096 = 2¹² bayt olduğundan adresin alt 12 biti **ofset**, üst bitleri **sayfa numarası**dır. Onluk sistemde: sayfa = adres ÷ 4096 (tam bölüm), ofset = kalan.','A page is 4 KB = 4096 = 2¹² bytes, so the low 12 bits of an address are the **offset** and the high bits are the **page number**. In decimal: page = address ÷ 4096 (integer), offset = remainder.'),
     _('Çeviride yalnız sayfa numarası değişir, ofset aynen kalır. Fiziksel adres = çerçeve × 4096 + ofset.','Translation replaces only the page number; the offset is copied unchanged. Physical address = frame × 4096 + offset.')],
    frames:[F(_('CPU 9500 adresini üretir. 16’lık yazımda 0x251C.','The CPU produces address 9500, or 0x251C in hexadecimal.'),adres(9500,0)),
     F('9500 = '+P0.p+' × 4096 + '+P0.d+_('. Sayfa 2, ofset ','. Page 2, offset ')+P0.d+'.',adres(9500,1)),
     F(_('Sayfa numarası tabloda indis olarak kullanılır.','The page number indexes the page table.'),adres(9500,2)),
     F(_('Tablo çerçeve ','The table returns frame ')+CERCEVE[P0.p]+_('’yi verir. Ofset olduğu gibi kopyalanır.','. The offset is copied as it is.'),adres(9500,3)),
     F(CERCEVE[P0.p]+' × 4096 + '+P0.d+' = '+cevir(9500)+_('. Onaltılıkta yalnız ilk basamak değişti.','. In hex only the first digit changed.'),adres(9500,4)),
     F(_('Bir örnek daha: 4100 → sayfa ','One more: 4100 → page ')+P1.p+_(', ofset ',', offset ')+P1.d+' → '+cevir(4100)+'.',adres(4100,4))],key:4},
   {t:_('İç parçalanma','Internal fragmentation'),body:[
     _('Bellek sayfa sayfa verildiği için süreç boyu 4096’nın katı değilse son sayfanın bir kısmı boş kalır. Bu **iç parçalanma**dır.','Memory is handed out page by page, so unless the size is a multiple of 4096 part of the last page stays unused. That is **internal fragmentation**.'),
     _('Boş kısım en çok bir sayfadan 1 bayt eksiktir; ortalama süreç başına yarım sayfa beklenir.','The waste is at most one page minus 1 byte, and half a page per process is expected on average.')],
    frames:[F(SUREC+_(' bayt için kaç sayfa gerekir?',' bytes need how many pages?'),dolum(0)),
     F(_('İlk dört sayfa tam dolar: ','The first four pages fill completely: ')+4*BOY+_(' bayt.',' bytes.'),dolum(4)),
     F(_('Kalan ','The remaining ')+(SUREC-4*BOY)+_(' bayt beşinci sayfaya girer.',' bytes go into a fifth page.'),dolum(5)),
     F(N+' × 4096 − '+SUREC+' = '+BOS+_(' bayt ayrıldı ama kullanılmıyor.',' bytes are allocated but unused.'),[...dolum(5),K('im',5.6,3,0,'',{c:'bad'})])]},
   {t:_('Koruma bitleri','Protection bits'),body:[
     _('Her tablo girişi çerçeve numarasının yanında **izin bitleri** (okuma, yazma, çalıştırma) ve bir **geçerli/geçersiz** biti taşır.','Besides the frame number, each table entry carries **permission bits** (read, write, execute) and a **valid/invalid** bit.'),
     _('Donanım bunları her erişimde denetler. İzinsiz yazma ya da sürecin adres uzayında olmayan sayfaya erişim tuzak üretir.','The hardware checks them on every access. A forbidden write, or a page outside the process’s address space, causes a trap.')],
    frames:[F(_('Kod sayfası r-x, sabitler r--, veriler rw-. 5 ve 6 geçersiz.','Code is r-x, constants r--, data rw-. Entries 5 and 6 are invalid.'),koruma()),
     F(_('Sayfa 2’ye yazma: izin rw-, erişim sürer.','A write to page 2: it is rw-, so the access goes ahead.'),koruma({i:2,is:_('yaz','write')})),
     F(_('Sayfa 0’dan komut çekme: r-x izinli.','Fetching an instruction from page 0: r-x allows it.'),koruma({i:0,is:_('çalıştır','execute')})),
     F(_('Sayfa 0’a yazma: kod sayfası salt okunur, tuzak.','A write to page 0: code is read-only, so it traps.'),koruma({i:0,is:_('yaz','write'),bad:1})),
     F(_('Sayfa 5’e erişim: geçersiz bit, tuzak.','An access to page 5: the invalid bit is set, so it traps.'),koruma({i:5,is:_('oku','read'),bad:1}))],key:3},
   {t:_('Sayfa boyu seçimi','Choosing a page size'),body:[
     _('Küçük sayfa iç parçalanmayı azaltır ama tabloyu büyütür. Büyük sayfa tabloyu küçültür, diskle aktarımı verimli kılar, fakat daha çok yer boşa gider.','Small pages cut internal fragmentation but enlarge the table. Large pages shrink the table and make disk transfers efficient, yet waste more space.'),
     _('Yaygın temel sayfa boyu 4 KB’dir; birçok işlemci ayrıca MB düzeyinde **büyük sayfa**ları destekler.','4 KB is the common base page size, and many processors also support **huge pages** measured in megabytes.')],
    frames:[F(_('Aynı ','The same ')+SUREC+_(' baytlık süreç, üç sayfa boyu.','-byte process with three page sizes.'),secim(0)),
     ...SEC.map((s,i)=>F(s/1024+' KB: '+sayfaSayisi(SUREC,s)+_(' giriş, ',' entries, ')+israf(SUREC,s)+_(' bayt israf.',' bytes wasted.'),secim(i+1)))]}],
  quiz:{q:_('Sayfa boyu 4 KB, sayfa 3 çerçeve 9’da. 12300 mantıksal adresinin fiziksel karşılığı nedir?','Pages are 4 KB and page 3 is in frame 9. What is the physical address of logical address 12300?'),
   a:['36876','36864','49164'],ok:0,why:_('12300 = 3 × 4096 + 12. Fiziksel adres 9 × 4096 + 12 = 36876.','12300 = 3 × 4096 + 12, so the physical address is 9 × 4096 + 12 = 36876.')}};
});
