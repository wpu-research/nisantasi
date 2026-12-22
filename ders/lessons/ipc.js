lesson(()=>{
  const pr=(id,x,z,s,c,hot)=>[B(id,x,.45,z,2.6,1.3,2,s,{c,face:'front',flat:1,hot,fs:.5})];

  /* 1: iki model. Arkada çekirdek, önde iki süreç */
  const models=(o)=>[
    P('k',0,-3.6,11,2.8,_('Çekirdek','Kernel'),{hot:o.kern}),P('pa',-4,1.6,3.8,3.2,_('Süreç A','Process A')),P('pb',4,1.6,3.8,3.2,_('Süreç B','Process B')),
    pr('A',-4,1.6,'A','p1',o.h==='a'),pr('B',4,1.6,'B','p2',o.h==='b'),
    o.shm&&[P('sh',0,1.6,3,3,_('ortak bölge','shared region'),{hot:1})],
    o.mq&&B('q',0,.45,-3.6,3,.5,1.4,_('ileti kuyruğu','message queue'),{c:'kern',face:'front',flat:1,fs:.34}),
    o.m&&B('msg',o.m[0],o.m[1],o.m[2],1,.6,.8,'msg',{c:'accent',hot:1,flat:1,mono:1,in:1}),
    o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09})];

  /* 2: 5 gözlü sınırlı tampon; doluluk hesaplanır */
  const N=5, run=ops=>{const buf=Array(N).fill(null);let inn=0,out=0,item=0,res='';
    for(const op of ops){res='';if(op==='p'){if((inn+1)%N===out)res='full';else{buf[inn]=++item;inn=(inn+1)%N}}else{if(inn===out)res='empty';else{buf[out]=null;out=(out+1)%N}}}
    return{buf,inn,out,res,n:buf.filter(x=>x!==null).length}};
  const ring=(ops,act)=>{const r=run(ops),x=i=>-3+i*1.5;return[
    P('shm',0,0,8.6,3,_('Ortak bellek: tampon','Shared memory: buffer')),
    Array.from({length:N},(_u,i)=>[B('slot'+i,x(i),.45,0,1.3,.12,1.6,'',{c:'idle',flat:1,in:1}),r.buf[i]!==null&&B('it'+r.buf[i],x(i),.57,0,1.1,.9,1.2,''+r.buf[i],{c:'accent',face:'front',flat:1,mono:1,fs:.5,in:1})]),
    T('in',x(r.inn),2.5,-.3,'in='+r.inn,{pill:1,mono:1,c:'p1'}),T('out',x(r.out),.2,3,'out='+r.out,{pill:1,mono:1,c:'p2'}),
    B('prod',-6.4,0,0,2.4,1.4,2,_('üretici','producer'),{c:'p1',face:'front',flat:1,hot:act==='p',fs:.42}),
    B('cons',6.4,0,0,2.4,1.4,2,_('tüketici','consumer'),{c:'p2',face:'front',flat:1,hot:act==='c',fs:.42}),
    r.res&&T('w',r.res==='full'?-6.4:6.4,2.6,0,_('bekliyor','waiting'),{pill:1,c:'bad'})]};

  /* 3: doğrudan ve dolaylı, engelleyen ve engellemeyen */
  const mail=(o)=>[
    B('S',-5.2,0,0,2.4,1.6,2,_('gönderen','sender'),{c:'p1',face:'front',flat:1,hot:o.h==='s',fs:.42}),
    B('R',5.2,0,0,2.4,1.6,2,_('alıcı','receiver'),{c:'p2',face:'front',flat:1,hot:o.h==='r',fs:.42}),
    o.box&&[P('mb',0,0,3.6,2.8,_('posta kutusu M','mailbox M'))],
    o.m!==undefined&&B('msg',o.m,o.box&&o.m===0?.45:o.m===5.2?1.6:1,o.box&&o.m===0||o.m===5.2?0:1.4,1.2,.8,1,'msg',{c:'accent',hot:1,flat:1,mono:1,face:'front',in:1}),
    o.path&&L('mv',o.path,{c:'accent',flow:1,th:.09}),
    o.code&&T('cd',0,3.6,0,o.code,{pill:1,mono:1,fs:.44}),
    o.ws&&T('ws',-5.2,2.5,0,o.ws,{pill:1,c:o.wc||'bad'}),o.wr&&T('wr',5.2,2.5,0,o.wr,{pill:1,c:o.wc||'bad'})];

  /* 4: boru */
  const pipe=(o)=>[
    P('kk',0,0,6.4,2.6,_('Çekirdekteki tampon','Buffer in the kernel'),{hot:o.k}),
    L('tube',[[-3.6,.9,0],[3.6,.9,0]],{c:'metal',th:.14}),
    Array.from({length:4},(_u,i)=>i<o.n&&B('byte'+i,1.9-i*1.25,1.1,0,1,.8,1,'',{c:'accent',hot:1,flat:1,in:1})),
    B('w',-5.4,0,0,2.6,1.6,2,'ls',{c:'p1',face:'front',flat:1,mono:1,hot:o.h==='w',fs:.6}),
    B('r',5.4,0,0,2.6,1.6,2,'wc',{c:'p2',face:'front',flat:1,mono:1,hot:o.h==='r',fs:.6}),
    T('we',-3,.3,2.2,_('yazma ucu','write end'),{fs:.4,c:'muted'}),T('re',3,.3,2.2,_('okuma ucu','read end'),{fs:.4,c:'muted'}),
    o.t&&T('st',0,3.4,0,o.t,{pill:1,c:o.bad?'bad':'accent',fs:.46})];

  /* 5: soket: iki makine */
  const sock=(o)=>[
    P('h1',-5,0,4.4,4,_('İstemci 10.0.0.5','Client 10.0.0.5')),P('h2',5,0,4.4,4,_('Sunucu 10.0.0.9','Server 10.0.0.9')),
    M('screen','cl',-5,.45,-.6,{hot:o.h==='c'}),M('server','sv',5,.45,-.6,{hot:o.h==='s'}),
    o.sp&&B('sp',3.4,.45,1.2,1.2,.5,.9,':80',{c:'p2',face:'front',flat:1,mono:1,hot:o.h==='s',fs:.46}),
    o.cp&&B('cp',-3.4,.45,1.2,1.8,.5,.9,':50123',{c:'p1',face:'front',flat:1,mono:1,hot:o.h==='c',fs:.42}),
    o.net&&L('net',[[-2.4,.7,1.2],[2.7,.7,1.2]],{c:'accent',flow:1,back:o.back,plain:1,th:.09}),
    o.d!==undefined&&B('pk',o.d,1.1,1.2,1.2,.6,.8,o.dl,{c:'accent',hot:1,flat:1,face:'front',mono:1,fs:.36}),
    o.t&&T('st',0,3,0,o.t,{pill:1,mono:1,fs:.46})];

  const s1=['p'],s2=['p','p'],s3=['p','p','p','p'],s4=[...s3,'p'],s5=[...s4,'c'];

  return{id:'ipc',goal:_('Adres uzayları ayrı olan süreçler birbirine veri nasıl aktarır?','How do processes with separate address spaces pass data to each other?'),
  steps:[
   {t:_('İki temel model','Two basic models'),cam:[10,42],key:2,body:[
     _('İşbirliği yapan süreçlerin **süreçler arası iletişime** (IPC) ihtiyacı vardır. İki temel model: **ortak bellek** (shared memory) ve **mesajlaşma** (message passing).','Cooperating processes need **inter-process communication** (IPC). The two basic models are **shared memory** and **message passing**.'),
     _('Ortak bellekte çekirdek yalnız bölgeyi kurarken devreye girer, sonrası normal bellek erişimidir. Mesajlaşmada her aktarım sistem çağrısı ister.','With shared memory the kernel is involved only to set up the region; after that it is ordinary memory access. With message passing every transfer needs a system call.')],
    frames:[F(_('A ve B\'nin adres uzayları ayrı. Doğrudan erişemezler.','A and B have separate address spaces and cannot reach each other directly.'),models({})),
     F(_('Ortak bellek: ikisi de aynı bölgeyi adres uzayına ekler.','Shared memory: both attach the same region to their address space.'),models({shm:1,kern:1})),
     F(_('A yazar, B okur. Çekirdek araya girmez.','A writes and B reads. The kernel stays out of the way.'),models({shm:1,m:[0,2.1,1.6],path:[[-2.6,1.6,1.6],[2.6,1.6,1.6]]})),
     F(_('Mesajlaşma: A send çağırır, ileti çekirdeğe kopyalanır.','Message passing: A calls send and the message is copied into the kernel.'),models({mq:1,kern:1,h:'a',m:[0,.95,-3.6],path:[[-4,1.9,.6],[-1.6,1.3,-3]]})),
     F(_('B receive çağırır, ileti B\'ye kopyalanır.','B calls receive and the message is copied out to B.'),models({mq:1,kern:1,h:'b',m:[4,1.8,1.6],path:[[1.6,1.3,-3],[4,2.3,.6]]}))]},
   {t:_('Ortak bellek: üretici ve tüketici','Shared memory: producer and consumer'),cam:[8,34],key:2,body:[
     _('**Üretici** veri koyar, **tüketici** alır. Aralarında N gözlü döngüsel bir tampon vardır: in boş gözü, out en eski veriyi gösterir.','A **producer** adds data and a **consumer** removes it. Between them is a circular buffer of N slots: in marks the free slot and out the oldest item.'),
     _(`in = out ise tampon boş, (in+1) mod N = out ise doludur. Bu yöntemle ${N} gözün en çok ${N-1} tanesi kullanılır. Eşzamanlamayı programcı sağlar.`,`The buffer is empty when in = out and full when (in+1) mod N = out. So at most ${N-1} of the ${N} slots are used. Synchronisation is the programmer's job.`)],
    frames:[F(_('Tampon boş: in = out = 0.','The buffer is empty: in = out = 0.'),ring([])),
     F(_('Üretici bir öğe koyar, in ilerler.','The producer adds an item and in moves on.'),ring(s1,'p')),
     F(_(`${run(s3).n} öğe oldu: tampon dolu.`,`Now ${run(s3).n} items: the buffer is full.`),ring(s3,'p')),
     F(_('Üretici bir daha denerse beklemek zorunda.','If the producer tries again it has to wait.'),ring(s4,'p')),
     F(_('Tüketici en eski öğeyi alır, yer açılır.','The consumer takes the oldest item and frees a slot.'),ring(s5,'c'))]},
   {t:_('Mesajlaşma seçenekleri','Choices in message passing'),cam:[8,30],key:2,body:[
     _('**Doğrudan** iletişimde süreçler birbirini adıyla belirtir. **Dolaylı** iletişimde ileti bir posta kutusuna ya da porta bırakılır; kutuyu birçok süreç paylaşabilir.','In **direct** communication processes name each other. In **indirect** communication a message is left in a mailbox or port, which many processes may share.'),
     _('**Engelleyen** (blocking) send ya da receive iş tamamlanana kadar bekletir. **Engellemeyen** çağrı hemen döner; receive o anda ileti yoksa boş döner.','A **blocking** send or receive waits until the operation completes. A **non-blocking** call returns at once; receive returns nothing if no message is there.')],
    frames:[F(_('Doğrudan: gönderen alıcının adını yazar.','Direct: the sender names the receiver.'),mail({h:'s',m:-2,code:'send(P2, msg)',path:[[-3.8,.8,0],[3.8,.8,0]]})),
     F(_('Dolaylı: ileti posta kutusuna bırakılır.','Indirect: the message is left in a mailbox.'),mail({h:'s',box:1,m:0,code:'send(M, msg)',path:[[-3.8,.8,0],[-2,.8,0]]})),
     F(_('Alıcı kutudan alır. Kimin bıraktığını bilmesi gerekmez.','The receiver takes it from the box and need not know who sent it.'),mail({h:'r',box:1,m:5.2,code:'receive(M, msg)',path:[[2,.8,0],[3.8,.8,0]]})),
     F(_('Engelleyen receive: kutu boşsa alıcı uyur.','Blocking receive: with an empty box the receiver sleeps.'),mail({box:1,code:'receive(M, msg)',wr:_('bekliyor','blocked')})),
     F(_('Engellemeyen receive hemen döner, alıcı başka işe bakar.','Non-blocking receive returns at once and the receiver does other work.'),mail({h:'r',box:1,code:'receive(M, msg)',wr:_('boş döndü','got nothing'),wc:'accent'}))]},
   {t:_('Boru','Pipes'),cam:[8,32],key:1,body:[
     _('**Boru** (pipe), çekirdekte tutulan tek yönlü bir bayt akışıdır. Bir ucuna yazılır, öbür ucundan aynı sırayla okunur.','A **pipe** is a one-way byte stream held by the kernel. One end is written and the other is read, in the same order.'),
     _('Adsız boru akraba süreçler arasındadır, örneğin ebeveyn ve çocuk. **Adlandırılmış boru** (FIFO) dosya sisteminde görünür ve ilgisiz süreçler de açabilir.','An ordinary pipe links related processes such as parent and child. A **named pipe** (FIFO) appears in the file system, so unrelated processes can open it.')],
    frames:[F(_('Kabukta "ls | wc" yazınca araya bir boru kurulur.','Typing "ls | wc" in a shell puts a pipe between the two.'),pipe({n:0,k:1})),
     F(_('ls çıktısını borunun yazma ucuna yazar.','ls writes its output into the write end.'),pipe({n:2,h:'w'})),
     F(_('Tampon dolarsa yazan süreç bekletilir.','When the buffer is full the writer is blocked.'),pipe({n:4,h:'w',t:_('tampon dolu: ls bekler','buffer full: ls waits'),bad:1})),
     F(_('wc okudukça yer açılır ve ls devam eder.','As wc reads, space opens up and ls continues.'),pipe({n:2,h:'r'})),
     F(_('Yazma ucu kapanıp veri bitince okuyan dosya sonu görür.','Once the write end is closed and data is drained, the reader sees end of file.'),pipe({n:0,h:'r',t:'EOF'}))]},
   {t:_('Soket','Sockets'),cam:[8,32],key:3,body:[
     _('**Soket**, iletişimin bir uç noktasıdır ve IP adresi ile **port** numarasından oluşur. Aynı makinede de ağ üzerinden de çalışır.','A **socket** is an endpoint of communication, made of an IP address and a **port** number. It works on one machine and across a network.'),
     _('Kısaca: boru basit ve yereldir, ortak bellek en hızlısıdır ama eşzamanlama ister, soket makineler arasında yapısız bayt ya da paket taşır.','In short: a pipe is simple and local, shared memory is fastest but needs synchronisation, and a socket carries unstructured bytes or packets between machines.')],
    frames:[F(_('Sunucu 80 numaralı portu dinliyor.','The server listens on port 80.'),sock({h:'s',sp:1,t:'listen :80'})),
     F(_('İstemciye boş bir port verilir: 50123.','The client is given a free port: 50123.'),sock({h:'c',sp:1,cp:1,t:'connect'})),
     F(_('Bağlantıyı iki uç birlikte tanımlar.','The two ends together identify the connection.'),sock({sp:1,cp:1,net:1,t:'10.0.0.5:50123 ↔ 10.0.0.9:80'})),
     F(_('İstemci isteği gönderir.','The client sends its request.'),sock({h:'c',sp:1,cp:1,net:1,d:-1,dl:'GET'})),
     F(_('Yanıt aynı bağlantıdan geri döner.','The reply comes back over the same connection.'),sock({h:'s',sp:1,cp:1,net:1,back:1,d:1,dl:'200'}))]}],
  quiz:{q:_('Büyük miktarda veriyi aynı makinede sık sık paylaşan iki süreç için genellikle en hızlı yöntem hangisidir?','Which is usually fastest for two processes on one machine that share large amounts of data often?'),
   a:[_('Ortak bellek','Shared memory'),_('Soket','Sockets'),_('Her bayt için ayrı ileti','A separate message per byte')],ok:0,
   why:_('Bölge kurulduktan sonra veri çekirdekten geçmeden okunur ve yazılır. Bedeli, eşzamanlamayı programın sağlamasıdır.','Once the region is set up, data is read and written without going through the kernel. The price is that the program must synchronise.')}};
});
