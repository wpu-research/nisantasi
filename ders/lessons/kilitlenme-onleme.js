lesson(()=>{
  const TOPLAM=[10,5,6];
  const MAX=[[6,4,3],[3,2,2],[7,3,5],[3,3,2]],ALLOC=[[2,1,1],[2,1,0],[3,0,2],[1,2,1]];
  const topla=(a,b)=>a.map((v,i)=>v+b[i]),cikar=(a,b)=>a.map((v,i)=>v-b[i]),kucuk=(a,b)=>a.every((v,i)=>v<=b[i]),yaz=a=>'('+a.join(',')+')';
  const NEED=MAX.map((m,i)=>cikar(m,ALLOC[i]));
  const AVAIL=cikar(TOPLAM,ALLOC.reduce(topla,[0,0,0]));
  /* güvenlik algoritması: süreçleri sırayla dolaşır, Need <= Work olanı bitirir */
  const guvenlik=(alloc,need,avail)=>{let work=avail.slice();const bitti=[],iz=[];
    for(let ilerledi=true;ilerledi&&bitti.length<alloc.length;){ilerledi=false;
      alloc.forEach((a,i)=>{if(bitti.includes(i))return;const ok=kucuk(need[i],work),once=work;
        if(ok){work=topla(work,a);bitti.push(i);ilerledi=true}iz.push({i,ok,once,work,bitti:bitti.slice()})})}
    return{guvenli:bitti.length===alloc.length,sira:bitti,iz,work}};
  const istek=(p,r)=>{if(!kucuk(r,NEED[p])||!kucuk(r,AVAIL))return null;
    const alloc=ALLOC.map((a,i)=>i===p?topla(a,r):a),need=NEED.map((a,i)=>i===p?cikar(a,r):a),avail=cikar(AVAIL,r);
    return{p,r,alloc,need,avail,...guvenlik(alloc,need,avail)}};
  const G=guvenlik(ALLOC,NEED,AVAIL),ad=a=>a.map(i=>'P'+(i+1)).join(', ');
  const OLUR=istek(3,[1,0,1]),OLMAZ=istek(0,[2,1,0]);

  /* 1: dört sütun üstündeki kilitlenme */
  const KOS=[_('Karşılıklı\ndışlama','Mutual\nexclusion'),_('Tut ve\nbekle','Hold and\nwait'),_('Geri\nalınamaz','No\npreemption'),_('Döngüsel\nbekleme','Circular\nwait')];
  const COZ=[_('Paylaşılabilir kaynak\n(salt okunur dosya)','Sharable resource\n(read-only file)'),_('Hepsini birden iste\nya da eldekini bırak','Ask for all at once,\nor release what you hold'),_('Kaynağı geri al\n(durumu saklanabiliyorsa)','Take it back\n(if its state can be saved)'),_('Kaynakları numarala,\nartan sırada iste','Number the resources,\nrequest in increasing order')];
  const sutun=k=>[P('zm',0,0,11,4),
    KOS.map((s,i)=>{const x=-3.9+i*2.6,yok=i===k;return[B('s'+i,x,.45,0,2.1,yok?.35:2.6,1.6,yok?'':String(i+1),{c:yok?'ok':'p'+(i+1),face:'front',hot:yok,flat:1,fs:.8}),
      T('a'+i,x,.2,2.9,s,{fs:.36,c:yok?'ok':'ink'})]}),
    B('cati',0,k<0?3.05:0,k<0?-.1:4.8,10.4,.5,1.8,k<0?_('KİLİTLENME','DEADLOCK'):_('kilitlenme kurulamaz','deadlock cannot form'),{c:k<0?'bad':'idle',face:'front',hot:k<0,flat:1,fs:.4,in:1}),
    k>=0&&T('cz',0,4.1,0,COZ[k],{pill:1,c:'ok',fs:.42})];

  /* 2: kaynak sıralama */
  const KON={P1:[-4,-2.2],P2:[4,-2.2],P3:[0,3.6],R1:[-2.8,1.4],R2:[0,-2.2],R3:[2.8,1.4]};
  const graf=(oklar,o={})=>{const uc=(a,b)=>{const[x1,z1]=KON[a],[x2,z2]=KON[b],k=1.05/Math.hypot(x2-x1,z2-z1);return[[x1+(x2-x1)*k,.55,z1+(z2-z1)*k],[x2-(x2-x1)*k,.55,z2-(z2-z1)*k]]};
    return[Object.entries(KON).map(([id,[x,z]])=>id[0]==='P'?B(id,x,0,z,1.5,.9,1.5,id,{c:'p'+id[1],r:9,flat:1,fs:.6,hot:o.sicak===id}):B(id,x,0,z,1.6,.45,1.3,id,{c:'hw',mono:1,fs:.55})),
      oklar.map(([a,b])=>L(a+b,uc(a,b),{c:o.bad===a+b?'bad':a[0]==='P'?'accent':'ok',flow:a[0]==='P',th:o.bad===a+b?.13:.08})),
      T('sr',0,2.6,-3.4,'R1 < R2 < R3',{mono:1,pill:1,fs:.5}),o.not&&T('no',0,1.2,.6,o.not,{pill:1,c:o.c||'bad',fs:.44})]};
  const temel=[['R1','P1'],['P1','R2'],['R2','P2'],['P2','R3']];

  /* 3-5: banker tablosu */
  const kule=(v,ad2,hot)=>['A','B','C'].map((h,i)=>[B('w'+i,5.2+i*1.35,0,.2,1.05,.25+v[i]*.34,1.05,String(v[i]),{c:['p1','p5','p4'][i],hot,flat:1,fs:.6,mono:1}),T('wh'+i,5.2+i*1.35,.2,1.5,h,{mono:1,fs:.46})]).concat([T('wad',6.55,4.6,.2,ad2,{pill:1,fs:.46,mono:1})]);
  const tablo=(o={})=>{
    const alloc=o.alloc||ALLOC,need=o.need||NEED,X=[-2.9,-.5,1.9],goster=o.sutun??3;
    return[['Allocation','Max','Need'].map((s,j)=>j<goster&&T('h'+j,X[j],.9,-4,s,{mono:1,fs:.44})),
      alloc.map((a,i)=>{const z=-2.6+i*1.55,bit=(o.bitti||[]).includes(i),bak=o.bak===i;
        return[B('p'+i,-5.3,0,z,1.4,.8,1.15,'P'+(i+1),{c:bit?'ok':'p'+(i+1),hot:bak||bit,flat:1,fs:.56}),
          [a,MAX[i],need[i]].map((v,j)=>j<goster&&B('c'+i+j,X[j],0,z,2.15,bak&&j===2?.7:.35,1.2,v.join('  '),{c:bak&&j===2?(o.ok?'ok':'bad'):j===2&&!bit?'accent':'idle',mono:1,hot:bak&&j===2,flat:1,fs:.5}))]}),
      kule(o.work||AVAIL,o.wad||'Available',o.arti),
      o.not&&T('no',-.5,.6,3.9,o.not,{pill:1,c:o.c||'bad',fs:.46})]};

  /* güvenlik iz karesi */
  const iz=(s,o={})=>tablo({bak:s.i,ok:s.ok,bitti:s.bitti,work:s.work,wad:'Work',arti:s.ok,...o});
  const basarisiz=G.iz[0],biten=G.iz.filter(s=>s.ok);

  /* güvenli, güvensiz, kilitli bölgeleri */
  const bolge=(x,z,yazi,c)=>[P('sf',-3.4,0,6,5.6,_('Güvenli','Safe'),{fs:.7}),P('us',3.4,0,6.4,5.6,_('Güvensiz','Unsafe'),{fs:.7}),
    B('dl',4.6,.45,-1,3,.25,2.6,_('Kilitli','Deadlocked'),{c:'bad',in:1,fs:.44}),K('dr',x,.75,z,'',{c,rad:.45}),T('yz',0,1.4,-3.8,yazi,{pill:1,c,fs:.46})];

  return{id:'kilitlenme-onleme',goal:_('Kilitlenme hiç oluşmasın diye sistem neyden vazgeçer?','What does a system give up so that deadlock never happens?'),
  steps:[
   {t:_('Koşullardan birini kır','Break one condition'),key:4,cam:[0,24],body:[
     _('**Önleme** (prevention), dört koşuldan en az birinin hiçbir zaman sağlanamayacağı kurallar koyar. Her yolun bir bedeli vardır.','**Prevention** imposes rules so that at least one of the four conditions can never hold. Each route has a price.'),
     _('Mutex gibi kaynaklar paylaşılamaz, o yüzden ilk koşulu kırmak çoğu zaman olanaksızdır. Hepsini baştan istemek kaynakları boş bekletir ve açlığa yol açabilir.','Resources such as a mutex cannot be shared, so the first condition usually cannot be broken. Requesting everything up front wastes resources and can cause starvation.')],
    frames:[-1,0,1,2,3].map(k=>F(k<0?_('Kilitlenmeyi dört sütun birlikte ayakta tutar.','Four pillars together hold deadlock up.'):[_('Kaynak paylaşılabiliyorsa bekleyen olmaz.','If a resource can be shared, nobody waits for it.'),_('Bir şey tutarken yeni istekte bulunmak yasaklanır.','Holding one thing while asking for another is forbidden.'),_('Bekleyenin elindeki kaynak geri alınabilir.','Resources may be taken away from a waiting process.'),_('En pratik yol: herkes aynı sırada ister.','The most practical route: everyone asks in the same order.')][k],sutun(k)))},
   {t:_('Kaynak sıralama','Resource ordering'),key:3,cam:[0,60],body:[
     _('Her kaynak türüne bir sıra numarası verilir ve süreç yalnız elindekilerden **büyük** numaralıyı isteyebilir.','Each resource type gets a number, and a process may only request one **higher** than any it already holds.'),
     _('Döngü için birinin büyükten küçüğe dönmesi gerekir, kural bunu engeller. Kuralı koda uymak zorunda olan programcı uygular.','A cycle would need someone to go from a higher number back to a lower one, which the rule forbids. It only works if programmers follow it.')],
    frames:[F(_('P1: R1 elinde, R2 istiyor. P2: R2 elinde, R3 istiyor.','P1 holds R1 and wants R2. P2 holds R2 and wants R3.'),graf(temel)),
      F(_('P3, R3’ü tutarken R1 isterse döngü kapanır.','If P3 holds R3 and asks for R1, the cycle closes.'),graf([...temel,['R3','P3'],['P3','R1']],{bad:'P3R1',not:_('R3 → R1: sıra ihlali','R3 → R1: order violated')})),
      F(_('Kural gereği P3 önce R1’i istemek zorunda. R1 dolu, eli boş bekler.','The rule makes P3 ask for R1 first. It is taken, so P3 waits empty-handed.'),graf([...temel,['P3','R1']],{sicak:'P3'})),
      F(_('R3 boş kaldığı için P2 alır ve bitirir. Döngü yok.','R3 stays free, so P2 gets it and finishes. No cycle.'),graf([['R1','P1'],['P1','R2'],['R2','P2'],['R3','P2'],['P3','R1']],{sicak:'P2',not:_('P2 ilerliyor','P2 proceeds'),c:'ok'}))]},
   {t:_('Güvenli durum','Safe state'),key:5,cam:[0,48],body:[
     _('**Kaçınma** (avoidance) her süreçten en çok ne isteyeceğini (`Max`) baştan bilmek ister. `Need = Max − Allocation` kalan olası istektir.','**Avoidance** needs each process to declare up front the most it will ask for (`Max`). `Need = Max − Allocation` is what it may still request.'),
     _('Herkesin bitebileceği bir sıra varsa durum **güvenlidir**. Güvensiz durum mutlaka kilitlenmiş değildir (olabilir de); güvenli tamamlanma sırası garanti edilemez.','A state is **safe** if there is some order in which everyone can finish. Unsafe does not necessarily mean deadlocked (it may be); no safe completion order is guaranteed.')],
    frames:[F(_('Güvenli bölgede sistem her zaman bir çıkış sırası bulur.','In the safe region the system can always find a way to finish.'),bolge(-3.4,0,_('güvenli sıra var','a safe order exists'),'ok')),
      F(_('Güvensiz bölgede güvence yok: sistem kilitlenmiş olabilir de olmayabilir de.','In the unsafe region there is no guarantee: the system may or may not be deadlocked.'),bolge(1.8,1,_('güvence yok','no guarantee'),'accent')),
      F(_('Kilitli durumlar güvensiz bölgenin bir parçasıdır.','Deadlocked states are a subset of the unsafe ones.'),bolge(4.6,-1,_('kilitlenme','deadlock'),'bad')),
      F(_(`Örnek: A, B, C türlerinden toplam ${yaz(TOPLAM)} örnek, 4 süreç.`,`Example: ${yaz(TOPLAM)} instances of types A, B, C and 4 processes.`),tablo({sutun:1,work:TOPLAM,wad:'Total'})),
      F(_(`Dağıtılanları düş: Available = ${yaz(AVAIL)}.`,`Subtract what is allocated: Available = ${yaz(AVAIL)}.`),tablo({sutun:2,arti:1})),
      F(_('Her satırda Need = Max − Allocation hesaplanır.','Each row gets Need = Max − Allocation.'),tablo())]},
   {t:_('Banker: güvenlik algoritması','Banker: the safety algorithm'),cam:[0,48],body:[
     _('`Work = Available` ile başla. `Need ≤ Work` olan bitmemiş bir süreç bul; bitebilir, o hâlde `Work += Allocation` yap ve tekrarla.','Start with `Work = Available`. Find an unfinished process with `Need ≤ Work`; it can finish, so set `Work += Allocation` and repeat.'),
     _('`≤` her kaynak türü için ayrı ayrı sağlanmalıdır. Herkes bitiyorsa bulunan sıra güvenli sıradır; birden çok güvenli sıra olabilir.','The `≤` must hold for every resource type separately. If all finish, the order found is a safe sequence; there may be several.')],
    frames:[F(_(`P1: Need ${yaz(NEED[0])} ≤ Work ${yaz(basarisiz.once)} değil. Atla.`,`P1: Need ${yaz(NEED[0])} is not ≤ Work ${yaz(basarisiz.once)}. Skip it.`),iz(basarisiz)),
      ...biten.map((s,k)=>F(_(`P${s.i+1}: ${yaz(NEED[s.i])} ≤ ${yaz(s.once)}. Biter, Work = ${yaz(s.work)}.`,`P${s.i+1}: ${yaz(NEED[s.i])} ≤ ${yaz(s.once)}. It finishes, Work = ${yaz(s.work)}.`),iz(s,k===biten.length-1?{not:_('güvenli: ','safe: ')+ad(G.sira),c:'ok'}:{})))]},
   {t:_('İsteği vermek ya da bekletmek','Grant or delay a request'),key:4,cam:[0,48],body:[
     _('İstek gelince önce `Request ≤ Need` ve `Request ≤ Available` denetlenir. Sonra verilmiş gibi yapılıp güvenlik algoritması çalıştırılır.','On a request, first check `Request ≤ Need` and `Request ≤ Available`. Then pretend to grant it and run the safety algorithm.'),
     _('Sonuç güvenli değilse kaynak boşta olsa bile süreç bekletilir. Bedeli: `Max` bilgisi gerekir ve her istekte hesap yapılır.','If the result is unsafe the process waits, even though the resources are free. The price: `Max` must be known and every request costs a check.')],
    frames:[F(_(`P4 ${yaz(OLUR.r)} istiyor. Need ve Available sınırları içinde.`,`P4 asks for ${yaz(OLUR.r)}. It is within both Need and Available.`),tablo({bak:3,ok:true,not:'Request (P4) = '+yaz(OLUR.r),c:'accent'})),
      F(_(`Deneme: Available = ${yaz(OLUR.avail)}. Sıra ${ad(OLUR.sira)} bulunur.`,`Trial: Available = ${yaz(OLUR.avail)}. The order ${ad(OLUR.sira)} works.`),tablo({alloc:OLUR.alloc,need:OLUR.need,work:OLUR.avail,arti:1,not:_('güvenli: verilir','safe: grant'),c:'ok'})),
      F(_(`Baştaki durumdan: P1 ${yaz(OLMAZ.r)} istiyor. Kaynak boşta var.`,`From the original state: P1 asks for ${yaz(OLMAZ.r)}. The units are free.`),tablo({bak:0,ok:true,not:'Request (P1) = '+yaz(OLMAZ.r),c:'accent'})),
      F(_(`Deneme: Available = ${yaz(OLMAZ.avail)}. Hiçbir Need buna sığmıyor.`,`Trial: Available = ${yaz(OLMAZ.avail)}. No Need fits inside it.`),tablo({alloc:OLMAZ.alloc,need:OLMAZ.need,work:OLMAZ.avail,arti:1,not:_('güvensiz','unsafe')})),
      F(_('P1 bekletilir, durum geri alınır. Kilitlenme olmamıştı, riski önlendi.','P1 waits and the state is rolled back. No deadlock occurred; the risk was avoided.'),tablo({not:_('P1 bekliyor','P1 waits'),c:'accent'}))]}],
  quiz:{q:_('Sistem güvensiz durumdaysa ne söylenebilir?','The system is in an unsafe state. What follows?'),
   a:[_('Kilitlenme oluşmuştur','A deadlock has occurred'),_('Kilitlenme kesinlikle oluşacaktır','A deadlock is certain to occur'),_('Süreçlerin isteklerine bağlı olarak kilitlenme oluşabilir','Deadlock may occur, depending on what processes request')],ok:2,
   why:_('Güvensizlik, herkes Max kadar isterse kurtaracak sıra olmadığı anlamına gelir. Süreçler daha azla yetinip bırakabilir.','Unsafe means no order is guaranteed if everyone asks for their Max. Processes may need less and release early.')}};
});
