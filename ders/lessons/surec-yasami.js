lesson(()=>{
  const tx=()=>_('metin','text'), pid={p:1200,c:1201};

  /* 1-2: ebeveyn ve çocuk kuleleri */
  const proc=(id,x,o)=>[P('p'+id,x,0,4.4,3,o.title,{hot:o.hot==='plat'}),
    B('t'+id,x,.45,0,3.6,.85,2,o.prog||tx(),{c:o.prog?'ok':'p3',face:'front',flat:1,hot:o.hot==='text',fs:.4}),
    B('d'+id,x,1.3,0,3.6,.85,2,o.data,{c:o.c,face:'front',flat:1,mono:1,hot:o.hot==='data',fs:.4}),
    B('k'+id,x,2.15,0,3.6,.85,2,o.stack,{c:o.c,face:'front',flat:1,mono:1,hot:o.hot==='stack',fs:.4}),
    T('n'+id,x,3.9,0,'PID '+pid[id],{pill:1,mono:1,c:o.c})];
  const fk=(o)=>[
    proc('p',-4,{title:_('Ebeveyn','Parent'),c:'p1',data:'x = 5',stack:o.pr??'fork()',hot:o.ph}),
    o.child&&proc('c',4,{title:_('Çocuk','Child'),c:'p2',data:o.cx??'x = 5',stack:o.cr??'fork()',hot:o.ch,prog:o.prog}),
    o.copy&&[L('cp',[[-1.6,1.7,0],[1.6,1.7,0]],{c:'accent',flow:1,th:.12}),T('cl',0,2.7,0,_('kopyala','copy'),{pill:1,c:'accent'})],
    o.disk&&[M('doc','prg',8.4,0,0,{s:1.4,hot:1}),T('ld',8.4,2.4,0,'ls',{mono:1,fs:.6}),L('lx',[[7.5,.9,0],[6,.9,0]],{c:'ok',flow:1,th:.1})],
    o.wait&&T('w',-4,5,0,_('wait(): bekliyor','wait(): blocked'),{pill:1,c:'bad'}),
    o.msg&&[L('st',[[1.6,.8,1],[-1.6,.8,1]],{c:'ok',flow:1,th:.1}),T('sm',0,1.8,1,o.msg,{pill:1,c:'ok',mono:1})]];

  /* 3: süreç tablosu, zombi ve yetim */
  const zo=(o)=>{
    const row=(id,i,s,c,h)=>B(id,4.4,.45,-2.2+i*1.5,6.2,.4,1.2,s,{c,mono:1,flat:1,hot:h,fs:.46});
    return[P('tbl',4.4,-.7,7,5,_('Süreç tablosu','Process table')),
      row('r1',0,'1     init','kern',o.h===1),o.p!==3&&row('r2',1,o.p===2?'1200  -':'1200  bash  '+(o.p===1?'wait':_('çalışır','running')),'p1',o.h===2),
      o.c>0&&row('r3',2,'1201  '+(o.c===2?_('zombi','zombie'):'sleep  ppid='+(o.pp||1200)),o.c===2?'bad':'p2',o.h===3),
      M('server','init',-6.4,0,-2.4,{s:.9,hot:o.h===1}),T('in',-6.4,2.4,-2.4,'init (PID 1)',{fs:.42}),
      o.p!==3&&o.p!==2&&[B('bp',-4,0,1.4,2.4,1.6,1.8,'PID\n1200',{c:'p1',face:'front',mono:1,flat:1,hot:o.h===2,fs:.45})],
      o.c===1&&B('bc',-.6,0,1.4,2,1.2,1.6,'PID\n1201',{c:'p2',face:'front',mono:1,flat:1,hot:o.h===3,fs:.45}),
      o.c===2&&B('bc',-.6,0,1.4,2,.25,1.6,'',{c:'bad',ghost:1}),
      o.c===2&&T('z',-.6,1,1.4,_('bellek bırakıldı','memory freed'),{fs:.4,c:'bad'}),
      o.adopt&&L('ad',[[-.9,1.3,.9],[-5.2,1.3,-1.9]],{c:'accent',flow:1,th:.1}),
      o.link&&L('lk',[[-2.8,.5,1.4],[-1.6,.5,1.4]],{c:'muted',th:.08}),
      o.note&&T('nt',-2.2,3.3,1,o.note,{pill:1,c:o.bad?'bad':'accent',fs:.44})]};

  /* 4: süreç ağacı */
  const nodes={init:[0,-4.2,'init 1','kern',null],sshd:[-4,-1.4,'sshd','p3','init'],gui:[4,-1.4,_('masaüstü','desktop'),'p5','init'],bash:[-4,1.4,'bash','p1','sshd'],br:[4,1.4,_('tarayıcı','browser'),'p4','gui'],vim:[-6,4.2,'vim','p2','bash'],gcc:[-2,4.2,'gcc','p2','bash'],tab:[4,4.2,_('sekme','tab'),'p6','br']};
  const tree=(depth,o={})=>{
    const lv=k=>nodes[k][4]?lv(nodes[k][4])+1:0, gone=o.gone||[];
    return Object.entries(nodes).filter(([k])=>lv(k)<=depth&&!gone.includes(k)).map(([k,[x,z,s,c,par]])=>[
      B(k,x,0,z,2.9,.8,1.4,s,{c,face:'top',flat:1,hot:(o.hot||[]).includes(k),mono:1,fs:.52}),
      par&&!gone.includes(par)&&L('e'+k,[[nodes[par][0],.3,nodes[par][1]+.8],[x,.3,z-.8]],{c:'muted',th:.07})])};

  /* 5: üç fork, her biri süreç sayısını ikiye katlar */
  const gen=n=>{let l=[0];for(let i=1;i<=n;i++)l=l.concat(l.map(()=>i));return l};
  const forks=n=>{const l=gen(n);return[P('fp',0,0,11.4,5.6,_('Süreçler','Processes')),
    l.map((g,i)=>B('q'+i,-3.9+(i%4)*2.6,.45,i<4?-1.7:1.6,1.9,1.1,1.5,i?'fork '+g:_('ilk','first'),{c:['p1','p2','p3','p4'][g],face:'front',flat:1,hot:g===n&&n>0,mono:1,fs:.44,in:1})),
    T('cnt',0,3.6,-1.7,_(`süreç sayısı = 2^${n} = ${l.length}`,`processes = 2^${n} = ${l.length}`),{pill:1,mono:1,fs:.56,c:'accent'})]};
  const total=gen(3).length;

  return{id:'surec-yasami',goal:_('Yeni bir süreç nasıl doğar, nasıl biter ve sonucu kime bildirilir?','How is a new process born, how does it end, and who learns the result?'),
  steps:[
   {t:_('fork: kendini kopyala','fork: copy yourself'),cam:[10,24],key:3,body:[
     _('UNIX\'te yeni süreç **fork()** sistem çağrısıyla oluşur. Çocuk, ebeveynin adres uzayının bir kopyasını alır ve kendi PID\'si vardır.','In UNIX a new process is created by the **fork()** system call. The child gets a copy of the parent\'s address space and a PID of its own.'),
     _('İkisi de fork satırından devam eder. Ayırt etmek için dönüş değerine bakılır: ebeveyne çocuğun PID\'si, çocuğa 0, hata olursa ebeveyne -1.','Both continue from the fork line. The return value tells them apart: the parent gets the child PID, the child gets 0, and on failure the parent gets -1.')],
    frames:[F(_('Tek bir süreç var ve fork() çağırmak üzere.','There is one process, about to call fork().'),fk({ph:'stack'})),
     F(_('Çekirdek sürecin bir kopyasını hazırlar.','The kernel prepares a copy of the process.'),fk({child:1,copy:1})),
     F(_('Artık iki süreç var; ikisi de aynı satırda.','Now there are two processes, both at the same line.'),fk({child:1,ch:'plat'})),
     F(_('Ebeveynde fork 1201 döndürür, çocukta 0.','fork returns 1201 in the parent and 0 in the child.'),fk({child:1,pr:'r = 1201',cr:'r = 0',ph:'stack',ch:'stack'})),
     F(_('Kopyalar bağımsızdır: çocuk x\'i değiştirse de ebeveyn 5 görür.','The copies are independent: the child changes x, the parent still sees 5.'),fk({child:1,pr:'r = 1201',cr:'r = 0',cx:'x = 9',ch:'data'}))]},
   {t:_('exec, exit ve wait','exec, exit and wait'),cam:[10,24],key:1,body:[
     _('**exec()** yeni süreç oluşturmaz; çağıran sürecin belleğini başka bir programla değiştirir. PID aynı kalır ve başarılı exec geri dönmez.','**exec()** creates no new process; it replaces the caller\'s memory with another program. The PID stays the same and a successful exec never returns.'),
     _('Çocuk **exit(durum)** ile biter. Ebeveyn **wait()** ile onun bitmesini bekler ve dönüş durumunu alır; 0 başarı, sıfır dışı hata demektir.','The child ends with **exit(status)**. The parent calls **wait()** to await it and collect the status; 0 means success, non-zero means error.')],
    frames:[F(_('Kabuk bir çocuk oluşturdu. Çocukta henüz aynı kod var.','The shell has forked a child, which still runs the same code.'),fk({child:1,pr:'r = 1201',cr:'r = 0'})),
     F(_('Çocuk exec çağırır: belleğine ls programı yüklenir.','The child calls exec and the ls program is loaded into its memory.'),fk({child:1,pr:'r = 1201',prog:'ls',cx:_('ls verisi','ls data'),cr:'main()',disk:1,ch:'text'})),
     F(_('Ebeveyn wait() çağırır ve çocuk bitene kadar bekler.','The parent calls wait() and blocks until the child finishes.'),fk({child:1,pr:'wait()',prog:'ls',cx:_('ls verisi','ls data'),cr:'main()',wait:1,ph:'stack'})),
     F(_('ls işini bitirir: exit(0). Durum ebeveyne iletilir.','ls finishes with exit(0), and the status goes to the parent.'),fk({child:1,pr:'wait()',prog:'ls',cx:_('ls verisi','ls data'),cr:'exit(0)',msg:_('durum 0','status 0'),ch:'stack'})),
     F(_('wait döner, çocuk tamamen silinir, kabuk devam eder.','wait returns, the child is fully removed and the shell goes on.'),fk({pr:'status = 0',ph:'stack'}))]},
   {t:_('Zombi ve yetim','Zombie and orphan'),cam:[10,40],key:1,body:[
     _('**Zombi**: çocuk bitmiş ama ebeveyn henüz wait çağırmamıştır. Belleği bırakılmıştır, süreç tablosundaki kaydı dönüş durumu için durur.','**Zombie**: the child has ended but the parent has not yet called wait. Its memory is freed, but its process table entry stays to hold the exit status.'),
     _('**Yetim**: ebeveyni önce biten çocuktur. UNIX\'te init onu evlat edinir ve wait çağırarak temizler; Linux\'ta bu işi ara bir süreç de üstlenebilir.','**Orphan**: a child whose parent ended first. In UNIX init adopts it and reaps it with wait; on Linux an intermediate subreaper process may do this instead.')],
    frames:[F(_('Ebeveyn 1200 ve çocuğu 1201 çalışıyor.','Parent 1200 and its child 1201 are running.'),zo({p:0,c:1,link:1})),
     F(_('Çocuk biter ama ebeveyn wait çağırmadı: zombi.','The child ends but the parent has not called wait: a zombie.'),zo({p:0,c:2,h:3,note:_('zombi','zombie'),bad:1})),
     F(_('Ebeveyn wait çağırır: kayıt silinir.','The parent calls wait and the entry is removed.'),zo({p:1,c:0,h:2,note:'wait()'})),
     F(_('Başka durum: çocuk hâlâ çalışırken ebeveyn biter.','Another case: the parent ends while the child still runs.'),zo({p:2,c:1,note:_('ebeveyn bitti','parent gone'),bad:1,h:3})),
     F(_('Yetim kalan 1201\'i init evlat edinir: ppid artık 1.','init adopts orphan 1201, so its ppid is now 1.'),zo({p:3,c:1,pp:1,adopt:1,h:1,note:_('evlat edinme','adoption')}))]},
   {t:_('Süreç ağacı','The process tree'),cam:[8,52],key:2,body:[
     _('Her sürecin bir ebeveyni olduğu için süreçler bir **ağaç** oluşturur. Kökte PID 1 bulunur; Linux\'ta çoğunlukla systemd.','Every process has a parent, so processes form a **tree**. PID 1 sits at the root, usually systemd on Linux.'),
     _('Bazı sistemler ebeveyn bitince bütün alt süreçleri de sonlandırır (**basamaklı sonlandırma**). UNIX bunu kendiliğinden yapmaz.','Some systems end all descendants when a parent exits (**cascading termination**). UNIX does not do this by itself.')],
    frames:[F(_('Açılışta ilk kullanıcı süreci: init.','At boot, the first user process is init.'),tree(0,{hot:['init']})),
     F(_('init hizmetleri ve oturumu başlatır.','init starts the services and the session.'),tree(1,{hot:['sshd','gui']})),
     F(_('Oturumlar kendi çocuklarını oluşturur.','Sessions create children of their own.'),tree(3,{hot:['vim','gcc','tab']})),
     F(_('Basamaklı sonlandırmada bash kapanırsa vim ve gcc de gider.','With cascading termination, closing bash takes vim and gcc with it.'),tree(3,{gone:['bash','vim','gcc'],hot:['sshd']}))]},
   {t:_('Kaç süreç oluşur?','How many processes?'),cam:[10,40],body:[
     _('Sınavların klasik sorusu: art arda üç fork() çağrılırsa ne olur? Her fork, o anda var olan bütün süreçleri ikiye böler.','A classic exam question: what happens after three fork() calls in a row? Each fork doubles every process that exists at that moment.'),
     _(`Sonuç 2^3 = ${total} süreçtir; bunların ${total-1} tanesi yenidir. Sık yapılan hata "3 çocuk" demektir.`,`The result is 2^3 = ${total} processes, ${total-1} of them new. A common mistake is answering "3 children".`)],
    frames:[0,1,2,3].map(n=>F(n?_(`${n}. fork sonrası ${gen(n).length} süreç var.`,`After fork number ${n} there are ${gen(n).length} processes.`):_('Başlangıçta tek süreç: fork(); fork(); fork();','At the start one process: fork(); fork(); fork();'),forks(n)))}],
  quiz:{q:_('Bitmiş ama ebeveyni henüz wait çağırmamış süreç nedir?','What do you call a process that has ended while its parent has not yet called wait?'),
   a:[_('Yetim','Orphan'),_('Zombi','Zombie'),_('Bekleyen süreç','Waiting process')],ok:1,
   why:_('Zombinin yalnız süreç tablosu kaydı kalır; ebeveyn wait ile durumu alınca silinir. Yetim ise ebeveyni ölmüş, kendisi çalışan süreçtir.','Only the process table entry of a zombie remains, removed once the parent collects the status with wait. An orphan is a live process whose parent has died.')}};
});
