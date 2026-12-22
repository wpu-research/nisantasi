lesson(()=>{
  const kop=o=>JSON.parse(JSON.stringify(o));
  /* küçük monitör makinesi: in içerideki, e giriş kuyruğu, c koşul kuyruğu */
  const kur=(ek)=>{
    const d={in:null,e:[],c:[],n:0,...ek},iz=[];
    const al=()=>{if(!d.in&&d.e.length)d.in=d.e.shift()};
    return{d,iz,
      cagir(t){d.in?d.e.push(t):d.in=t},
      bekle(){d.c.push(d.in);d.in=null;al()},
      uyandir(){if(d.c.length)d.e.push(d.c.shift())},
      hepsi(){d.e.push(...d.c.splice(0))},
      cik(){d.in=null;al()},
      kare(){iz.push(kop(d))}};
  };
  const temel=(()=>{const m=kur();m.kare();m.cagir('T1');m.kare();m.cagir('T2');m.cagir('T3');m.kare();m.d.n++;m.cik();m.kare();m.d.n++;m.cik();m.kare();return m.iz})();
  const bekleme=(()=>{const m=kur();m.kare();m.cagir('C');m.kare();m.bekle();m.kare();m.cagir('P');m.d.n++;m.kare();m.uyandir();m.kare();m.cik();m.kare();m.d.n--;m.cik();return m.iz})();
  /* Mesa anlamı: uyanan hemen çalışmaz. dongu=true ise koşul yeniden sınanır */
  const mesa=dongu=>{const m=kur();m.cagir('C1');m.bekle();m.cagir('P');m.cagir('C2');m.kare();
    m.d.n++;m.uyandir();m.kare();m.cik();m.kare();m.d.n--;m.cik();m.kare();
    if(dongu&&m.d.n===0)m.bekle();else{m.d.n--}m.kare();return m.iz};
  const EGER=mesa(false),DONGU=mesa(true);
  /* signal ile broadcast: boş bellek birimi ve farklı istekler */
  const yayin=tumu=>{const iste={T1:5,T2:2},m=kur({n:0,alan:[]});m.cagir('T1');m.bekle();m.cagir('T2');m.bekle();m.kare();
    m.cagir('F');m.d.n+=3;tumu?m.hepsi():m.uyandir();m.kare();m.cik();
    while(m.d.in){const t=m.d.in;if(m.d.n<iste[t]){m.bekle()}else{m.d.n-=iste[t];m.d.alan.push(t);m.cik()}m.kare()}return m.iz};
  const TEK=yayin(false),TUM=yayin(true);

  const C={T1:'p1',T2:'p2',T3:'p3',C:'p1',P:'p2',C1:'p1',C2:'p3',F:'p4'};
  const mon=(d,o={})=>{
    const ad=o.kosul||'notEmpty';
    const kutu=(t,x,z,hot)=>B(t,x,.45,z,1.4,1,1.2,t,{c:C[t],hot,flat:1,fs:.52});
    return[P('mon',0,-1.2,7,6,_('Monitör','Monitor'),{hot:!!d.in}),
      B('wa',0,.45,-4.05,7,1.6,.3,'',{c:'hw'}),B('wr',3.35,.45,-1.2,.3,1.6,5.4,'',{c:'hw'}),B('w1',-3.35,.45,-3,.3,1.6,1.8,'',{c:'hw'}),B('w2',-3.35,.45,.9,.3,1.6,1.2,'',{c:'hw'}),
      M('lock','kl',-3.35,.45,-1,{open:!d.in,s:1.2}),
      B('veri',-1.4,.45,-2.9,2.8,.9,1.2,(o.veri||'count')+' = '+d.n,{c:d.n<0?'bad':'accent',face:'front',mono:1,flat:1,fs:.44,hot:d.n<0}),
      B('kos',1.6,.45,-2.7,2.8,.45,2,'',{c:'plat',in:1}),T('kt',1.6,3,-3.6,_('Koşul kuyruğu: ','Condition queue: ')+ad,{fs:.38,pill:1,c:'accent'}),
      P('gir',-6,-.4,3.2,6.4,_('Giriş kuyruğu','Entry queue')),
      d.e.map((t,i)=>kutu(t,-6,-2.4+i*1.6,false)),
      d.c.map((t,i)=>B(t,.9+i*1.5,.9,-2.7,1.3,1,1.2,t,{c:C[t],dim:false,flat:1,fs:.52})),
      d.in&&kutu(d.in,0,.2,true),
      (d.alan||[]).map((t,i)=>kutu(t,5.4,-1.5+i*1.6,false)),
      o.bitti!==0&&P('cik',5.4,-.4,2.6,6.4,_('Çıkanlar','Gone')),
      o.not&&T('no',0,.9,2.6,o.not,{pill:1,c:o.c||'bad'})]};

  return{id:'monitorler',goal:_('Kilidi ve beklemeyi dilin kendisine bırakırsak ne kazanırız?','What do we gain by letting the language handle locking and waiting?'),
  steps:[
   {t:_('İçeride tek kişi','One thread inside'),key:2,cam:[18,44],body:[
     _('**Monitör**, ortak veriyi ve ona dokunan işlemleri bir araya koyar. Aynı anda yalnız bir iş parçacığı bu işlemlerden birini yürütebilir.','A **monitor** bundles shared data with the operations on it. Only one thread at a time may be running any of those operations.'),
     _('Kilidi derleyici ya da çalışma ortamı alıp bırakır, böylece `signal` ile `wait` sırasını unutmak gibi hatalar azalır. İçerisi doluysa gelen **giriş kuyruğunda** bekler.','The compiler or runtime takes and releases the lock, which removes a class of ordering mistakes. A thread that finds it busy waits in the **entry queue**.')],
    frames:temel.map((d,i)=>F([_('Monitör boş, count = 0.','The monitor is free, count = 0.'),_('T1 bir işlem çağırır ve içeri girer.','T1 calls an operation and goes in.'),_('T2 ve T3 gelir. İçerisi dolu, girişte beklerler.','T2 and T3 arrive. It is busy, so they wait at the entry.'),_('T1 sayacı artırıp çıkar. Sıradaki T2 girer.','T1 increments the counter and leaves. T2 is next in.'),_('T2 de artırıp çıkar, T3 girer.','T2 increments and leaves, and T3 goes in.')][i],mon(d,{bitti:0})))},
   {t:_('wait kilidi bırakır','wait gives up the lock'),key:2,cam:[18,44],body:[
     _('İçeri giren iş parçacığı ilerleyemiyorsa bir **koşul değişkeni** üzerinde `wait` çağırır: kilidi bırakır ve o koşulun kuyruğunda uyur, ikisi tek adımda olur.','A thread inside that cannot proceed calls `wait` on a **condition variable**: it releases the lock and sleeps on that condition, as one atomic step.'),
     _('`signal` bekleyenlerden birini uyandırır; bekleyen yoksa hiçbir şey olmaz ve sinyal saklanmaz. Semafor ise her `signal` sayısını tutar.','`signal` wakes one waiter; with nobody waiting it does nothing and is not remembered. A semaphore, by contrast, counts every `signal`.')],
    frames:bekleme.map((d,i)=>F([_('Tampon boş: count = 0.','The buffer is empty: count = 0.'),_('Tüketici C girer ve count = 0 görür.','Consumer C goes in and sees count = 0.'),_('wait(notEmpty): C kilidi bırakıp koşul kuyruğunda uyur.','wait(notEmpty): C releases the lock and sleeps on the condition.'),_('Kilit boş olduğu için üretici P girebilir ve veri koyar.','The lock is free, so producer P can enter and add an item.'),_('signal: C uyanır ama P hâlâ içeride, C girişte sıra bekler.','signal: C wakes, but P is still inside, so C queues at the entry.'),_('P çıkar, C kilidi yeniden alır ve wait’ten döner.','P leaves; C reacquires the lock and returns from wait.')][i],mon(d,{bitti:0})))},
   {t:_('Neden if değil while?','Why while and not if?'),key:4,cam:[18,44],body:[
     _('Uyanan hemen çalışmaz; kilidi beklerken başka biri girip koşulu bozabilir. Bu **signal and continue** (Mesa) anlamıdır ve Java ile pthreads böyle davranır.','A woken thread does not run at once; while it waits for the lock another may get in and break the condition. This is **signal and continue** (Mesa) semantics, used by Java and pthreads.'),
     _('Bu yüzden `while (count == 0) wait(notEmpty);` yazılır. Hoare’ın **signal and wait** anlamında uyanan hemen devralır, ama koda buna güvenmek taşınabilir değildir.','So we write `while (count == 0) wait(notEmpty);`. Under Hoare’s **signal and wait** the woken thread takes over immediately, but relying on that is not portable.')],
    frames:[F(_('C1 koşulda uyuyor. P içeride, C2 girişte bekliyor.','C1 sleeps on the condition. P is inside and C2 waits at the entry.'),mon(EGER[0])),
      F(_('P veri koyar ve signal der: C1, C2’nin arkasına geçer.','P adds an item and signals: C1 lines up behind C2.'),mon(EGER[1])),
      F(_('P çıkar. Sıra C2’de, C1’den önce giriyor.','P leaves. C2 is first in line and gets in before C1.'),mon(EGER[2])),
      F(_('C2 veriyi alır: count = 0. Şimdi C1 wait’ten dönüyor.','C2 takes the item: count = 0. Now C1 returns from wait.'),mon(EGER[3])),
      F(_(`if ile: C1 bakmadan alır, count = ${EGER[4].n}. Hata.`,`With if: C1 takes without checking, count = ${EGER[4].n}. A bug.`),mon(EGER[4],{not:_('boş tampondan aldı','took from an empty buffer')})),
      F(_('while ile: C1 koşulu yeniden sınar ve tekrar uyur.','With while: C1 tests again and goes back to sleep.'),mon(DONGU[4],{not:'while (count == 0)',c:'ok'}))]},
   {t:_('signal mı, broadcast mi?','signal or broadcast?'),key:4,cam:[18,44],body:[
     _('`signal` tek bir bekleyeni, `broadcast` hepsini uyandırır. Bekleyenlerin koşulları farklıysa `signal` yanlış olanı seçebilir.','`signal` wakes one waiter, `broadcast` wakes them all. If the waiters need different things, `signal` may pick the wrong one.'),
     _('Örnek: T1 5 birim, T2 2 birim bellek bekliyor ve 3 birim boşalıyor. `broadcast` güvenlidir ama herkesi boşuna uyandırmanın maliyeti vardır.','Example: T1 waits for 5 units of memory, T2 for 2, and 3 are freed. `broadcast` is safe, at the price of waking threads for nothing.')],
    frames:[F(_('T1 (5 birim) ve T2 (2 birim) uyuyor. Boş birim 0.','T1 (5 units) and T2 (2 units) are asleep. Free units: 0.'),mon(TEK[0],{veri:'free',kosul:'enough'})),
      F(_('F, 3 birim geri verir ve signal der: yalnız T1 uyanır.','F returns 3 units and signals: only T1 wakes.'),mon(TEK[1],{veri:'free',kosul:'enough'})),
      F(_('T1’e 3 birim yetmez, yine uyur. T2 gereksiz yere bekliyor.','3 units are not enough for T1, so it sleeps again. T2 waits needlessly.'),mon(TEK[2],{veri:'free',kosul:'enough',not:_('T2 ilerleyebilirdi','T2 could have run')})),
      F(_('Aynı an, bu kez broadcast: ikisi de uyanır.','Same moment, this time with broadcast: both wake.'),mon(TUM[1],{veri:'free',kosul:'enough'})),
      F(_('T1 yine uyur; T2 2 birimi alıp işini bitirir.','T1 goes back to sleep; T2 takes 2 units and finishes.'),mon(TUM[TUM.length-1],{veri:'free',kosul:'enough'}))]}],
  quiz:{q:_('Bir iş parçacığı monitör içinde wait çağırınca monitör kilidine ne olur?','A thread calls wait inside a monitor. What happens to the monitor lock?'),
   a:[_('Uyurken kilidi tutmaya devam eder','It keeps holding the lock while asleep'),_('Kilit bırakılır ve uyanınca yeniden alınır','The lock is released and reacquired on wake-up'),_('Kilit tamamen yok edilir','The lock is destroyed')],ok:1,
   why:_('Kilit tutulsaydı koşulu sağlayacak hiçbir iş parçacığı içeri giremezdi. wait, dönmeden önce kilidi geri alır.','If it kept the lock, nobody could get in to make the condition true. wait takes the lock back before returning.')}};
});
