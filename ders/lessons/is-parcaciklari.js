lesson(()=>{
  const ad=i=>'T'+(i+1);

  /* 1: bir süreç: üstte/arkada ortak parçalar, önde her iş parçacığının kendine ait parçaları */
  const proc=(n,o={})=>{
    const xs=n===1?[0]:n===2?[-2.4,2.4]:[-3.8,0,3.8];
    return[P('pr',0,0,12,8,_('Süreç','Process'),{hot:o.hot==='proc'}),
      [['code',_('kod','code')],['data',_('veri','data')],['files',_('dosyalar','files')]].map(([k,s],i)=>B(k,-3.8+i*3.8,.45,-2.6,3.2,1.2,1.6,s,{c:['p3','p5','p4'][i],face:'front',flat:1,hot:o.hot==='shared'||o.hot===k,fs:.5,in:1})),
      T('sh',0,3.4,-2.8,_('paylaşılan','shared'),{pill:1,fs:.46,c:o.hot==='shared'?'accent':'muted'}),
      xs.map((x,i)=>[B('reg'+i,x,.45,.3,2.6,.5,1.2,_('yazmaçlar','registers'),{c:'p'+(i+1),face:'top',flat:1,hot:o.hot==='own',fs:.36,in:1}),
        B('stk'+i,x,.45,2.2,2.6,.9,1.4,_('yığın','stack'),{c:'p'+(i+1),face:'front',flat:1,hot:o.hot==='own',fs:.4,in:1}),
        T('th'+i,x+1.75,1.1,2.2,ad(i),{c:'p'+(i+1),fs:.6,pill:1})])]};

  /* 2: ortak değişken, özel yerel değişken */
  const vars=(o)=>[
    P('pr',0,0,11,6,_('Aynı süreç','Same process')),
    B('g',0,.45,-1.6,3.4,1.1,1.4,_('global x = ','global x = ')+o.x,{c:'p5',face:'front',flat:1,mono:1,hot:o.g,fs:.48,in:1}),
    [0,1].map(i=>{const x=i?3.4:-3.4;return[B('s'+i,x,.45,1.4,3.2,1,1.6,o['y'+i]?'y = '+o['y'+i]:_('yığın','stack'),{c:'p'+(i+1),face:'front',flat:1,mono:!!o['y'+i],hot:o.h===i,fs:.46,in:1}),
      T('t'+i,x,2.3,1.4,ad(i),{c:'p'+(i+1),pill:1,fs:.6})]}),
    o.w!==undefined&&L('wr',o.w?[[1.9,.9,.6],[1.2,.9,-.7]].reverse():[[-2.6,.9,.6],[-1.2,.9,-.8]],{c:'accent',flow:1,th:.1})];

  /* 3: web sunucusu: gelen istekleri iş parçacıkları paylaşır */
  const web=(a,o={})=>{const wx=i=>-2.6+i*2.8;return[
    P('sv',.2,0,9.4,7,_('Web sunucusu süreci','Web server process')),
    B('disp',-2.6,.45,-2.1,2.6,1,1.6,_('dağıtıcı','dispatcher'),{c:'kern',face:'front',flat:1,hot:o.d,fs:.44,in:1}),
    B('cache',2.4,.45,-2.1,3.4,1,1.6,_('ortak önbellek','shared cache'),{c:'p5',face:'front',flat:1,hot:o.c,fs:.44,in:1}),
    [0,1,2].map(i=>B('w'+i,wx(i),.45,1.6,2.3,1,1.6,_('işçi ','worker ')+(i+1),{c:'p'+(i+1),face:'front',flat:1,hot:a[i]>0,fs:.46,in:1})),
    [0,1,2].map(i=>a[i]>0?B('rq'+i,wx(i),1.45,1.6,1.1,.6,1,'R'+(i+1),{c:'p'+(i+1),hot:1,flat:1,mono:1,face:'front',fs:.44,in:1}):B('rq'+i,-6,0,-1.6+i*1.6,1.1,.6,1,'R'+(i+1),{c:'p'+(i+1),flat:1,mono:1,face:'front',fs:.44})),
    o.p!==undefined&&L('mv',[[-2.6,1,-1.2],[wx(o.p),1,.8]],{c:'accent',flow:1,th:.09}),
    T('cl',-6,2,-1,_('istekler','requests'),{fs:.46,c:'muted'})]};

  /* 4: çökme: tek süreçte çok iş parçacığı ve ayrı süreçler */
  const crash=(o)=>[
    P('one',-4.4,0,6.6,4.6,_('Tek süreç, 3 iş parçacığı','One process, 3 threads'),{hot:o.l==='hot'}),
    [0,1,2].map(i=>B('a'+i,-6.4+i*2,.45,0,1.6,o.l==='dead'?.2:1.4,1.6,o.l==='dead'?'':ad(i),{c:o.l&&i===1?'bad':'p'+(i+1),face:'front',flat:1,hot:o.l&&i===1,dim:o.l==='dead',fs:.6,in:1})),
    [0,1,2].map(i=>[P('m'+i,1.6+i*3,0,2.4,3,_('süreç ','process ')+(i+1),{hot:o.r&&i===1}),
      B('b'+i,1.6+i*3,.45,0,1.6,o.r==='dead'&&i===1?.2:1.4,1.6,o.r==='dead'&&i===1?'':ad(0),{c:o.r&&i===1?'bad':'p'+(i+1),face:'front',flat:1,hot:o.r&&i===1,dim:o.r==='dead'&&i===1,fs:.6,in:1})]),
    o.l&&T('xl',-4.4,3,0,o.l==='hot'?_('T2 geçersiz adrese yazdı','T2 wrote to a bad address'):_('bütün süreç öldü','the whole process died'),{pill:1,c:'bad',fs:.46}),
    o.r&&T('xr',4.6,3,0,o.r==='hot'?_('süreç 2 hata verdi','process 2 faulted'):_('yalnız süreç 2 öldü','only process 2 died'),{pill:1,c:'bad',fs:.46})];

  /* 5: karşılaştırma tablosu */
  const tab=k=>{
    const rows=[[_('oluşturma','creation'),_('pahalı','costly'),_('ucuz','cheap')],[_('geçiş','switching'),_('pahalı','costly'),_('ucuz','cheap')],[_('paylaşım','sharing'),_('IPC gerekir','needs IPC'),_('doğrudan','direct')],[_('yalıtım','isolation'),_('güçlü','strong'),_('zayıf','weak')]];
    const good=[[0,1],[0,1],[0,1],[1,0]];
    return[B('base',0,0,0,13,.2,8,'',{c:'idle'}),
      B('h1',.2,.2,-3,4,.4,1.2,_('süreç','process'),{c:'kern',flat:1,hot:1,fs:.56,in:1}),B('h2',4.4,.2,-3,4,.4,1.2,_('iş parçacığı','thread'),{c:'kern',flat:1,hot:1,fs:.56,in:1}),
      rows.map((r,i)=>i<k&&[B('n'+i,-4.2,.2,-1.4+i*1.4,4,.3,1.2,r[0],{c:'idle',flat:1,fs:.52,in:1}),
        [0,1].map(j=>B(`v${i}${j}`,.2+j*4.2,.2,-1.4+i*1.4,4,i===k-1?.8:.4,1.2,r[j+1],{c:good[i][j]?'ok':'bad',flat:1,hot:i===k-1,fs:.52,in:1}))])]};

  return{id:'is-parcaciklari',goal:_('Bir sürecin içinde birden çok akış nasıl çalışır, neyi paylaşır ve ne kazandırır?','How do several flows of execution run inside one process, what do they share and what is gained?'),
  steps:[
   {t:_('İş parçacığı nedir?','What is a thread?'),cam:[10,40],body:[
     _('**İş parçacığı** (thread), bir süreç içinde işlemciye verilebilen tek bir yürütme akışıdır. Her birinin kendi program sayacı, yazmaçları ve yığını vardır.','A **thread** is a single flow of execution inside a process that can be given a CPU. Each has its own program counter, registers and stack.'),
     _('Aynı sürecin iş parçacıkları kodu, veriyi (öbek dahil) ve açık dosyaları paylaşır.','Threads of one process share its code, its data (heap included) and its open files.')],
    frames:[F(_('Tek iş parçacıklı süreç: tek yürütme akışı.','A single-threaded process has one flow of execution.'),proc(1)),
     F(_('İkinci iş parçacığı kendi yazmaç ve yığınıyla gelir.','A second thread arrives with its own registers and stack.'),proc(2,{hot:'own'})),
     F(_('Üçüncüsü de öyle. Kod kopyalanmaz.','So does a third. The code is not copied.'),proc(3,{hot:'code'})),
     F(_('Ortak olanlar: kod, veri ve dosyalar.','Shared by all: code, data and files.'),proc(3,{hot:'shared'})),
     F(_('Özel olanlar: yazmaçlar ve yığın.','Private to each: registers and stack.'),proc(3,{hot:'own'}))]},
   {t:_('Paylaşmanın iki yüzü','Sharing cuts both ways'),cam:[8,34],key:2,body:[
     _('Bir iş parçacığının global değişkene yazdığını öbürleri hemen görebilir. Veri aktarmak için sistem çağrısı gerekmez.','What one thread writes to a global variable the others can see. Passing data needs no system call.'),
     _('Aynı kolaylık tehlikelidir: iki iş parçacığı aynı veriyi eşzamanlama olmadan değiştirirse **yarış durumu** oluşur.','The same convenience is a hazard: if two threads change the same data without synchronisation, a **race condition** results.')],
    frames:[F(_('x bütün iş parçacıklarının gördüğü bir global değişken.','x is a global variable that every thread can see.'),vars({x:0})),
     F(_('T1 x\'e 7 yazar.','T1 writes 7 into x.'),vars({x:7,h:0,g:1,w:0})),
     F(_('T2 aynı x\'i okur: 7.','T2 reads that same x and gets 7.'),vars({x:7,h:1,g:1,w:1})),
     F(_('Yerel y değişkenleri ayrı yığınlarda: karışmazlar.','The local y variables live on separate stacks and do not mix.'),vars({x:7,y0:'1',y1:'2'}))]},
   {t:_('Ne kazandırır?','What is gained?'),cam:[14,34],key:2,body:[
     _('Dört yarar: **yanıt verme** (biri beklerken öbürü çalışır), **kaynak paylaşımı**, **ekonomi** (oluşturmak ve geçmek ucuz) ve **ölçeklenebilirlik** (çekirdeklere yayılır).','Four benefits: **responsiveness** (one works while another waits), **resource sharing**, **economy** (cheap to create and switch) and **scalability** (spread across cores).'),
     _('Web sunucusu iyi bir örnektir: bir istek diskten yanıt beklerken öbür iş parçacıkları yeni istekleri karşılar.','A web server is a good example: while one request waits for the disk, other threads serve new requests.')],
    frames:[F(_('Üç istek geldi, işçiler boşta.','Three requests have arrived and the workers are idle.'),web([0,0,0])),
     F(_('Dağıtıcı R1\'i bir işçiye verir.','The dispatcher hands R1 to a worker.'),web([1,0,0],{d:1,p:0})),
     F(_('R1 diski beklerken R2 ve R3 de işleme alınır.','While R1 waits for the disk, R2 and R3 are taken on too.'),web([1,1,1],{d:1,p:2})),
     F(_('İşçiler aynı önbelleği kopyalamadan kullanır.','The workers use the same cache without copying it.'),web([1,1,1],{c:1}))]},
   {t:_('Ne zaman ayrı süreç?','When to use separate processes'),cam:[6,34],key:3,body:[
     _('İş parçacıkları aynı belleği kullandığından birindeki geçersiz erişim çoğunlukla bütün süreci sonlandırır.','Since threads use the same memory, an invalid access in one of them usually terminates the whole process.'),
     _('Hata yalıtımı ya da güvenlik önemliyse ayrı süreç seçilir. Bazı tarayıcılar sekmeleri bu yüzden ayrı süreçlerde çalıştırır.','Where fault isolation or security matters, separate processes are chosen. Some browsers run tabs in separate processes for this reason.')],
    frames:[F(_('Aynı üç görev: solda iş parçacığı, sağda süreç.','The same three tasks: threads on the left, processes on the right.'),crash({})),
     F(_('Soldaki T2 hatalı bir adrese erişir.','T2 on the left accesses a bad address.'),crash({l:'hot'})),
     F(_('Çekirdek bütün süreci sonlandırır: T1 ve T3 de gider.','The kernel kills the whole process, taking T1 and T3 with it.'),crash({l:'dead'})),
     F(_('Sağda aynı hata yalnız bir süreci etkiler.','On the right the same fault hits one process only.'),crash({l:'dead',r:'hot'})),
     F(_('Öbür iki süreç çalışmayı sürdürür.','The other two processes keep running.'),crash({l:'dead',r:'dead'}))]},
   {t:_('Özet karşılaştırma','Side by side'),cam:[6,52],body:[
     _('Sık ve yoğun veri paylaşan, birlikte yaşayıp ölmesi sorun olmayan işler için iş parçacığı uygundur.','Threads suit tasks that share data often and heavily and can afford to live and die together.'),
     _('Sık yapılan hata: "iş parçacığının hiçbir şeyi kendine ait değildir" demek. Yazmaçları, program sayacı ve yığını ona özeldir.','A common mistake is to say a thread owns nothing. Its registers, program counter and stack are its own.')],
    frames:[F(_('Oluşturma: yeni adres uzayı yok, iş parçacığı ucuzdur.','Creation: a thread is cheap because no address space is built.'),tab(1)),
     F(_('Geçiş: adres uzayı aynı kaldığı için daha hafiftir.','Switching is lighter because the address space stays the same.'),tab(2)),
     F(_('Paylaşım: iş parçacıkları belleği doğrudan kullanır.','Sharing: threads use memory directly.'),tab(3)),
     F(_('Yalıtım: burada süreç kazanır.','Isolation: here the process wins.'),tab(4))]}],
  quiz:{q:_('Aşağıdakilerden hangisi aynı sürecin iş parçacıkları arasında paylaşılmaz?','Which of these is not shared between threads of the same process?'),
   a:[_('Öbek','The heap'),_('Yığın','The stack'),_('Açık dosyalar','Open files')],ok:1,
   why:_('Her iş parçacığının kendi fonksiyon çağrıları vardır, bu yüzden yığını ayrıdır. Öbek ve açık dosyalar sürece aittir.','Each thread makes its own function calls, so it has its own stack. The heap and open files belong to the process.')}};
});
