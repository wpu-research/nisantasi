lesson(()=>{
  /* boyutlar KB; yerleşim sırası: dolu, delik, dolu, delik ... */
  const DELIK=[150,350,120,460,270],ISTEK=[240,330,110,250],DOLU=100,OLCEK=140;
  const sec={
    ilk:(h,n)=>h.findIndex(v=>v>=n),
    eniyi:(h,n)=>h.reduce((b,v,i)=>v>=n&&(b<0||v<h[b])?i:b,-1),
    enkotu:(h,n)=>h.reduce((b,v,i)=>v>=n&&(b<0||v>h[b])?i:b,-1)};
  /* her istekten sonraki durum: kalan delikler, yerleşenler, seçilen delik */
  const calistir=y=>{
    const s=[{kalan:[...DELIK],yer:[],sec:-1,no:-1,once:0}];
    ISTEK.forEach((n,no)=>{const o=s[s.length-1],kalan=[...o.kalan],i=sec[y](kalan,n),once=i<0?0:kalan[i];
      if(i>=0)kalan[i]-=n;s.push({kalan,yer:i<0?o.yer:[...o.yer,{no,n,i}],sec:i,no,once})});
    return s};
  const R={ilk:calistir('ilk'),eniyi:calistir('eniyi'),enkotu:calistir('enkotu')};
  const top=a=>a.reduce((x,y)=>x+y,0);
  const BOY=(top(DELIK)+5*DOLU)/OLCEK;

  /* bir bellek şeridi: dolu bloklar, yerleşen süreçler, kalan delikler */
  const serit=(k,z,d,o={})=>{
    let x=-BOY/2;const out=[];
    const blok=(id,boy,h,lab,ek)=>{const w=boy/OLCEK;out.push(B(k+id,x+w/2,0,z,Math.max(w-.04,.06),h,2,w>.45?lab:'',{flat:1,fs:.4,r:.06,...ek}));x+=w};
    DELIK.forEach((_b,i)=>{
      blok('u'+i,DOLU,.7,i?'':_('İS','OS'),{c:i?'hw':'kern'});
      d.yer.filter(q=>q.i===i).forEach(q=>blok('q'+q.no,q.n,.7,'P'+(q.no+1)+'\n'+q.n,{c:'p'+(q.no+1),hot:q.no===d.no}));
      out.push(T(k+'t'+i,x+d.kalan[i]/OLCEK/2,.2,z+1.45,String(d.kalan[i]),{fs:.4,mono:1,pill:1,c:'muted'}));
      blok('h'+i,d.kalan[i],.25,'',{ghost:1});
    });
    if(o.ad)out.push(T(k+'ad',-BOY/2-1.5,.7,z,o.ad,{fs:.44}));
    return out};
  const istek=(no,d,z,x=0)=>no>=0&&[B('rq',x,2.2,z,Math.max(2.2,ISTEK[no]/OLCEK),.6,1.2,'P'+(no+1)+': '+ISTEK[no]+' KB',{c:d.sec<0?'bad':'p'+(no+1),hot:1,flat:1,fs:.42,face:'front',in:1})];

  /* 1: süreçler gelir ve gider */
  const AD=['A','B','C','D','E'];
  const omur=(cik)=>{
    let x=-BOY/2;const out=[];
    const blok=(id,boy,h,lab,ek)=>{const w=boy/OLCEK;out.push(B(id,x+w/2,0,0,w-.04,h,2,lab,{flat:1,fs:.42,r:.06,...ek}));x+=w};
    DELIK.forEach((n,i)=>{blok('u'+i,DOLU,.7,i?'':_('İS','OS'),{c:i?'hw':'kern'});
      const gitti=cik.includes(i);blok('s'+i,n,gitti?.25:.7,gitti?'':AD[i]+'\n'+n,{c:'p'+(i+1),ghost:gitti});
      if(gitti)out.push(T('n'+i,-BOY/2+(x+BOY/2)-n/OLCEK/2,.2,1.45,String(n),{fs:.4,mono:1,pill:1,c:'muted'}),B('g'+i,-BOY/2+(x+BOY/2)-n/OLCEK/2,2.1,-2.8,n/OLCEK-.1,.6,1.2,AD[i]+_(' çıktı',' left'),{c:'p'+(i+1),face:'front',flat:1,fs:.34}));
    });
    return out};

  /* 4: sıkıştırma */
  const son=R.enkotu[R.enkotu.length-1];
  const sikis=(a)=>{
    const par=[];DELIK.forEach((_b,i)=>{par.push({id:'u'+i,boy:DOLU,lab:i?'':_('İS','OS'),c:i?'hw':'kern'});
      son.yer.filter(q=>q.i===i).forEach(q=>par.push({id:'q'+q.no,boy:q.n,lab:'P'+(q.no+1)+'\n'+q.n,c:'p'+(q.no+1)}));
      par.push({id:'h'+i,boy:son.kalan[i],delik:1})});
    let x=-BOY/2;const out=[],yaz=p=>{const w=p.boy/OLCEK;if(p.delik)out.push(T('kt'+p.id,x+w/2,.2,1.45,String(p.boy),{fs:.4,mono:1,pill:1,c:'muted'}));out.push(B('k'+p.id,x+w/2,0,0,Math.max(w-.04,.06),p.delik?.25:.7,2,w>.45&&!p.delik?p.lab:'',{c:p.c||'idle',ghost:p.delik,flat:1,fs:.4,r:.06}));x+=w};
    if(a<2){par.forEach(yaz);}else{
      par.filter(p=>!p.delik).forEach(yaz);
      const bos=top(son.kalan),n=ISTEK[3];
      if(a===3)yaz({id:'q3',boy:n,lab:'P4\n'+n,c:'p4'});
      const kalan=a===3?bos-n:bos,w=kalan/OLCEK;
      out.push(B('khx',x+w/2,0,0,w-.04,.25,2,String(kalan),{ghost:1,flat:1,fs:.6,r:.06}));
    }
    if(a<3)out.push(B('rq',0,2.2,0,ISTEK[3]/OLCEK,.6,1.2,'P4: '+ISTEK[3]+' KB',{c:a===2?'ok':'bad',hot:1,flat:1,fs:.42,face:'front'}));
    if(a===1)out.push(T('top',0,4,0,_('toplam boş ','total free ')+top(son.kalan)+' KB, '+_('en büyük delik ','largest hole ')+Math.max(...son.kalan)+' KB',{pill:1,c:'bad',fs:.42}));
    return out};

  /* 5: iç parçalanma, 4 KB'lik birimler */
  const BIRIM=4,TALEP=13,ADET=Math.ceil(TALEP/BIRIM),ISRAF=ADET*BIRIM-TALEP;
  const ic=(n)=>{
    const out=[T('it',0,3.4,0,_('istek: ','request: ')+TALEP+' KB',{pill:1,c:'accent',fs:.46})];
    for(let i=0;i<6;i++){const x=-6.25+i*2.5,al=i<n,dolu=Math.min(BIRIM,Math.max(0,TALEP-i*BIRIM));
      out.push(P('b'+i,x,0,2.3,2.4,BIRIM+' KB',{hot:al&&i===n-1}));
      if(al){out.push(B('f'+i,x,.45,0,1.8,dolu*.45,1.8,dolu+' KB',{c:'p1',face:'front',flat:1,fs:.46}));
        if(dolu<BIRIM)out.push(B('w'+i,x,.45+dolu*.45,0,1.8,(BIRIM-dolu)*.45,1.8,(BIRIM-dolu)+_(' KB boş',' KB idle'),{c:'bad',hot:1,face:'front',flat:1,fs:.4}))}}
    return out};

  const bas=y=>R[y].map(d=>d);
  const ilkCap=bas('ilk').map((d,k)=>k===0?_('Beş delik var: ','There are five holes: ')+DELIK.join(', ')+' KB.':
    'P'+k+' ('+ISTEK[k-1]+' KB): '+_('baştan sığan ilk delik ','the first hole that fits is ')+d.once+_(', geriye ',', leaving ')+d.kalan[d.sec]+' KB.');
  const iki=k=>[serit('a',-2,R.eniyi[k],{ad:_('en iyi','best')}),serit('b',2,R.enkotu[k],{ad:_('en kötü','worst')})];
  const anlat=(y,k)=>{const d=R[y][k];return d.sec<0?_('sığmaz','does not fit'):d.once+' → '+d.kalan[d.sec]};

  return{id:'bitisik-yerlestirme',goal:_('Bellekte boşluklar varken gelen süreç hangisine konmalı ve neden toplam boş yer yetmeyebilir?','With holes scattered in memory, where should a new process go, and why can total free space be not enough?'),
  steps:[
   {cam:[14,42],t:_('Delikler nasıl oluşur?','How holes appear'),body:[
     _('**Bitişik yerleştirme**de her süreç bellekte tek parça halinde durur. Süreçler farklı boyda gelir ve farklı zamanda çıkar.','In **contiguous allocation** each process sits in memory as one piece. Processes have different sizes and leave at different times.'),
     _('Geride kalan kullanılmayan aralıklara **delik** denir. İşletim sistemi delikleri bir listede tutar ve komşu boşalan delikleri birleştirir.','The unused gaps left behind are called **holes**. The operating system keeps a list of them and merges holes that become adjacent.')],
    frames:[F(_('Bellek dolu: A–E süreçleri ve gri dolu bölgeler. Boylar KB.','Memory is full: processes A–E and grey used areas. Sizes are in KB.'),omur([])),
     F(_('B ve D biter. Yerleri delik olur.','B and D finish. Their space becomes holes.'),omur([1,3])),
     F(_('A da çıkar; delik sayısı artar.','A leaves too, and there are more holes.'),omur([0,1,3])),
     F(_('Sonunda beş ayrı delik kaldı. Aralarında dolu bölgeler var.','In the end five separate holes remain, with used areas between them.'),omur([0,1,2,3,4]))]},
   {cam:[14,42],t:_('İlk uyan','First fit'),body:[
     _('**İlk uyan** (first fit), listeyi baştan tarar ve isteğin sığdığı ilk deliği alır. Aramayı erken bitirdiği için hızlıdır.','**First fit** scans the list from the start and takes the first hole large enough. It is fast because it stops searching early.'),
     _('Deliğin kullanılmayan kısmı daha küçük bir delik olarak kalır.','The unused part of the hole stays behind as a smaller hole.')],
    frames:R.ilk.map((d,k)=>F(ilkCap[k],serit('a',0,d),istek(k-1,d,-2.8)))},
   {cam:[14,42],t:_('En iyi ve en kötü uyan','Best fit and worst fit'),body:[
     _('**En iyi uyan** (best fit) sığan deliklerin en küçüğünü, **en kötü uyan** (worst fit) en büyüğünü seçer. Liste boya göre sıralı değilse ikisi de tüm listeyi tarar.','**Best fit** picks the smallest hole that is large enough, **worst fit** picks the largest. Unless the list is sorted by size, both must scan all of it.'),
     _('En iyi uyan çok küçük artıklar bırakır. En kötü uyan büyük delikleri hızla tüketir ve burada son isteği karşılayamaz.','Best fit leaves tiny leftovers. Worst fit uses up the large holes quickly, and here it cannot serve the last request.')],
    frames:[F(_('Aynı delikler, aynı istekler: arkada en iyi, önde en kötü uyan.','Same holes, same requests: best fit at the back, worst fit in front.'),iki(0)),
     ...[1,2,3,4].map(k=>F('P'+k+' ('+ISTEK[k-1]+'): '+_('en iyi ','best ')+anlat('eniyi',k)+', '+_('en kötü ','worst ')+anlat('enkotu',k)+'.',iki(k)))]},
   {cam:[14,42],t:_('Dış parçalanma ve sıkıştırma','External fragmentation and compaction'),body:[
     _('Toplam boş yer yettiği halde bitişik bir parça bulunamıyorsa bu **dış parçalanma**dır. En kötü uyanda P4 tam olarak bu yüzden bekler.','When there is enough free memory in total but no contiguous piece of it, that is **external fragmentation**. It is exactly why P4 waits under worst fit.'),
     _('**Sıkıştırma** süreçleri bir uca kaydırıp boşlukları birleştirir. Yalnız çalışma zamanında adres bağlama varsa yapılabilir ve kopyalama pahalıdır.','**Compaction** slides processes to one end and merges the gaps. It needs execution-time binding, and all that copying is expensive.')],
    frames:[F(_('En kötü uyandan sonra P4 için yer aranıyor: ','After worst fit, we look for room for P4: ')+ISTEK[3]+' KB.',sikis(0)),
     F(_('Boşların toplamı yetiyor ama hiçbiri tek başına yetmiyor.','The holes add up to enough, yet none is big enough on its own.'),sikis(1)),
     F(_('Sıkıştırma: süreçler kaydırılır, tek büyük delik oluşur.','Compaction: processes are moved and one large hole forms.'),sikis(2)),
     F(_('Şimdi P4 sığar, geriye ','Now P4 fits, leaving ')+(top(son.kalan)-ISTEK[3])+' KB.',sikis(3))]},
   {t:_('İç parçalanma','Internal fragmentation'),body:[
     _('Bellek sabit boylu birimlerle verilirse istek yukarı yuvarlanır. Ayrılan alanın içinde kullanılmayan kısım **iç parçalanma**dır.','If memory is handed out in fixed-size units, a request is rounded up. The unused space inside an allocation is **internal fragmentation**.'),
     _('Sık karıştırılır: dış parçalanmada boş yer ayrılan alanların **dışında** dağınıktır, iç parçalanmada bir sürece verilmiş alanın **içinde** boş durur.','They are often confused: with external fragmentation the free space lies scattered **outside** allocations, with internal fragmentation it sits idle **inside** one.')],
    frames:[F(_('Bellek 4 KB’lik birimlerle veriliyor. Süreç 13 KB istiyor.','Memory is given out in 4 KB units. A process asks for 13 KB.'),ic(0)),
     F(_('İlk iki birim tamamen dolar.','The first two units fill completely.'),ic(2)),
     F(_('Üçüncü birim de dolar; 1 KB hâlâ açıkta.','The third fills too, and 1 KB is still left over.'),ic(3)),
     F(ADET+_(' birim = ',' units = ')+ADET*BIRIM+_(' KB ayrılır, ',' KB allocated, so ')+ISRAF+_(' KB içeride boş kalır.',' KB sits idle inside.'),ic(ADET))]}],
  quiz:{q:_('Delikler sırayla 200, 500, 250 KB. 230 KB’lik istek en iyi uyan ile hangisine konur?','Holes are 200, 500 and 250 KB in order. Where does best fit put a 230 KB request?'),
   a:['500 KB','250 KB','200 KB'],ok:1,why:_('200 yetmez; sığanlar 500 ve 250. En küçüğü 250’dir, 20 KB artar.','200 is too small; 500 and 250 fit. The smaller is 250, leaving 20 KB.')}};
});
