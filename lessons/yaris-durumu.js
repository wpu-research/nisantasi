lesson(()=>{
  const BAS=40,KOD=['R ← count','R ← R + 1','count ← R'];
  /* sıra: 'A'/'B' harfleri; her harf o iş parçacığının sıradaki komutu */
  const yurut=sira=>{const d={count:BAS,A:{pc:0,R:null},B:{pc:0,R:null},son:null},iz=[JSON.parse(JSON.stringify(d))];
    for(const k of sira){const t=d[k];if(t.pc===0)t.R=d.count;else if(t.pc===1)t.R++;else d.count=t.R;d.son=k+t.pc;t.pc++;iz.push(JSON.parse(JSON.stringify(d)))}return iz};
  const hepsi=(a,b,s='')=>!a&&!b?[s]:[...(a?hepsi(a-1,b,s+'A'):[]),...(b?hepsi(a,b-1,s+'B'):[])];
  const TUM=hepsi(3,3).map(s=>({s,v:yurut(s)[6].count}));
  const DOGRU=TUM.filter(t=>t.v===BAS+2).length,KOTU=yurut('AABBAB');

  /* 1-2: iki işlemci, ortada ortak bellek */
  const ikili=(d,tek)=>{
    const yan=(k,x,c)=>{const t=d[k],son=d.son&&d.son[0]===k?+d.son[1]:-1;
      return[P('p'+k,x,-.2,4.2,8.2,_('İş parçacığı ','Thread ')+k),M('cpu','cpu'+k,x-.7,.45,-2.8,{s:.8,label:'CPU',hot:son===1}),
        B('r'+k,x+1.15,.45,-2.8,1.3,.8,1.3,'R = '+(t.R??'?'),{c,mono:1,hot:son>=0,fs:.34,flat:1}),
        KOD.map((s,i)=>B('i'+k+i,x,.45,-.4+i*1.25,3.4,.35,1,s,{c,mono:1,hot:i===son,dim:i<t.pc&&i!==son,fs:.38}))]};
    const son=d.son,poz=!son?null:son[1]==='0'?[son[0]==='A'?-2.6:2.6,-1.4]:son[1]==='2'?[son[0]==='A'?-1:1,-1.4]:null;
    return[yan('A',-5,'p1'),!tek&&yan('B',5,'p2'),
      P('pm',0,-2.8,3,3,_('Ortak bellek','Shared memory')),B('cnt',0,.45,-2.8,2.1,1.5,1.8,String(d.count),{c:'accent',fs:.9,sub:'count',mono:1,hot:son&&son[1]==='2',face:'front'}),
      poz&&K('pk',poz[0],1,poz[1]-1.4,son[1]==='0'?String(d[son[0]].R):String(d.count),{c:son[0]==='A'?'p1':'p2'})]};

  /* 3: 20 serpiştirmenin tamamı */
  const izgara=(n,sec)=>[TUM.map((t,i)=>{const x=(i%5)*2.5-5,z=Math.floor(i/5)*1.9-3,acik=i<n;
      return B('s'+i,x,0,z,2.2,acik?(t.v===BAS+2?1:.45):.2,1.5,acik?t.s+'\n'+t.v:t.s,{c:!acik?'idle':t.v===BAS+2?'ok':'bad',mono:1,fs:.38,hot:acik&&(sec==null||sec===t.v),flat:1})}),
    T('say',7.9,1.4,0,n?_('doğru: ','right: ')+TUM.slice(0,n).filter(t=>t.v===BAS+2).length+_('\nyanlış: ','\nwrong: ')+TUM.slice(0,n).filter(t=>t.v!==BAS+2).length:_('20 sıra','20 orders'),{pill:1,fs:.46})];

  /* 4-5: kritik bölüm odası. yer: 'out' dışarıda, 'gir' kapıda, 'in' içeride, 'cik' çıkmış */
  const oda=(yer,o={})=>{
    const X={out:[-6.2,0],gir:[-3.4,0],in:[0,0],cik:[5.4,0]};
    const say=yer.filter(y=>y==='in').length;
    return[P('oda',0,0,5,5,_('Kritik bölüm','Critical section'),{hot:say>0}),
      B('wa',0,.45,-2.35,5,1.5,.3,'',{c:'hw'}),B('wl',-2.35,.45,-1.55,.3,1.5,1.3,'',{c:'hw'}),B('wr',2.35,.45,-1.55,.3,1.5,1.3,'',{c:'hw'}),
      M('lock','kl',-3.1,.45,2.2,{open:!say,s:1.2}),
      P('giris',-5.2,0,4.2,5.4,_('Giriş bölümü','Entry section')),P('cikis',5.4,0,3.6,5.4,_('Çıkış ve kalan','Exit and remainder')),
      B('ortak',0,.45,-1.6,1.8,.7,1,'count',{c:'accent',mono:1,face:'front',fs:.4}),
      yer.map((y,i)=>{const[x,z]=X[y],dz=y==='in'?(i?1.4:.2):(i-(yer.length-1)/2)*1.7;return B('t'+i,x,.45,z+dz,1.3,1,1,'P'+(i+1),{c:'p'+(i+1),hot:o.hot===i,fs:.5,flat:1})}),
      o.not&&T('not',o.x??0,2.9,o.z??0,o.not,{pill:1,c:o.c||'bad'})]};

  return{id:'yaris-durumu',goal:_('İki iş parçacığı aynı sayacı artırınca sonuç neden eksik çıkabilir?','Why can a shared counter come out short when two threads increment it?'),
  steps:[
   {t:_('count++ tek iş değil','count++ is not one action'),body:[
     _('Kaynak kodda tek satır olan `count++`, makinede üç adımdır: bellekten yazmaca **yükle**, yazmacı **artır**, sonucu belleğe **yaz**.','The single source line `count++` is three machine steps: **load** from memory into a register, **increment** the register, **store** the result back.'),
     _('Zamanlayıcı bu üç komutun arasında her an iş parçacığını değiştirebilir. Her iş parçacığının yazmaç kopyası ayrıdır, `count` ise ortaktır.','The scheduler may switch threads between any two of them. Each thread has its own register copy, while `count` is shared.')],
    frames:yurut('AAA').map((d,i)=>F([_('Sayaç bellekte 40. A iş parçacığı count++ çalıştıracak.','The counter in memory is 40. Thread A is about to run count++.'),_('Yükle: 40 değeri A’nın yazmacına kopyalanır.','Load: the value 40 is copied into A’s register.'),_('Artır: yalnız yazmaç 41 olur. Bellek hâlâ 40.','Increment: only the register becomes 41. Memory still holds 40.'),_('Yaz: 41 belleğe döner. Tek iş parçacığında sorun yok.','Store: 41 goes back to memory. With one thread there is no problem.')][i],ikili(d,1)))},
   {t:_('Kaybolan güncelleme','The lost update'),key:5,body:[
     _('A ve B birer kez `count++` çalıştırıyor. Beklenen sonuç 40 + 2 = 42.','A and B each run `count++` once. The expected result is 40 + 2 = 42.'),
     _('B, A sonucunu yazmadan önce okursa ikisi de 40 üzerinden hesaplar. Sonradan yazan öncekinin üstüne yazar ve bir artış kaybolur.','If B reads before A has stored its result, both compute from 40. The later store overwrites the earlier one and one increment vanishes.')],
    frames:KOTU.slice(1).map((d,i)=>F([_('A yükler: R = 40.','A loads: R = 40.'),_('A artırır: R = 41. Henüz belleğe yazmadı.','A increments: R = 41. It has not stored yet.'),_('Bağlam değişir. B yükler ve eski değeri görür: 40.','Context switch. B loads and sees the old value: 40.'),_('B de kendi yazmacında 41 hesaplar.','B also computes 41 in its own register.'),
       _(`A yazar: count = ${KOTU[5].count}.`,`A stores: count = ${KOTU[5].count}.`),_(`B yazar: count yine ${KOTU[6].count}. Beklenen ${BAS+2}, bir artış kayboldu.`,`B stores: count is still ${KOTU[6].count}. We expected ${BAS+2}; one update is lost.`)][i],ikili(d)))},
   {t:_('Sonuç sıraya bağlı','The result depends on the order'),cam:[20,48],body:[
     _('Sonucun komutların çalışma sırasına bağlı olduğu duruma **yarış durumu** (race condition) denir.','When the outcome depends on the order in which instructions happen to run, we have a **race condition**.'),
     _('Gerçek sistemde bu sıraların olasılığı eşit değildir. Hata seyrek görülebilir, bu yüzden testte çıkmayıp canlı sistemde ortaya çıkar.','On a real system these orders are not equally likely. The bug may show up rarely, so it can pass testing and surface in production.')],
    frames:[F(_('Üçer komutluk iki iş parçacığı 20 farklı sırada birleşebilir.','Two threads of three instructions each can interleave in 20 different orders.'),izgara(0)),
      F(_('İlk sıra AAABBB: B, A bitince başlıyor. Sonuç doğru.','The first order, AAABBB: B starts after A ends. The result is right.'),izgara(1)),
      F(_('İlk on sıra: araya girilen her durumda bir artış kaybolur.','The first ten orders: every overlap loses an increment.'),izgara(10)),
      F(_(`20 sıranın yalnız ${DOGRU} tanesi ${BAS+2} verir, ${20-DOGRU} tanesi ${BAS+1}.`,`Only ${DOGRU} of the 20 orders give ${BAS+2}; the other ${20-DOGRU} give ${BAS+1}.`),izgara(20)),
      F(_('Doğru çıkanlar, iki güncellemenin hiç iç içe girmediği sıralardır.','The correct ones are exactly those where the two updates never overlap.'),izgara(20,BAS+2))]},
   {t:_('Kritik bölüm','The critical section'),body:[
     _('Ortak veriye dokunan kod parçasına **kritik bölüm** denir. Bir süreç oradayken aynı veri için başka hiçbiri içeri girmemelidir.','The code that touches shared data is the **critical section**. While one process is inside it, no other may enter it for the same data.'),
     _('Kod dört parçaya ayrılır: izin istenen giriş bölümü, kritik bölüm, izni bırakan çıkış bölümü ve kalan kod.','The code splits into four parts: an entry section that asks permission, the critical section, an exit section that gives it up, and the remainder.')],
    frames:[F(_('P1 ve P2 aynı sayacı güncellemek istiyor.','P1 and P2 both want to update the same counter.'),oda(['out','out'])),
      F(_('P1 giriş bölümünde izin ister. İçerisi boş.','P1 asks permission in the entry section. The room is empty.'),oda(['gir','out'],{hot:0})),
      F(_('P1 içeride. Kilit kapalı.','P1 is inside. The lock is closed.'),oda(['in','out'],{hot:0})),
      F(_('P2 gelir ve giriş bölümünde bekler.','P2 arrives and waits in the entry section.'),oda(['in','gir'],{hot:1,not:_('bekle','wait'),x:-3.6,z:1})),
      F(_('P1 çıkış bölümünde izni bırakır.','P1 releases permission in the exit section.'),oda(['cik','gir'],{hot:0})),
      F(_('Şimdi P2 girer. İki güncelleme sırayla yapılmış olur.','Now P2 goes in. The two updates happen one after the other.'),oda(['cik','in'],{hot:1}))]},
   {t:_('Çözümden üç koşul','Three requirements'),key:3,body:[
     _('**Karşılıklı dışlama**: kritik bölümde aynı anda en çok bir süreç olur. **İlerleme**: içerisi boşsa ve isteyen varsa, kimin gireceği sonsuza dek ertelenmez.','**Mutual exclusion**: at most one process is in the critical section. **Progress**: if it is free and someone wants in, the choice cannot be postponed forever.'),
     _('**Sınırlı bekleme**: istek yapan süreçten önce başkalarının kaç kez girebileceğinin bir üst sınırı vardır. Sık hata, yalnız karşılıklı dışlamayı sağlayıp çözümü tamam saymaktır.','**Bounded waiting**: there is a limit on how many times others may enter before a waiting process gets its turn. A common mistake is to stop after mutual exclusion alone.')],
    frames:[F(_('İhlal 1: ikisi de içeride. Karşılıklı dışlama bozuldu.','Violation 1: both are inside. Mutual exclusion is broken.'),oda(['in','in'],{not:_('iki süreç içeride','two inside')})),
      F(_('İhlal 2: içerisi boş ama ikisi de kapıda bekliyor. İlerleme yok.','Violation 2: the room is empty, yet both wait at the door. No progress.'),oda(['gir','gir'],{not:_('kimse giremiyor','nobody gets in'),x:-3.6})),
      F(_('İhlal 3: P1 tekrar tekrar giriyor, P2 hiç sıra alamıyor.','Violation 3: P1 gets in again and again while P2 never does.'),oda(['in','gir'],{hot:0,not:_('P2 açlık çekiyor','P2 starves'),x:-3.6,z:1})),
      F(_('Doğru çözüm: tek süreç içeride, bekleyenin sırası garantili.','A correct solution: one process inside, and the waiter is sure to get a turn.'),oda(['cik','in'],{hot:1,not:_('üç koşul sağlandı','all three hold'),c:'ok'}))]}],
  quiz:{q:_('count = 10. İki iş parçacığı kilitsiz olarak birer kez count++ yapıyor. Hangi son değerler mümkündür?','count = 10. Two threads each do count++ once without a lock. Which final values are possible?'),
   a:[_('Yalnız 12','Only 12'),_('11 veya 12','11 or 12'),_('10, 11 veya 12','10, 11 or 12')],ok:1,
   why:_('Her iş parçacığı en az 10 okur ve 1 ekleyip yazar, bu yüzden sonuç 10 kalamaz. Güncellemeler çakışırsa 11, sırayla olursa 12 çıkar.','Each thread reads at least 10 and stores one more, so 10 is impossible. Overlapping updates give 11, serial ones give 12.')}};
});
