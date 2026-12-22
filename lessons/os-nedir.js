lesson(()=>{
  const APPS=[_('Tarayıcı','Browser'),_('Müzik','Music'),_('Editör','Editor')],ax=[-2.1,0,2.1];
  /* 1-2: ortada çekirdek, çevresinde kaynaklar */
  const hub=(o={})=>{
    const app=o.app??-1,res=o.res??-1;
    return[P('ua',0,5.4,7.4,2.2,_('Uygulamalar','Applications')),APPS.map((s,i)=>M('app','app'+i,ax[i],.45,5.3,{label:s,hot:i===app||i===o.app2})),
      P('osb',0,0,3.6,3.6,_('Çekirdek','Kernel'),{hot:app>=0}),B('os1',0,.45,0,2.9,.5,2.9,'',{c:'kern'}),B('os2',0,.95,0,2.5,.7,2.5,_('İşletim\nsistemi','Operating\nsystem'),{c:'kern',hot:app>=0,fs:.46,flat:1}),
      P('pc',-6,-1.4,3.4,3.4,_('İşlemci','Processor')),M('cpu','cpu',-6,.45,-1.4,{label:'CPU',hot:res===0}),
      P('pm',0,-5.6,3.8,2.6,_('Bellek','Memory')),M('ram','ram1',0,.45,-5.9,{hot:res===1}),M('ram','ram2',0,.45,-5.2,{hot:res===1}),
      P('pd',6,-1.4,3.4,3.4,_('Depolama','Storage')),M('disk','dsk',6,.45,-1.4,{hot:res===2}),
      o.path>0&&L('q1',[[ax[app],.3,4.3],[ax[app]*.6,.3,1.9]],{c:o.bad?'bad':'accent',flow:1,th:.09}),
      o.path>1&&L('q2',[[[-1.9,.3,-.4],[-4.2,.3,-1.1]],[[0,.3,-1.9],[0,.3,-4.2]],[[1.9,.3,-.4],[4.2,.3,-1.1]]][res],{c:'accent',flow:1,th:.09}),
      o.tk!==undefined&&K('tk',[-6,0,6][o.tk],2.4,[-1.4,-5.6,-1.4][o.tk],'',{c:'p'+(app+1)}),
      o.lab&&T('lb',ax[app],2.3,5.3,o.lab,{pill:1,c:o.bad?'bad':'accent'})]};

  /* 3: katmanlar */
  const LAY=[[_('Donanım','Hardware'),'hw',8.4,5.6],[_('Çekirdek','Kernel'),'kern',7,4.6],[_('Sistem programları','System programs'),'p5',5.6,3.6],[_('Uygulamalar','Applications'),'usr',4.2,2.6]];
  const stack=(h,tk,o={})=>[LAY.map(([s,c,w,d],i)=>B('ly'+i,0,i*.9,0,w,.9,d,s,{c,face:'front',hot:i===h,flat:1,fs:.4})),
    T('e0',-6,.1,1.4,'CPU · RAM · disk',{c:'muted',mono:1,fs:.34}),T('e1',-5.4,.9,1,o.e1||_('her an bellekte','always in memory'),{c:'muted',fs:.34}),
    T('e2',-4.8,1.9,.5,_('kabuk, derleyici, araçlar','shell, compiler, tools'),{c:'muted',fs:.34}),
    tk!==null&&K('req',[5,4.3,3.6,2.9][tk],[.5,1.4,2.3,3.2][tk],1.2,o.lab||'')];

  /* 4: çoklu programlama. Takvim hesaplanır */
  const JOBS=[[2,3,2],[3,3,1]]; /* [işlemci, G/Ç, işlemci] */
  const single=()=>{const s=[];JOBS.forEach(([a,io,b],j)=>{for(let i=0;i<a;i++)s.push(j);for(let i=0;i<io;i++)s.push(-1);for(let i=0;i<b;i++)s.push(j)});return s};
  const multi=q=>{const J=JOBS.map(([a,io,b],j)=>({j,left:a,io,b,ph:0,ready:0})),s=[],Q=J.slice();let cur=null,used=0,t=0;const W=[];
    while(J.some(x=>x.ph<3)){
      W.filter(x=>x.ready===t).forEach(x=>{W.splice(W.indexOf(x),1);Q.push(x)});
      if(!cur&&Q.length){cur=Q.shift();used=0}
      if(!cur){s.push(-1);t++;continue}
      s.push(cur.j);cur.left--;used++;t++;
      if(!cur.left){if(cur.ph===0){cur.ph=2;cur.left=cur.b;cur.ready=t+cur.io;W.push(cur)}else cur.ph=3;cur=null}
      else if(q&&used===q&&Q.length){Q.push(cur);cur=null}
    }return s};
  const S1=single(),S2=multi(0),S3=multi(1);
  const busy=s=>s.filter(x=>x>=0).length,pct=s=>Math.round(busy(s)*100/s.length);
  const gantt=(s,upto,title)=>{
    const cur=upto>0?s[upto-1]:-2;
    return[B('rail',0,0,1.4,S1.length*.9+.3,.2,1.9,'',{c:'dark'}),
      s.slice(0,upto).map((j,i)=>B('g'+i,-5.4+i*.9,.2,1.4,.86,j<0?.2:.8,1.6,j<0?'·':'P'+(j+1),{c:j<0?'idle':'p'+(j+1),fs:.4,flat:1,in:1})),
      T('gt',-4,.3,4.4,title,{pill:1}),
      P('pm',-3.4,-3.4,5,3,_('Bellek','Memory')),[0,1].map(j=>B('job'+j,-4.5+j*2.2,.45,-3.6,1.8,.9,1.6,'P'+(j+1),{c:'p'+(j+1),hot:cur===j,fs:.5})),
      P('pc',3.4,-3.4,3.4,3,_('İşlemci','Processor')),M('cpu','cpu',3.4,.45,-3.6,{label:cur>=0?'P'+(cur+1):_('boşta','idle'),c:cur>=0?'p'+(cur+1):null,hot:cur>=0})]};

  /* 5: kurs haritası */
  const MAP=[_('Temeller','Basics'),_('Süreçler','Processes'),_('Zamanlama','Scheduling'),_('Eşzamanlılık\nve kilitlenme','Concurrency\nand deadlock'),_('Bellek','Memory'),_('G/Ç ve\ndepolama','I/O and\nstorage'),_('Dosya\nsistemleri','File\nsystems'),_('Güvenlik','Security'),_('Sanallaştırma','Virtualization'),_('Hepsi bir\narada','All\ntogether')];
  const MC=['kern','p1','p1','p2','p3','p4','p4','p5','p6','ok'];
  const pos=i=>i<5?[-6+i*3,-1.8]:[-6+(9-i)*3,1.8];
  const map=(on,at)=>[MAP.map((s,i)=>{const[x,z]=pos(i);return B('m'+i,x,0,z,2.6,on.includes(i)?.9:.45,2.4,s,{c:MC[i],hot:on.includes(i),fs:.36,flat:1})}),
    MAP.slice(1).map((s,i)=>{const[a,b]=pos(i),[c,d]=pos(i+1);return L('mp'+i,[[a+(c-a)*.44,.2,b+(d-b)*.34],[a+(c-a)*.56,.2,b+(d-b)*.66]],{c:'muted',th:.06,plain:1})}),
    K('you',pos(at)[0],.9,pos(at)[1]+1.25,'')];

  return{id:'os-nedir',goal:_('Donanımı kim paylaştırır ve programlar neden ona doğrudan dokunmaz?','Who shares out the hardware, and why do programs not touch it directly?'),steps:[
   {t:_('Aradaki yönetici','The manager in the middle'),body:[
     _('Bilgisayarında aynı anda onlarca program açık, ama işlemci, bellek ve disk ortak. **İşletim sistemi** (operating system) bu ortak donanımı yöneten ve programlara sunan yazılımdır.','Dozens of programs are open at once, yet they share one processor, memory and disk. The **operating system** is the software that manages that hardware and offers it to programs.'),
     _('Program diske ya da belleğe kendi başına hükmetmez; isteğini işletim sistemine iletir. Böylece her program donanımın ayrıntısını bilmek zorunda kalmaz.','A program does not command the disk or memory on its own; it passes a request to the OS. So no program has to know the details of the hardware.')],
    frames:[F(_('Önde üç uygulama, arkada donanım. Arada işletim sistemi duruyor.','Three applications in front, hardware behind, and the OS in between.'),hub()),
     F(_('Tarayıcı hesap yapacak: işlemci zamanı ister.','The browser has work to compute, so it asks for CPU time.'),hub({app:0,path:1,lab:_('işlemci zamanı?','CPU time?')})),
     F(_('İşletim sistemi ona kısa bir işlemci dilimi verir.','The OS grants it a short slice of the CPU.'),hub({app:0,res:0,path:2,tk:0})),
     F(_('Müzik uygulaması için bellekte yer ayrılır.','The music app gets its own area of memory.'),hub({app:1,res:1,path:2,tk:1,lab:_('bellek?','memory?')})),
     F(_('Editör dosyayı kaydeder; diske yazan yine işletim sistemidir.','The editor saves a file, and it is the OS that writes to the disk.'),hub({app:2,res:2,path:2,tk:2,lab:_('kaydet','save')}))]},
   {t:_('İki rol: dağıtmak ve denetlemek','Two roles: allocate and control'),key:4,body:[
     _('**Kaynak dağıtıcı** (resource allocator) olarak işletim sistemi, çakışan isteklerde kimin neyi ne kadar kullanacağına karar verir. Hedef hem verimlilik hem adalettir.','As a **resource allocator** the OS decides, when requests collide, who gets what and for how long. It aims for both efficiency and fairness.'),
     _('**Denetim programı** (control program) olarak da hataları ve yetkisiz erişimi engeller. Bir programın çökmesi diğerlerini düşürmemelidir.','As a **control program** it also stops errors and unauthorised access. One program crashing should not take the others down.')],
    frames:[F(_('Tarayıcı ve müzik aynı anda işlemci istiyor. İşlemci tek.','The browser and the music app both want the CPU. There is only one.'),hub({app:0,app2:1,path:1,lab:_('ikisi de istiyor','both want it')})),
     F(_('Dağıtıcı karar verir: önce tarayıcı çalışır.','The allocator decides: the browser runs first.'),hub({app:0,res:0,path:2,tk:0,lab:_('sıra sende','your turn')})),
     F(_('Kısa süre sonra sıra müziğe geçer, ses kesilmez.','Shortly afterwards the music gets its turn, so the sound does not stop.'),hub({app:1,res:0,path:2,tk:0,lab:_('sıra sende','your turn')})),
     F(_('Editör başka programın belleğine yazmaya kalkar.','The editor tries to write into another program’s memory.'),hub({app:2,res:1,path:1,bad:1,lab:_('komşunun belleği','neighbour’s memory')})),
     F(_('Denetim programı engeller; diğer programlar zarar görmez.','The control program blocks it, and the other programs stay unharmed.'),hub({app:2,path:1,bad:1,lab:_('engellendi','blocked')}))]},
   {t:_('Çekirdek ve sistem programları','Kernel and system programs'),cam:[30,26],body:[
     _('**Çekirdek** (kernel), bilgisayar açık olduğu sürece bellekte duran ve donanımı yöneten asıl programdır. İşletim sistemi denince dar anlamda o kastedilir.','The **kernel** is the core program that stays in memory while the computer is on and manages the hardware. In the narrow sense, it is the operating system.'),
     _('Kabuk, dosya yöneticisi, derleyici gibi **sistem programları** işletim sistemiyle birlikte gelir ama çekirdeğin parçası değildir. Onlar da sıradan uygulamalar gibi çekirdekten hizmet ister.','**System programs** such as the shell, file manager or compiler ship with the OS but are not part of the kernel. Like any application, they have to ask the kernel for services.')],
    frames:[F(_('En altta donanım: işlemci, bellek, aygıtlar.','At the bottom sits the hardware: CPU, memory, devices.'),stack(0,0)),
     F(_('Donanımın üstünde çekirdek. Donanımı doğrudan yöneten odur.','Above the hardware is the kernel, which manages it directly.'),stack(1,1)),
     F(_('Sistem programları çekirdeğin üstünde, kullanıcı tarafında çalışır.','System programs run above the kernel, on the user side.'),stack(2,2)),
     F(_('En üstte uygulamalar. Kabukta yazdığın komut bir istekle başlar.','Applications sit on top. A command you type starts as a request.'),stack(3,3,{lab:_('dosya aç','open file')})),
     F(_('İstek katman katman iner; donanıma çekirdek ulaşır.','The request goes down layer by layer; the kernel reaches the hardware.'),stack(1,1,{lab:_('dosya aç','open file')}))]},
   {t:_('Çoklu programlama ve çoklu görev','Multiprogramming and multitasking'),key:3,body:[
     _('**Çoklu programlama** (multiprogramming) bellekte birkaç iş tutar; biri G/Ç beklerken işlemci ötekine geçer. Burada kullanım %'+pct(S1)+' iken %'+pct(S2)+' oluyor.','**Multiprogramming** keeps several jobs in memory; when one waits for I/O the CPU turns to another. Here utilisation goes from '+pct(S1)+'% to '+pct(S2)+'%.'),
     _('**Çoklu görev** (multitasking, zaman paylaşımı) G/Ç beklemeden de sık sık geçiş yapar; amaç kısa yanıt süresidir. Tek çekirdekte programlar aynı anda değil, sırayla çalışır.','**Multitasking** (time sharing) also switches often without waiting for I/O, to keep response time short. On one core the programs take turns rather than run simultaneously.')],
    frames:[F(_('Tek tek çalıştırma: P1 G/Ç beklerken işlemci boş kalır.','One at a time: while P1 waits for I/O the CPU sits idle.'),gantt(S1,5,_('tek programlı','uniprogramming'))),
     F(_('Toplam '+S1.length+' birim; işlemci yalnız '+busy(S1)+' birim dolu (%'+pct(S1)+').','It takes '+S1.length+' units, and the CPU is busy for only '+busy(S1)+' ('+pct(S1)+'%).'),gantt(S1,S1.length,_('tek programlı','uniprogramming'))),
     F(_('Çoklu programlama: P1 G/Ç’ye gidince işlemci hemen P2’ye geçer.','Multiprogramming: when P1 goes to do I/O, the CPU moves straight to P2.'),gantt(S2,4,_('çoklu programlama','multiprogramming'))),
     F(_('Aynı iki iş '+S2.length+' birimde biter; kullanım %'+pct(S2)+'.','The same two jobs finish in '+S2.length+' units, with '+pct(S2)+'% utilisation.'),gantt(S2,S2.length,_('çoklu programlama','multiprogramming'))),
     F(_('Çoklu görev: her birim sonunda sıra değişir, ikisi de hemen ilerler.','Multitasking: the turn changes after every unit, so both make early progress.'),gantt(S3,4,_('zaman dilimi 1','time slice 1'))),
     F(_('Toplam '+S3.length+' birim. Kazanç hızlı yanıt; geçiş maliyeti burada sayılmadı.','Total '+S3.length+' units. The gain is quick response; switching cost is ignored here.'),gantt(S3,S3.length,_('zaman dilimi 1','time slice 1')))]},
   {t:_('Kursun haritası','Map of the course'),cam:[0,52],body:[
     _('Dersler işletim sisteminin yönettiği kaynakları sırayla izler: önce temeller, sonra işlemci, bellek, depolama ve koruma.','The lessons follow the resources the OS manages: first the basics, then the processor, memory, storage and protection.'),
     _('Her konuda aynı soruyu sor: hangi kaynak paylaşılıyor, kim karar veriyor, hata olursa kim koruyor?','For each topic ask the same question: which resource is shared, who decides, and who protects when something goes wrong?')],
    frames:[F(_('Başlangıç: çekirdek, kesmeler, sistem çağrıları.','We start with the kernel, interrupts and system calls.'),map([0],0)),
     F(_('İşlemciyi paylaştırmak: süreçler ve zamanlama.','Sharing the processor: processes and scheduling.'),map([1,2],2)),
     F(_('Birlikte çalışmanın sorunları: eşzamanlılık ve kilitlenme.','The trouble with working together: concurrency and deadlock.'),map([3],3)),
     F(_('Veriyi tutmak: bellek, G/Ç, dosya sistemleri.','Holding data: memory, I/O and file systems.'),map([4,5,6],6)),
     F(_('Son olarak güvenlik, sanallaştırma ve bütünü bağlayan dersler.','Finally security, virtualization and lessons that tie it all together.'),map([7,8,9],9))]}],
  quiz:{q:_('Çoklu programlama işlemci kullanımını neden artırır?','Why does multiprogramming raise CPU utilisation?'),
   a:[_('İşlemciyi daha hızlı çalıştırır','It makes the processor run faster'),_('Bir iş G/Ç beklerken işlemci başka bir işi çalıştırır','While one job waits for I/O the CPU runs another'),_('Programları diske taşır','It moves programs to disk')],ok:1,
   why:_('İşlemcinin hızı değişmez; yalnız boş geçen bekleme süreleri başka işle doldurulur.','The processor is no faster; the idle waiting time is simply filled with other work.')}};
});
