lesson(()=>{
  const DIZI=[5,2,4,5,1,2,5,3,2,4,5,1],BEL=[1,2,3,4,1,2,5,1,2,3,4,5];
  /* her başvurudan sonraki yuvalar, isabet/hata, atılan sayfa ve sonraki atılma ölçütü */
  const calis=(dizi,n,y)=>{
    const f=Array(n).fill(null),giris={},son={},iz=[];
    dizi.forEach((p,t)=>{
      let hit=f.includes(p),atilan=null,yuva=f.indexOf(p),neden=null;
      if(!hit){yuva=f.indexOf(null);
        if(yuva<0){
          const sonraki=q=>{const k=dizi.indexOf(q,t+1);return k<0?Infinity:k};
          const puan=f.map(q=>y==='fifo'?-giris[q]:y==='lru'?-son[q]:sonraki(q));
          yuva=puan.indexOf(Math.max(...puan));atilan=f[yuva];neden=y==='fifo'?giris[atilan]:y==='lru'?son[atilan]:sonraki(atilan)}
        f[yuva]=p;giris[p]=t}
      son[p]=t;
      iz.push({p,t,hit,atilan,yuva,neden,f:[...f],
        bilgi:f.map(q=>{if(q==null)return null;if(y==='fifo')return giris[q]+1;if(y==='lru')return son[q]+1;const k=dizi.indexOf(q,t+1);return k<0?'∞':k+1})})});
    return iz};
  const say=iz=>iz.filter(x=>!x.hit).length;
  const R={fifo:calis(DIZI,3,'fifo'),opt:calis(DIZI,3,'opt'),lru:calis(DIZI,3,'lru')};
  const N={fifo:say(R.fifo),opt:say(R.opt),lru:say(R.lru)};
  const B3=calis(BEL,3,'fifo'),B4=calis(BEL,4,'fifo'),L3=calis(BEL,3,'lru'),L4=calis(BEL,4,'lru');
  const RENK=p=>'p'+((p-1)%6+1);

  /* başvuru dizisi: t anında jetonlar isabete göre renklenir */
  const serit=(dizi,iz,k,z,on='r')=>dizi.map((p,i)=>B(on+i,-6.6+i*1.2,0,z,1,.45,1.1,String(p),{c:i<k?(iz[i].hit?'ok':'bad'):'idle',hot:i===k-1,flat:1,mono:1,fs:.6}));

  /* 1-3: üç yuva */
  const yuvalar=(y,k)=>{
    const iz=R[y],d=k?iz[k-1]:null,xs=[-4.2,0,4.2];
    const et={fifo:_('giriş t=','loaded t='),lru:_('son t=','last t='),opt:_('sonraki t=','next t=')}[y];
    const out=[T('h',0,1.3,-6,_('başvuru dizisi (t = 1 … 12)','reference string (t = 1 … 12)')),serit(DIZI,iz,k,-4.6)];
    xs.forEach((x,i)=>{out.push(P('y'+i,x,.4,3.4,3,_('yuva ','frame ')+(i+1),{hot:!!d&&!d.hit&&d.yuva===i}));
      const q=d?d.f[i]:null;
      if(q!=null)out.push(B('pg'+q,x,.45,.4,2.4,1,2,String(q),{c:RENK(q),flat:1,fs:.9,mono:1,hot:d.p===q,in:1}),T('b'+i,x,2.8,.4,et+d.bilgi[i],{mono:1,pill:1,fs:.4,c:'muted'}))});
    if(d&&d.atilan!=null)out.push(B('pg'+d.atilan,6.8,0,3.6,1.6,.7,1.4,String(d.atilan),{c:'bad',flat:1,fs:.8,mono:1,hot:1}),T('cl',6.8,1.5,3.6,_('atıldı','evicted'),{c:'bad',fs:.4}));
    out.push(T('sc',-6.2,.3,4.6,y.toUpperCase()+' · '+_('hata: ','faults: ')+iz.slice(0,k).filter(x=>!x.hit).length+' / '+k,{pill:1,mono:1,c:'accent',fs:.5}));
    return out};
  const F_=(y,k,c)=>F(c,yuvalar(y,k));

  /* 4: saat algoritması */
  const SAAT=(()=>{
    let f=[7,3,9,4],r=[1,0,1,1],el=0;const s=[];
    const kaydet=(ek={})=>s.push({f:[...f],r:[...r],el,...ek});
    kaydet();
    const koy=yeni=>{while(r[el]){r[el]=0;el=(el+1)%4;kaydet({temiz:(el+3)%4,yeni})}
      const atilan=f[el],yuva=el;f[el]=yeni;r[el]=1;el=(el+1)%4;kaydet({yuva,atilan,yeni})};
    koy(6);koy(8);return s})();
  const YER=[[0,-3.2],[3.6,0],[0,3.2],[-3.6,0]];
  const saat=(j)=>{
    const d=SAAT[j],out=[B('mil',0,0,0,1.2,.5,1.2,'',{c:'metal',hot:1})];
    d.f.forEach((p,i)=>{const[x,z]=YER[i];
      out.push(P('s'+i,x,z,2.8,2.2,_('yuva ','frame ')+i,{hot:d.yuva===i}),B('pg'+p,x,.45,z,1.8,.7,1.4,String(p),{c:RENK(p),flat:1,fs:.7,mono:1,hot:d.yuva===i,in:1}),
        T('r'+i,x,2.5,z,'R = '+d.r[i],{pill:1,mono:1,fs:.44,c:d.r[i]?'accent':'muted'}))});
    const[hx,hz]=YER[d.el];
    out.push(L('el',[[0,.6,0],[hx*.55,.6,hz*.55]],{c:'bad',th:.14}));
    if(d.yeni)out.push(T('ye',-5.6,1.2,-3.6,_('gelen: sayfa ','incoming: page ')+d.yeni,{pill:1,c:'accent',fs:.46}));
    if(d.atilan!=null)out.push(B('pg'+d.atilan,6.4,0,3.4,1.5,.6,1.2,String(d.atilan),{c:'bad',flat:1,hot:1,fs:.6,mono:1}),T('at',6.4,1.4,3.4,_('atıldı','evicted'),{c:'bad',fs:.4}));
    return out};
  const saatYazi=(d,j)=>j===0?_('Dört yuva dolu. İbre yuva 0’da; her sayfanın bir başvuru biti var.','Four frames are full. The hand is at frame 0 and each page has a reference bit.'):
    d.atilan!=null?'R = 0: '+_('sayfa ','page ')+d.atilan+_(' atılır, ',' is evicted and ')+d.yeni+_(' yuva ',' goes into frame ')+d.yuva+_(['’a','’e','’ye','’e'][d.yuva]+' konur.','.'):
    _('Yuva ','Frame ')+d.temiz+_(': R = 1 idi. Sıfırlanır, ikinci şans verilir.',': R was 1. It is cleared and the page gets a second chance.');

  /* 5: Belady */
  const belady=(k,y)=>{
    const a=y==='lru'?L3:B3,b=y==='lru'?L4:B4,ad=y==='lru'?'LRU':'FIFO';
    const out=[T('h',0,1.3,-5.6,ad+_(' · dizi: ',' · string: ')+BEL.join(' '),{mono:1,fs:.44}),serit(BEL,a,k,-4.2,'a'),serit(BEL,b,k,3.4,'b')];
    [[a,3,-1.8,'ust'],[b,4,1,'alt']].forEach(([iz,n,z,id])=>{const d=k?iz[k-1]:null;
      for(let i=0;i<4;i++){const x=-4.2+i*2.6,var_=i<n,q=d&&var_?d.f[i]:null;
        out.push(B(id+'s'+i,x,0,z,2.2,.2,1.9,'',{c:'hw',ghost:!var_}));
        if(q!=null)out.push(B(id+'p'+i,x,.2,z,1.6,.8,1.4,String(q),{c:RENK(q),flat:1,fs:.7,mono:1,hot:d.yuva===i&&!d.hit,in:1}))}
      out.push(T(id+'t',-7.8,.6,z,n+_(' yuva',' frames'),{fs:.44}),T(id+'n',7.2,.6,z,_('hata ','faults ')+iz.slice(0,k).filter(x=>!x.hit).length,{pill:1,mono:1,fs:.48,c:'bad'}))});
    return out};

  const d=(y,k)=>R[y][k-1];
  return{id:'sayfa-degistirme',goal:_('Boş çerçeve kalmadıysa hangi sayfayı atmalı?','When no frame is free, which page should be thrown out?'),
  steps:[
   {t:_('FIFO: ilk giren ilk çıkar','FIFO: first in, first out'),cam:[20,42],body:[
     _('Hata olduğunda boş çerçeve yoksa bir **kurban** seçilir. Değiştirilmişse (kirli bit) önce diske yazılır.','When a fault finds no free frame, a **victim** is chosen. If it was modified (dirty bit), it is written to disk first.'),
     _('**FIFO** bellekte en uzun süredir duran sayfayı atar. Basittir ama sayfanın hâlâ kullanılıp kullanılmadığına bakmaz.','**FIFO** evicts the page that has been in memory the longest. It is simple but ignores whether the page is still in use.')],
    frames:[F_('fifo',3,_('5, 2, 4 boş yuvalara girer: üç hata.','5, 2 and 4 fill the empty frames: three faults.')),
     F_('fifo',4,_('5 bellekte: isabet. FIFO sırası değişmez.','5 is in memory: a hit. The FIFO order does not change.')),
     F_('fifo',5,_('1 gelir. En eski giriş ','1 arrives. The oldest is ')+d('fifo',5).atilan+_(', o atılır.',', so it goes.')),
     F_('fifo',7,_('5 az önce atılmıştı: yeniden hata, ','5 was just evicted: it faults again and ')+d('fifo',7).atilan+_(' atılır.',' is evicted.')),
     F_('fifo',12,_('Dizi sonunda FIFO toplam ','By the end FIFO has ')+N.fifo+_(' sayfa hatası verir.',' page faults.'))]},
   {t:_('OPT: en geç kullanılacak olanı at','OPT: evict the one needed last'),cam:[20,42],body:[
     _('**OPT** (en iyi algoritma), gelecekte en uzun süre kullanılmayacak sayfayı atar. Aynı çerçeve sayısında en az hatayı verir.','**OPT**, the optimal algorithm, evicts the page that will not be used for the longest time. No algorithm faults less with the same number of frames.'),
     _('Geleceği bilmek gerektiği için uygulanamaz. Diğer algoritmaları ölçmek için alt sınır olarak kullanılır.','It cannot be built, since it needs the future. It serves as the lower bound against which other algorithms are measured.')],
    frames:[F_('opt',3,_('İlk üç hata kaçınılmazdır. Etiketler sonraki kullanım anını gösterir.','The first three faults are unavoidable. The tags show each next use.')),
     F_('opt',5,_('1 gelir: en geç istenecek olan ','1 arrives: the page needed furthest ahead is ')+d('opt',5).atilan+'.'),
     F_('opt',8,_('3 gelir: ','3 arrives: ')+d('opt',8).atilan+_(' atılır.',' is evicted.')),
     F_('opt',10,_('4 gelir: ','4 arrives: ')+d('opt',10).atilan+_(' artık gerekmediği için atılır.',' is no longer needed, so it goes.')),
     F_('opt',12,_('OPT toplam ','OPT ends with ')+N.opt+_(' hata verir.',' faults.'))]},
   {t:_('LRU: geçmişe bakarak tahmin','LRU: guessing from the past'),cam:[20,42],body:[
     _('**LRU** en uzun süredir **kullanılmayan** sayfayı atar. Yerellik sayesinde yakın geçmiş, yakın geleceğin iyi bir tahminidir.','**LRU** evicts the page that has not been **used** for the longest time. Thanks to locality, the recent past predicts the near future well.'),
     _('FIFO giriş zamanına, LRU son kullanım zamanına bakar. Tam LRU her bellek erişiminde kayıt tutmayı gerektirir ve pahalıdır.','FIFO looks at load time, LRU at last use. Exact LRU needs bookkeeping on every memory access, which is expensive.')],
    frames:[F_('lru',4,_('5 yeniden kullanıldı: onun “son t” değeri 4 oldu.','5 was used again, so its “last t” became 4.')),
     F_('lru',5,_('1 gelir: en eski kullanım ','1 arrives: the least recently used is ')+d('lru',5).atilan+'.'),
     F_('lru',8,_('3 gelir: ','3 arrives: ')+d('lru',8).atilan+_(' en uzun süredir beklemiş, o gider.',' has waited longest and goes.')),
     F_('lru',10,_('4 gelir: ','4 arrives: ')+d('lru',10).atilan+_(' atılır.',' is evicted.')),
     F_('lru',12,_('LRU ','LRU: ')+N.lru+_(' hata. Aynı dizide FIFO ',' faults. On the same string FIFO had ')+N.fifo+', OPT '+N.opt+'.')]},
   {t:_('Saat (ikinci şans)','Clock (second chance)'),body:[
     _('LRU’ya ucuz bir yaklaşımdır. Donanım, sayfaya erişildiğinde **başvuru biti** R’yi 1 yapar.','It is a cheap approximation of LRU. The hardware sets a page’s **reference bit** R to 1 whenever it is accessed.'),
     _('İbre yuvaları dolaşır: R = 1 ise sıfırlayıp geçer, R = 0 olanı atar. Yakın zamanda kullanılan sayfa böylece bir tur daha kalır.','A hand sweeps the frames: if R = 1 it clears the bit and moves on, and it evicts the first page with R = 0. A recently used page thus survives one more round.')],
    frames:SAAT.map((s,j)=>F(saatYazi(s,j),saat(j))),key:2},
   {t:_('Belady aykırılığı','Belady’s anomaly'),cam:[14,46],body:[
     _('Daha çok çerçeve her zaman daha az hata demek değildir. FIFO’da çerçeve artırınca hata sayısının **artması** Belady aykırılığıdır.','More frames do not always mean fewer faults. With FIFO the fault count can **rise** when frames are added: this is Belady’s anomaly.'),
     _('LRU ve OPT **yığın algoritmalarıdır**: n çerçevede duran sayfalar n + 1 çerçevede de durur. Bu yüzden onlarda aykırılık görülmez.','LRU and OPT are **stack algorithms**: the pages held with n frames are also held with n + 1. So they never show the anomaly.')],
    frames:[F(_('Aynı dizi, aynı FIFO: üstte 3, altta 4 yuva.','Same string, same FIFO: 3 frames above, 4 below.'),belady(0)),
     F(_('İlk yedi başvurudan sonra: 3 yuvada ','After seven references: ')+say(B3.slice(0,7))+_(', 4 yuvada ',' faults with 3 frames, ')+say(B4.slice(0,7))+_(' hata.',' with 4.'),belady(7)),
     F(_('Sonuç: 3 yuvayla ','Result: ')+say(B3)+_(' hata, 4 yuvayla ',' faults with 3 frames but ')+say(B4)+_('. Fazla bellek zarar verdi.',' with 4. More memory hurt.'),belady(12)),
     F(_('Aynı dizide LRU: 3 yuvayla ','LRU on the same string: ')+say(L3)+_(', 4 yuvayla ',' faults with 3 frames, ')+say(L4)+_(' hata.',' with 4.'),belady(12,'lru'))],key:2}],
  quiz:{q:_('Hangisi Belady aykırılığı gösterebilir?','Which of these can show Belady’s anomaly?'),
   a:['LRU','OPT','FIFO'],ok:2,why:_('LRU ve OPT yığın algoritmasıdır; FIFO değildir.','LRU and OPT are stack algorithms; FIFO is not.')}};
});
