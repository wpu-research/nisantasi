lesson(()=>{
  const ux=i=>-4.5+i*3, kx=(j,n)=>n===1?0:n===2?-2.5+j*5:ux(j);
  /* kullanıcı iş parçacıkları önde, çekirdek iş parçacıkları arkada. map[i]: i'nin bindiği çekirdek iş parçacığı */
  const model=(o)=>{
    const{k,map,blk=[],run=[]}=o, kblk=o.kblk||[];
    return[P('us',0,3.2,13,3,_('Kullanıcı alanı','User space')),P('ks',0,-3.2,13,3,_('Çekirdek','Kernel')),
      [0,1,2,3].map(i=>B('u'+i,ux(i),.45,3,2.1,1.1,1.4,'U'+(i+1),{c:blk.includes(i)?'bad':'p'+(i+1),face:'front',flat:1,hot:run.includes(i)||blk.includes(i),fs:.6,in:1})),
      Array.from({length:k},(_u,j)=>B('k'+j,kx(j,k),.45,-3,2.1,1.1,1.4,'K'+(j+1),{c:kblk.includes(j)?'bad':'kern',face:'front',flat:1,hot:!kblk.includes(j)&&map.some((m,i)=>m===j&&run.includes(i))||kblk.includes(j),fs:.6,in:1})),
      map.map((j,i)=>j!==null&&L('m'+i,[[ux(i),.5,2.2],[kx(j,k),.5,-2.2]],{c:blk.includes(i)?'bad':run.includes(i)?'accent':'muted',flow:run.includes(i),plain:1,th:run.includes(i)?.11:.07})),
      o.t&&T('st',7.7,.8,0,o.t,{pill:1,fs:.52,c:o.bad?'bad':'accent'})]};

  /* 5: 4 eşit iş, C çekirdek. Süre hesaplanır */
  const C=4, plan=k=>{const slots=Math.min(k,C),out=[];for(let i=0;i<4;i++)out.push({core:i%slots,t:Math.floor(i/slots)});return{out,len:Math.ceil(4/slots)}};
  const kinds=[[_('çoktan-bire','many-to-one'),1],[_('çoktan-çoğa (2)','many-to-many (2)'),2],[_('birebir','one-to-one'),4]];
  const cores=idx=>{const[name,k]=kinds[idx],p=plan(k),x=t=>-3+t*2.2;return[
    B('base',0,0,0,13,.2,8.4,'',{c:'idle'}),
    Array.from({length:C},(_u,c)=>T('c'+c,-5.2,.7,-2.7+c*1.8,_('çekirdek ','core ')+(c+1),{fs:.52,c:'muted'})),
    p.out.map((s,i)=>B('j'+i,x(s.t),.2,-2.7+s.core*1.8,2,.7,1.3,'U'+(i+1),{c:'p'+(i+1),flat:1,hot:1,fs:.6,in:1})),
    T('nm',0,3,-3,name+': '+_(`süre ${p.len} birim`,`${p.len} time unit${p.len===1?'':'s'}`),{pill:1,fs:.6,c:'accent'})]};

  return{id:'thread-modelleri',goal:_('Programın iş parçacıkları ile çekirdeğin gördükleri arasında nasıl bir eşleme kurulur?','How are the threads of a program mapped onto the threads the kernel sees?'),
  steps:[
   {t:_('İki düzey iş parçacığı','Two levels of threads'),cam:[10,38],body:[
     _('**Kullanıcı iş parçacıkları** çekirdeğin üstünde bir kütüphane tarafından yönetilir. **Çekirdek iş parçacıklarını** ise işletim sistemi doğrudan tanır ve zamanlar.','**User threads** are managed by a library above the kernel. **Kernel threads** are known to and scheduled by the operating system itself.'),
     _('İşlemciye yalnız çekirdek iş parçacıkları yerleşir. Bu yüzden bir kullanıcı iş parçacığının çalışması için birine bağlanması gerekir.','Only kernel threads are placed on a CPU. So a user thread must be bound to one in order to run.')],
    frames:[F(_('Programda dört kullanıcı iş parçacığı var.','The program has four user threads.'),model({k:0,map:[]})),
     F(_('Çekirdeğin kendi iş parçacıkları ayrı bir katmanda, arkada.','The kernel has its own threads in a separate layer at the back.'),model({k:2,map:[],t:_('eşleme yok','no mapping yet')})),
     F(_('Eşleme kurulunca U1 ve U2 işlemciye ulaşabilir.','Once mapped, U1 and U2 can reach a CPU.'),model({k:2,map:[0,1,null,null],run:[0,1]})),
     F(_('U3 ve U4 de bağlanır ama sıralarını bekler.','U3 and U4 are mapped too, but wait for their turn.'),model({k:2,map:[0,1,0,1],run:[0,1]}))]},
   {t:_('Çoktan-bire','Many-to-one'),cam:[10,38],key:3,body:[
     _('Bütün kullanıcı iş parçacıkları tek bir çekirdek iş parçacığına bağlanır. Geçişler kullanıcı alanında olduğundan çok ucuzdur.','All user threads map to a single kernel thread. Switching happens in user space, so it is very cheap.'),
     _('İki büyük kusur: biri engelleyen bir sistem çağrısı yaparsa **hepsi** durur ve çok çekirdekte bile paralel çalışamazlar.','Two serious flaws: if one makes a blocking system call, **all** of them stop, and they cannot run in parallel even on many cores.')],
    frames:[F(_('Dört iş parçacığı tek kapıdan geçiyor: U1 çalışıyor.','Four threads share one door. U1 is running.'),model({k:1,map:[0,0,0,0],run:[0]})),
     F(_('Kütüphane sırayı U2\'ye verir. Çekirdek bunu fark etmez.','The library switches to U2. The kernel does not notice.'),model({k:1,map:[0,0,0,0],run:[1]})),
     F(_('U2 diskten okuma ister: engelleyen çağrı.','U2 asks for a disk read with a blocking call.'),model({k:1,map:[0,0,0,0],blk:[1],t:'read()',bad:1})),
     F(_('K1 uykuya geçer; U1, U3 ve U4 de ilerleyemez.','K1 goes to sleep, so U1, U3 and U4 cannot progress either.'),model({k:1,map:[0,0,0,0],blk:[0,1,2,3],kblk:[0],t:_('hepsi durdu','all stopped'),bad:1}))]},
   {t:_('Birebir','One-to-one'),cam:[10,38],key:2,body:[
     _('Her kullanıcı iş parçacığının kendi çekirdek iş parçacığı vardır. Biri engellense de ötekiler çalışır ve çekirdeklere dağılabilirler.','Every user thread has a kernel thread of its own. If one blocks the others still run, and they can spread across cores.'),
     _('Bedeli, her oluşturmada çekirdek kaynağı harcanmasıdır. Linux ve Windows bu modeli kullanır.','The price is that each creation consumes kernel resources. Linux and Windows use this model.')],
    frames:[F(_('Dört kullanıcı, dört çekirdek iş parçacığı.','Four user threads, four kernel threads.'),model({k:4,map:[0,1,2,3],run:[0,1,2,3]})),
     F(_('U2 okuma ister: yalnız K2 uyur.','U2 asks for a read and only K2 sleeps.'),model({k:4,map:[0,1,2,3],blk:[1],kblk:[1],run:[0,2,3],t:'read()'})),
     F(_('U1, U3 ve U4 çalışmayı sürdürür.','U1, U3 and U4 keep running.'),model({k:4,map:[0,1,2,3],blk:[1],kblk:[1],run:[0,2,3],t:_('3 tanesi çalışıyor','3 still running')})),
     F(_('Okuma bitince K2 ve U2 yeniden hazır.','When the read completes, K2 and U2 are ready again.'),model({k:4,map:[0,1,2,3],run:[0,1,2,3]}))]},
   {t:_('Çoktan-çoğa','Many-to-many'),cam:[10,38],key:2,body:[
     _('Birçok kullanıcı iş parçacığı, sayısı daha az ya da eşit çekirdek iş parçacığına dağıtılır. Biri engellenince kütüphane kalanları boştakine aktarır.','Many user threads are multiplexed onto an equal or smaller number of kernel threads. When one blocks, the library moves the rest to a free one.'),
     _('Esnektir ama gerçekleştirmesi zordur. Bir iş parçacığını kendine ait çekirdek iş parçacığına bağlamaya da izin veren biçimine **iki düzeyli model** denir.','It is flexible but hard to implement. The variant that also lets a thread be bound to its own kernel thread is the **two-level model**.')],
    frames:[F(_('Dört kullanıcı iş parçacığı, iki çekirdek iş parçacığı.','Four user threads over two kernel threads.'),model({k:2,map:[0,1,0,1],run:[0,1]})),
     F(_('U2 engellenen bir çağrı yapar, K2 de uyur.','U2 makes a blocking call and K2 sleeps with it.'),model({k:2,map:[0,1,0,1],blk:[1],kblk:[1],run:[0],t:'read()'})),
     F(_('U4 boşta kalmaz: K1\'e aktarılır.','U4 is not stranded: it is moved to K1.'),model({k:2,map:[0,1,0,0],blk:[1],kblk:[1],run:[3]})),
     F(_('K1 de engellenirse çekirdek iş parçacığı kalmaz, herkes bekler.','If K1 blocks too, no kernel thread is left and everyone waits.'),model({k:2,map:[0,1,0,0],blk:[0,1,2,3],kblk:[0,1],t:_('hepsi durdu','all stopped'),bad:1}))]},
   {t:_('4 çekirdekte karşılaştırma','Comparison on 4 cores'),cam:[10,46],body:[
     _(`Her biri 1 birim süren dört hesap işi ve ${C} çekirdek düşünelim. Aynı anda çalışabilecek iş sayısını çekirdek iş parçacığı sayısı sınırlar.`,`Take four computations of 1 time unit each and ${C} cores. The number of kernel threads limits how many can run at once.`),
     _(`Süreler: çoktan-bire ${plan(1).len}, iki çekirdek iş parçacıklı çoktan-çoğa ${plan(2).len}, birebir ${plan(4).len} birim. Geçiş maliyeti sayılmadı.`,`Times: many-to-one ${plan(1).len}, many-to-many with two kernel threads ${plan(2).len}, one-to-one ${plan(4).len}. Switching cost is ignored.`)],
    frames:[F(_('Çoktan-bire: işler tek çekirdekte art arda.','Many-to-one: the jobs run one after another on a single core.'),cores(0)),
     F(_('İki çekirdek iş parçacığı: aynı anda iki iş.','Two kernel threads: two jobs at a time.'),cores(1)),
     F(_('Birebir: dört iş dört çekirdekte birden.','One-to-one: four jobs on four cores at once.'),cores(2))]}],
  quiz:{q:_('Çoktan-bire modelde bir iş parçacığı engelleyen bir sistem çağrısı yaparsa ne olur?','In the many-to-one model, what happens when one thread makes a blocking system call?'),
   a:[_('Yalnız o iş parçacığı bekler','Only that thread waits'),_('Süreçteki bütün iş parçacıkları bekler','All threads in the process wait'),_('Çekirdek yeni bir iş parçacığı açar','The kernel creates a new thread')],ok:1,
   why:_('Çekirdek tek bir iş parçacığı görür. O uyuyunca üstündeki kullanıcı iş parçacıklarının hiçbiri işlemciye çıkamaz.','The kernel sees a single thread. When it sleeps, none of the user threads on top of it can reach the CPU.')}};
});
