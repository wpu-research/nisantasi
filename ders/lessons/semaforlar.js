lesson(()=>{
  const kop=o=>JSON.parse(JSON.stringify(o));
  /* Bekleme kuyruklu semafor: değer eksiye düşerse büyüklüğü bekleyen sayısıdır */
  const makine=(deger,prog)=>{
    const d={s:{...deger},q:{},t:{},n:0};Object.keys(deger).forEach(k=>d.q[k]=[]);Object.keys(prog).forEach(k=>d.t[k]={pc:0,uyur:null,son:''});
    const iz=[kop(d)];
    const adim=(...adlar)=>{for(const ad of adlar){const t=d.t[ad];if(t.uyur)throw Error(ad+' uyuyor');const[is,s]=prog[ad][t.pc++];t.son=s?is+'('+s+')':is;
      if(is==='wait'){if(--d.s[s]<0){t.uyur=s;d.q[s].push(ad)}}else if(is==='signal'){if(++d.s[s]<=0){const u=d.q[s].shift();d.t[u].uyur=null}}else if(is==='koy')d.n++;else if(is==='al')d.n--}iz.push(kop(d))};
    return{adim,iz,d}};

  /* 1: iki yazıcı, dört süreç */
  const yaz=(()=>{const w=[['wait','S'],['signal','S']],m=makine({S:2},{P1:w,P2:w,P3:w,P4:w});['P1','P2','P3','P4','P1'].forEach(a=>m.adim(a));return m.iz})();
  const yazS=d=>{const kul=['P1','P2','P3','P4'].filter(a=>d.t[a].pc===1&&!d.t[a].uyur);
    return[P('yz',0,-4.2,7.4,2.8,_('İki yazıcı','Two printers')),
      [0,1].map(i=>B('pr'+i,i?1.8:-1.8,.45,-4.4,2.4,.9,1.6,_('Yazıcı ','Printer ')+(i+1),{c:'hw',face:'front',hot:kul.length>i,fs:.36,flat:1})),
      B('S',0,0,-.8,2.4,1.1,1.4,'S = '+d.s.S,{c:d.s.S>0?'ok':d.s.S===0?'gold':'bad',face:'front',mono:1,hot:1,flat:1,fs:.55}),
      P('kq',0,3.4,9,2.4,_('S bekleme kuyruğu','Wait queue of S')),
      ['P1','P2','P3','P4'].map((a,i)=>{const t=d.t[a],u=kul.indexOf(a),q=d.q.S.indexOf(a),bitti=t.pc===2;
        const p=u>=0?[u?1.8:-1.8,1.35,-4.4]:q>=0?[-2.8+q*2,.45,3.4]:bitti?[6,0,-1]:[-6,0,-2.4+i*1.6];
        return B(a,p[0],p[1],p[2],1.2,.8,1.1,a,{c:'p'+(i+1),hot:u>=0,flat:1,fs:.46})}),
      T('l0',-6,1.8,-2.4,_('henüz istemedi','not asked yet'),{fs:.36}),T('l1',6,1.8,-1,_('işi bitti','finished'),{fs:.36})]};

  /* 2: sıralama, S = 0 */
  const sira=(()=>{const m=makine({s:0},{P1:[['S1'],['signal','s']],P2:[['wait','s'],['S2']]});['P2','P1','P1','P2'].forEach(a=>m.adim(a));return m.iz})();
  const siraS=d=>{const t1=d.t.P1,t2=d.t.P2,biten=[t1.pc>0,t2.pc>1];
    return[[0,1].map(i=>{const x=i?4.2:-4.2,t=i?t2:t1,ad='P'+(i+1),kom=i?['wait(s)','S2']:['S1','signal(s)'];
        return[P('pl'+i,x,0,4,6,_('Süreç ','Process ')+ad),B(ad,x,.45,-2,1.6,.9,1.3,ad,{c:'p'+(i+1),hot:!t.uyur&&t.pc>0,dim:!!t.uyur,flat:1,fs:.5}),
          kom.map((k,j)=>B('k'+i+j,x,.45,.3+j*1.5,3.2,.4,1.1,k,{c:'p'+(i+1),mono:1,hot:t.pc===j+1,dim:t.pc>j+1,fs:.4}))]}),
      B('s',0,0,-.6,1.8,1.3,1.6,'s = '+d.s.s,{c:d.s.s<0?'bad':'gold',face:'front',mono:1,hot:1,flat:1,fs:.5}),
      t2.uyur&&T('uy',4.2,2.5,-2,_('uyuyor','asleep'),{pill:1,c:'bad'}),
      T('cik',0,.5,3.4,_('yapılan: ','done: ')+(biten[0]?'S1':'')+(biten[1]?', S2':biten[0]?'':'-'),{pill:1,mono:1})]};

  /* 3-4: sınırlı tampon */
  const N=3;
  const uretici=[['wait','empty'],['wait','mutex'],['koy'],['signal','mutex'],['signal','full']];
  const tuketici=[['wait','full'],['wait','mutex'],['al'],['signal','mutex'],['signal','empty']];
  const dogru=(()=>{const m=makine({mutex:1,empty:N,full:0},{P:[...uretici,...uretici,...uretici,...uretici],C:tuketici});
    m.adim(...Array(5).fill('P'));m.adim(...Array(10).fill('P'));m.adim('P');m.adim('C','C','C','C','C');m.adim('P','P','P','P');return m.iz})();
  /* yanlış sıra: üretici önce mutex alır. tampon dolu başlar */
  const yanlis=(()=>{const m=makine({mutex:1,empty:0,full:N},{P:[['wait','mutex'],['wait','empty']],C:[['wait','full'],['wait','mutex']]});m.d.n=N;m.iz[0].n=N;
    ['P','P','C','C'].forEach(a=>m.adim(a));return m.iz})();
  const tampon=(d,o={})=>{
    const X={mutex:-3.4,empty:0,full:3.4};
    const akt=(a,x,ad)=>{const t=d.t[a],q=t.uyur;const p=q?[X[q],.45,3.6]:[x,.45,-2.2];
      return[B(a,...p,1.3,.9,1.2,a,{c:a==='P'?'p1':'p2',hot:!q&&o.akt===a,flat:1,fs:.55}),t.son&&T('a'+a,p[0],q?.5:2.9,q?5.3:p[2],ad+': '+t.son,{pill:1,c:q?'bad':'muted',fs:.38,mono:1})]};
    return[P('bf',0,-2.2,7,2.6,_('Tampon (3 yer)','Buffer (3 slots)')),
      Array.from({length:N},(_x,i)=>B('y'+i,(i-1)*2.1,.45,-2.2,1.6,.8,1.5,i<d.n?_('veri','item'):_('boş','free'),{c:i<d.n?'accent':'idle',ghost:i>=d.n,hot:i<d.n,flat:1,fs:.36})),
      P('pp',-6.2,-2.2,3,2.6,_('Üretici','Producer')),P('pc',6.2,-2.2,3,2.6,_('Tüketici','Consumer')),
      Object.keys(X).map(k=>B(k,X[k],0,1,2.8,1,1.3,k+' = '+d.s[k],{c:d.s[k]>0?'ok':d.s[k]===0?'gold':'bad',face:'front',mono:1,hot:1,flat:1,fs:.44})),
      P('qq',0,3.6,10,1.8),T('qt',6.6,.8,3.6,_('Bekleme\nkuyrukları','Wait\nqueues'),{fs:.4}),
      akt('P',-6.2,'P'),akt('C',6.2,'C'),
      o.not&&T('no',0,3.4,-2.2,o.not,{pill:1,c:'bad',fs:.46})]};

  return{id:'semaforlar',goal:_('Tek bir sayaç hem kaynak saymayı hem sırayı nasıl sağlar?','How can a single counter both count resources and enforce order?'),
  steps:[
   {t:_('wait ve signal','wait and signal'),key:4,cam:[20,40],body:[
     _('**Semafor**, yalnız iki atomik işlemle değiştirilen bir tam sayıdır: `wait` bir azaltır, `signal` bir artırır. Başlangıç değeri boş kaynak sayısıdır.','A **semaphore** is an integer changed only by two atomic operations: `wait` subtracts one, `signal` adds one. It starts at the number of free resources.'),
     _('Bu gerçeklemede `wait` değeri eksiye düşürürse süreç kuyrukta uyur; eksi değerin büyüklüğü bekleyen sayısıdır. Klasik döngülü tanımda değer eksiye inmez.','In this implementation a `wait` that drives the value negative puts the process to sleep, and the magnitude counts the sleepers. The classic busy-wait definition never goes below zero.')],
    frames:yaz.map((d,i)=>F([_('İki yazıcı boş: S = 2.','Both printers are free: S = 2.'),_('P1 wait çağırır: S = 1, yazıcı 1 onun.','P1 calls wait: S = 1, and printer 1 is its.'),_('P2 wait çağırır: S = 0, boş yazıcı kalmadı.','P2 calls wait: S = 0, no printer left.'),_('P3 wait çağırır: S = −1, kuyrukta uyur.','P3 calls wait: S = −1, and it sleeps in the queue.'),_('P4 de uyur: S = −2, iki süreç bekliyor.','P4 sleeps too: S = −2, two processes are waiting.'),_('P1 signal çağırır: S = −1 ve kuyruğun başındaki P3 uyanır.','P1 calls signal: S = −1, and P3 at the head of the queue wakes.')][i],yazS(d)))},
   {t:_('Sıra koymak','Forcing an order'),key:1,body:[
     _('Başlangıcı 1 olan **ikili semafor** kilit gibi kullanılır. Büyük değerle başlayan **sayan semafor** birden çok eş kaynağı yönetir.','A **binary semaphore** starting at 1 works as a lock. A **counting semaphore** starting higher manages several identical resources.'),
     _('Başlangıcı 0 olan semafor sıra koyar: S2, ancak S1 bitip `signal` geldikten sonra çalışır. Zamanlayıcı kimi önce seçerse seçsin sonuç aynıdır.','A semaphore starting at 0 forces order: S2 runs only after S1 has finished and signalled. The result is the same whichever process is scheduled first.')],
    frames:sira.map((d,i)=>F([_('s = 0. P1 S1’i, P2 ise S2’yi çalıştıracak.','s = 0. P1 will run S1 and P2 will run S2.'),_('P2 önce davranır: wait(s) ile s = −1 olur ve uyur.','P2 goes first: wait(s) makes s = −1 and it sleeps.'),_('P1, S1 komutunu çalıştırır.','P1 executes S1.'),_('P1 signal(s) çağırır: s = 0, P2 uyanır.','P1 calls signal(s): s = 0 and P2 wakes up.'),_('P2 şimdi S2’yi çalıştırır. Sıra S1, S2 oldu.','Now P2 runs S2. The order was S1, then S2.')][i],siraS(d)))},
   {t:_('Sınırlı tampon','The bounded buffer'),key:4,cam:[18,42],body:[
     _('Üç semafor yeter: `empty` boş yerleri, `full` dolu yerleri sayar; `mutex` tampona aynı anda tek kişinin dokunmasını sağlar.','Three semaphores are enough: `empty` counts free slots, `full` counts filled ones, and `mutex` lets only one side touch the buffer at a time.'),
     _('Üretici: `wait(empty)`, `wait(mutex)`, koy, `signal(mutex)`, `signal(full)`. Tüketici bunun aynasıdır: `full` bekler, `empty` işaret eder.','Producer: `wait(empty)`, `wait(mutex)`, insert, `signal(mutex)`, `signal(full)`. The consumer mirrors it: it waits on `full` and signals `empty`.')],
    frames:dogru.map((d,i)=>F([_('Tampon boş: empty = 3, full = 0, mutex = 1.','The buffer is empty: empty = 3, full = 0, mutex = 1.'),_('P: wait(empty), wait(mutex), koy, signal(mutex), signal(full).','P: wait(empty), wait(mutex), insert, signal(mutex), signal(full).'),_('İki üretim daha: full = 3, empty = 0. Tampon dolu.','Two more items: full = 3, empty = 0. The buffer is full.'),_('Dördüncü üretimde wait(empty) P’yi uyutur: empty = −1.','On the fourth item wait(empty) puts P to sleep: empty = −1.'),_('C bir veri alır; signal(empty) P’yi uyandırır.','C removes an item, and signal(empty) wakes P.'),_('P kaldığı yerden sürer ve verisini koyar.','P carries on where it left off and inserts its item.')][i],tampon(d,{akt:[null,'P','P',null,'C','P'][i]})))},
   {t:_('Yanlış sıra kilitler','The wrong order deadlocks'),body:[
     _('Üretici önce `wait(mutex)`, sonra `wait(empty)` yazarsa ve tampon doluysa, kilidi elinde tutarak uyur.','If the producer calls `wait(mutex)` before `wait(empty)` and the buffer is full, it falls asleep holding the lock.'),
     _('Tüketici yer açabilmek için aynı kilidi ister. İkisi de ötekini bekler: **kilitlenme**. Kural: önce kaynak semaforu, sonra mutex.','The consumer needs that lock to free a slot. Each waits for the other: **deadlock**. Rule: take the resource semaphore first, the mutex second.')],
    frames:yanlis.map((d,i)=>F([_('Tampon dolu: empty = 0, full = 3.','The buffer is full: empty = 0, full = 3.'),_('P önce mutex’i alır: mutex = 0.','P grabs mutex first: mutex = 0.'),_('P wait(empty) çağırır ve mutex elindeyken uyur.','P calls wait(empty) and sleeps while still holding mutex.'),_('C wait(full) geçer: tamponda veri var.','C gets past wait(full): there is data in the buffer.'),_('C wait(mutex) çağırır ve uyur. Artık kimse uyandıramaz.','C calls wait(mutex) and sleeps. Nobody can wake anyone now.')][i],tampon(d,{akt:[null,'P',null,'C',null][i],not:i===4?_('kilitlenme','deadlock'):''})))}],
  quiz:{q:_('S = 3 ile başlayan semaforda 5 wait ve 1 signal yapıldı (bekleme kuyruklu gerçekleme). S kaç olur, kaç süreç uyur?','A semaphore starts at S = 3, then 5 waits and 1 signal occur (queue-based version). What is S, and how many sleep?'),
   a:[_('S = −1, 1 süreç uyur','S = −1, one process sleeps'),_('S = 0, kimse uyumaz','S = 0, none sleeps'),_('S = −2, 2 süreç uyur','S = −2, two sleep')],ok:0,
   why:_('3 − 5 + 1 = −1. Eksi değerin büyüklüğü kuyrukta bekleyen süreç sayısıdır.','3 − 5 + 1 = −1. The magnitude of a negative value is the number of queued processes.')}};
});
