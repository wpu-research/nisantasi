lesson(()=>{
  const kop=o=>JSON.parse(JSON.stringify(o));
  /* 1: atomik olmayan bayrak. her iş parçacığı önce bakar, sonra yazar */
  const naif=(()=>{const d={flag:0,t:[{yer:'out'},{yer:'out'}]},iz=[kop(d)];
    for(const[i,is]of[[0,'bak'],[1,'bak'],[0,'yaz'],[1,'yaz']]){const t=d.t[i];
      if(is==='bak'){t.gor=d.flag;t.yer=t.gor?'spin':'gec'}else if(t.yer==='gec'){d.flag=1;t.yer='in'}iz.push(kop(d))}return iz})();
  /* 2: test_and_set ile üç iş parçacığı */
  const tas=(()=>{const d={flag:0,t:[{yer:'out'},{yer:'out'},{yer:'out'}]},iz=[kop(d)];
    for(const[i,is]of[[0,'al'],[1,'al'],[2,'al'],[0,'birak'],[2,'al']]){const t=d.t[i];
      if(is==='birak'){d.flag=0;t.yer='bitti'}else{const eski=d.flag;d.flag=1;t.gor=eski;t.yer=eski?'spin':'in'}iz.push(kop(d))}return iz})();
  /* 3: compare_and_swap ile kilitsiz artırma */
  const cas=(()=>{const d={c:40,t:[{},{}],son:null},iz=[kop(d)];
    for(const[i,is]of[[0,'oku'],[1,'oku'],[0,'cas'],[1,'cas'],[1,'oku'],[1,'cas']]){const t=d.t[i];
      if(is==='oku'){t.eski=d.c;t.ok=null}else{t.ok=d.c===t.eski;if(t.ok)d.c=t.eski+1}d.son=[i,is];iz.push(kop(d))}return iz})();

  const oda=(d,o={})=>{
    const n=d.t.length,ev=i=>(i-(n-1)/2)*3.6;let ic=0;
    return[P('cs',0,-4.4,6.4,2.8,_('Kritik bölüm','Critical section'),{hot:d.t.some(t=>t.yer==='in')}),
      B('lk',0,0,-.6,2.6,1.1,1.6,'flag = '+d.flag,{c:d.flag?'bad':'ok',face:'front',mono:1,hot:1,flat:1,fs:.5}),M('lock','kl',0,1.1,-.6,{open:!d.flag,s:1.1}),
      P('bk',0,3.4,n*3.6+.4,3,_('Giriş bölümü','Entry section')),
      d.t.map((t,i)=>{const gir=t.yer==='in',x=gir?(ic++)*2.2-(d.t.filter(u=>u.yer==='in').length-1)*1.1:ev(i),z=gir?-4.4:t.yer==='bitti'?3.4:3.4;
        return[B('t'+i,x,.45,z,1.5,.9,1.1,'T'+(i+1),{c:'p'+(i+1),hot:gir||o.akt===i,dim:t.yer==='bitti',fs:.5,flat:1}),
          t.gor!=null&&t.yer!=='bitti'&&T('g'+i,x,2.05,z,(o.ad||'old')+' = '+t.gor,{pill:1,mono:1,c:t.gor?'bad':'ok'}),
          t.yer==='spin'&&L('s'+i,[[x-.9,.55,z+.75],[x+.9,.55,z+.75]],{c:'bad',flow:1,th:.07})]})]};
  const casS=d=>{const X=[-4.6,4.6];
    return[P('pm',0,-1.6,3.2,3,_('Ortak bellek','Shared memory')),B('cnt',0,.45,-1.6,2.2,1.5,1.8,String(d.c),{c:'accent',face:'front',sub:'count',mono:1,fs:.9,hot:d.son&&d.son[1]==='cas'&&d.t[d.son[0]].ok}),
      d.t.map((t,i)=>{const s=d.son&&d.son[0]===i;return[P('p'+i,X[i],0,3.8,5.4,_('İş parçacığı ','Thread ')+'AB'[i]),
        B('e'+i,X[i],.45,-1.4,2.8,.6,1.2,'old = '+(t.eski??'?'),{c:'p'+(i+1),mono:1,hot:s&&d.son[1]==='oku'}),
        B('y'+i,X[i],.45,.1,2.8,.6,1.2,'new = '+(t.eski!=null?t.eski+1:'?'),{c:'p'+(i+1),mono:1}),
        t.ok!=null&&T('r'+i,X[i],1.2,2.2,t.ok?_('takas oldu','swapped'):_('başarısız','failed'),{pill:1,c:t.ok?'ok':'bad'})]}),
      d.son&&K('pk',d.son[0]?1.9:-1.9,1.1,-.6,'',{c:'p'+(d.son[0]+1)})]};

  /* 4: dönerek bekleme ile uyuyarak bekleme */
  const bekle=(f)=>{
    const yan=(k,x,ad,uyu)=>{const tut=f<3,bek=f>=1&&f<3;
      return[P('p'+k,x,-2.2,5.6,3.4),M('cpu',k+'c0',x-1.3,.45,-2.4,{s:.85,hot:tut,label:'CPU 0'}),M('cpu',k+'c1',x+1.3,.45,-2.4,{s:.85,hot:f>=1,label:'CPU 1'}),
        P('q'+k,x,2.8,5.6,3,uyu?_('Kilidin bekleme kuyruğu','Lock wait queue'):_('Kuyruk yok','No queue')),
        B(k+'h',tut?x-1.3:x+1.9,tut?1.1:0,tut?-2.4:.5,1.2,.8,1,'T1',{c:'p1',hot:tut,flat:1}),
        B(k+'w',bek&&uyu?x-1.4:x+1.3,bek&&uyu?.45:f===0?0:1.1,bek&&uyu?2.8:f===0?.5:-2.4,1.2,.8,1,'T2',{c:'p2',hot:!uyu&&bek||f===3,flat:1}),
        B(k+'o',uyu&&bek?x+1.3:x-1.6,uyu&&bek?1.1:0,uyu&&bek?-2.4:.5,1.2,.8,1,'T3',{c:'p3',hot:uyu&&bek,flat:1}),
        bek&&!uyu&&L(k+'s',[[x+.2,.6,-.9],[x+2.4,.6,-.9]],{c:'bad',flow:1,th:.08}),
        T(k+'t',x,3.2,-2.6,ad+'\n'+(!bek?(f===3?_('T2 kilidi aldı','T2 has the lock'):_('T1 kilidi tutuyor','T1 holds the lock')):uyu?_('CPU 1 başka iş yapıyor','CPU 1 does other work'):_('CPU 1 boşa dönüyor','CPU 1 spins in vain')),{fs:.44,pill:1,c:bek&&!uyu?'bad':'ok'})]};
    return[yan('s',-3.9,'Spinlock',false),yan('m',3.9,_('Uyuyan mutex','Sleeping mutex'),true)]};

  /* 5: Peterson ve bellek sırası */
  const pet=(()=>{
    const calistir=(adimlar,tampon)=>{const d={f:[0,0],turn:'-',b:[null,null],yer:['out','out'],son:null},iz=[kop(d)];
      for(const grup of adimlar){for(const[i,is]of grup){const j=1-i;
          if(is==='flag'){if(tampon)d.b[i]=1;else d.f[i]=1}else if(is==='turn'){if(!tampon)d.turn=j}   // tamponluyken turn da flag'in arkasında bekler
          else if(is==='test')d.yer[i]=d.f[j]&&d.turn===j?'bekle':'in';
          else if(is==='bosalt'){d.f[i]=1;d.turn=j;d.b[i]=null}d.son=[i,is]}iz.push(kop(d))}return iz};
    return{duz:calistir([[[0,'flag'],[1,'flag']],[[0,'turn'],[1,'turn']],[[0,'test'],[1,'test']]],false),
      bozuk:calistir([[[0,'flag'],[0,'turn'],[1,'flag'],[1,'turn']],[[0,'test'],[1,'test']],[[0,'bosalt'],[1,'bosalt']]],true)}})();
  const petS=(d,tampon)=>{const X=[-4.6,4.6],ikisi=d.yer[0]==='in'&&d.yer[1]==='in';
    return[P('pm',0,.4,3.4,5.4,_('Ortak bellek','Shared memory')),
      [0,1].map(i=>B('f'+i,0,.45,-1.3+i*1.4,2.9,.55,1.1,`flag[${i}] = ${d.f[i]}`,{c:'p'+(i+1),mono:1,hot:!!d.f[i]})),
      B('tr',0,.45,1.9,2.9,.55,1.1,'turn = '+d.turn,{c:'accent',mono:1,hot:!tampon&&d.son&&d.son[1]==='turn'}),
      P('cs',0,-4.4,5.4,2.6,_('Kritik bölüm','Critical section'),{hot:ikisi||d.yer.includes('in')}),
      [0,1].map(i=>{const gir=d.yer[i]==='in';return[P('p'+i,X[i],1.6,3.6,4,_('İş parçacığı ','Thread ')+i),
        B('t'+i,gir?(i?1.2:-1.2):X[i],.45,gir?-4.4:.8,1.4,.9,1.2,'T'+i,{c:'p'+(i+1),hot:gir,flat:1,fs:.5}),
        tampon&&B('sb'+i,X[i],.45,2.6,3,.5,1.9,_('tampon','buffer')+'\n'+(d.b[i]!=null?`flag[${i}]=1\nturn=${1-i}`:_('boş','empty')),{c:d.b[i]!=null?'gold':'idle',mono:1,ghost:d.b[i]==null,hot:d.b[i]!=null,fs:.46,flat:1}),
        d.yer[i]==='bekle'&&T('w'+i,X[i],2.4,.8,_('bekliyor','waiting'),{pill:1,c:'bad'})]}),
      ikisi&&T('no',0,2.6,-4.4,_('ikisi de içeride!','both inside!'),{pill:1,c:'bad'})]};

  return{id:'kilitler',goal:_('Bir kilidi kurmak için donanımdan ne isteriz?','What do we need from the hardware to build a lock?'),
  steps:[
   {t:_('Bayrak yetmez','A plain flag is not enough'),key:4,body:[
     _('Akla gelen ilk kilit: `while(flag){}` ile bekle, sonra `flag = 1` yaz. Bakmak ve yazmak iki ayrı adımdır.','The first idea for a lock: wait with `while(flag){}`, then write `flag = 1`. Looking and writing are two separate steps.'),
     _('İki iş parçacığı arada kesilirse ikisi de 0 görür ve içeri girer. Kilidin kendisi yarış durumu taşır.','If two threads interleave there, both see 0 and both enter. The lock itself has a race.')],
    frames:naif.map((d,i)=>F([_('Kilit boş: flag = 0. İki iş parçacığı girmek istiyor.','The lock is free: flag = 0. Two threads want in.'),_('T1 bayrağa bakar ve 0 görür.','T1 looks at the flag and sees 0.'),_('T1 yazamadan T2 bakar. O da 0 görür.','Before T1 can write, T2 looks. It also sees 0.'),_('T1 bayrağı 1 yapar ve içeri girer.','T1 sets the flag to 1 and enters.'),_('T2 de 1 yazar ve girer. Karşılıklı dışlama bozuldu.','T2 writes 1 too and enters. Mutual exclusion is broken.')][i],oda(d,{ad:_('gördü','saw'),akt:i?[0,1,0,1][i-1]:-1})))},
   {t:'test_and_set',key:3,body:[
     _('**Atomik komut**, araya başka hiçbir işlem giremeden tamamlanır. `test_and_set` eski değeri döndürür ve aynı anda 1 yazar.','An **atomic instruction** completes with nothing able to slip in between. `test_and_set` returns the old value and writes 1 in the same stroke.'),
     _('Kilit almak: `while(test_and_set(&flag)){}`. Bırakmak: `flag = 0`. Bu hâliyle sırayla girmeyi, yani sınırlı beklemeyi garanti etmez.','Acquire: `while(test_and_set(&flag)){}`. Release: `flag = 0`. In this form it guarantees no turn order, so no bounded waiting.')],
    frames:tas.map((d,i)=>F([_('Üç iş parçacığı, tek kilit.','Three threads, one lock.'),_('T1: eski değer 0, artık flag = 1. T1 içeride.','T1: the old value is 0 and flag is now 1. T1 is in.'),_('T2: eski değer 1. Döngüde dönmeye devam eder.','T2: the old value is 1, so it keeps looping.'),_('T3 de 1 görür ve döner. İçeride hâlâ tek iş parçacığı var.','T3 sees 1 and loops too. Still only one thread inside.'),_('T1 çıkar ve flag = 0 yazar.','T1 leaves and writes flag = 0.'),_('Sıradaki denemeyi T3 yakalar. T2 daha önce gelmişti ama beklemeye devam eder.','T3 wins the next attempt. T2 arrived earlier but keeps waiting.')][i],oda(d,{akt:i?[0,1,2,0,2][i-1]:-1})))},
   {t:'compare_and_swap',key:4,body:[
     _('`compare_and_swap(&x, old, new)` yalnız `x` hâlâ `old` ise `new` yazar. Karşılaştırırken okuduğu eski değeri döndürür; dönen değer `old` ile eşitse güncelleme başarılıdır.','`compare_and_swap(&x, old, new)` writes `new` only if `x` still equals `old`. It returns the old value it compared; if that equals `old`, the update succeeded.'),
     _('Kilit almak için `CAS(&lock, 0, 1)` kullanılır. Kısa güncellemelerde kilitsiz de yazılabilir: oku, hesapla, CAS dene, olmazsa baştan.','For a lock you call `CAS(&lock, 0, 1)`. Short updates can even skip the lock: read, compute, try CAS, and start over on failure.')],
    frames:cas.slice(1).map((d,i)=>F([_('A sayacı okur: old = 40, hedefi 41.','A reads the counter: old = 40, aiming for 41.'),_('B de okur: old = 40.','B reads too: old = 40.'),_('A’nın CAS’i: count hâlâ 40, takas olur.','A’s CAS: count is still 40, so the swap happens.'),_('B’nin CAS’i: count artık 41, old ile uyuşmaz. Yazılmaz.','B’s CAS: count is now 41 and does not match old. Nothing is written.'),_('B baştan okur: old = 41.','B reads again: old = 41.'),_(`B’nin CAS’i tutar: count = ${cas[6].c}. Artış kaybolmadı.`,`B’s CAS succeeds: count = ${cas[6].c}. No update was lost.`)][i],casS(d)))},
   {t:_('Dönmek mi, uyumak mı?','Spin or sleep?'),key:2,cam:[16,42],body:[
     _('**Spinlock** bekleyeni döngüde tutar ve işlemciyi harcar. **Mutex**in uyuyan türü bekleyeni kuyruğa koyar, işlemciyi başkasına verir.','A **spinlock** keeps the waiter looping and burns CPU. A sleeping **mutex** queues the waiter and hands the CPU to someone else.'),
     _('Uyutup uyandırmak iki bağlam değiştirme ister. Kritik bölüm bundan kısaysa ve çok çekirdek varsa spinlock daha ucuzdur.','Sleeping and waking costs two context switches. If the critical section is shorter than that and there are several cores, spinning is cheaper.')],
    frames:[_('İki makinede de T1 kilidi almış, CPU 0’da çalışıyor.','On both machines T1 holds the lock and runs on CPU 0.'),_('T2 kilidi ister. Solda döner, sağda uyur.','T2 asks for the lock. On the left it spins, on the right it sleeps.'),_('Beklerken: solda CPU 1 boşa çalışır, sağda T3 ilerler.','While waiting, CPU 1 is wasted on the left; on the right T3 makes progress.'),_('T1 bırakır. T2 kilidi alır; sağda önce uyandırılması gerekir.','T1 releases. T2 gets the lock; on the right it has to be woken first.')].map((c,i)=>F(c,bekle(i)))},
   {t:_('Peterson ve bellek sırası','Peterson and memory ordering'),key:5,cam:[24,40],body:[
     _('**Peterson çözümü** iki iş parçacığı içindir: kendi `flag`ini kaldır, `turn`ü ötekine ver, öteki istekli ve sıra ondaysa bekle.','**Peterson’s solution** works for two threads: raise your `flag`, give `turn` to the other, and wait while the other wants in and has the turn.'),
     _('Modern işlemci ve derleyici yazma ile sonraki okumanın sırasını değiştirebilir. **Bellek bariyeri** ya da atomik değişken kullanılmazsa algoritma bozulur.','Modern CPUs and compilers may reorder a write with a later read. Without a **memory barrier** or atomic variables the algorithm breaks.')],
    frames:[F(_('Sıra korunursa: ikisi de önce bayrağını kaldırır.','With order preserved, both raise their flag first.'),petS(pet.duz[1])),
      F(_(`İkisi de sırayı ötekine verir. Son yazan kalır: turn = ${pet.duz[2].turn}.`,`Each gives the turn away. The last write wins: turn = ${pet.duz[2].turn}.`),petS(pet.duz[2])),
      F(_('Yalnız T0 girer. T1, T0 istekli ve sıra onda olduğu için bekler.','Only T0 enters. T1 waits because T0 wants in and has the turn.'),petS(pet.duz[3])),
      F(_('Sıra bozulursa: flag ve turn yazmaları tamponda bekler, bellek hâlâ eski.','With reordering, the flag and turn writes sit in store buffers and memory is still old.'),petS(pet.bozuk[1],1)),
      F(_('İkisi de ötekinin bayrağını 0 okur ve ikisi de girer.','Each reads the other’s flag as 0, and both go in.'),petS(pet.bozuk[2],1)),
      F(_('Yazmalar belleğe sonradan ulaşır. Bariyer, okumadan önce buna zorlardı.','The writes reach memory too late. A barrier would force them out before the read.'),petS(pet.bozuk[3],1))]}],
  quiz:{q:_('Kilit 1 iken bir iş parçacığı test_and_set çağırırsa ne olur?','A thread calls test_and_set while the lock is 1. What happens?'),
   a:[_('1 döner, kilit 1 kalır; iş parçacığı beklemeyi sürdürür','It returns 1, the lock stays 1, and the thread keeps waiting'),_('0 döner ve kilidi alır','It returns 0 and takes the lock'),_('Kilidi 0 yapar','It sets the lock to 0')],ok:0,
   why:_('Komut eski değeri döndürür ve 1 yazar. Eski değer 1 ise kilit başkasındadır ve durum değişmez.','The instruction returns the old value and writes 1. If the old value was 1 someone else holds the lock and nothing changes.')}};
});
