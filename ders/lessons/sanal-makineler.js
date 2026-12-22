lesson(()=>{
  /* 1: tip 1 ve tip 2 hipervizör kuleleri */
  const vm=(id,x,y,n,hot)=>B(id,x,y,0,2.3,1.5,2.6,_('SM ','VM ')+n+_('\nuygulama\nkonuk OS','\napps\nguest OS'),{c:'p'+n,face:'front',flat:1,hot,fs:.36});
  const types=(o={})=>[
    P('t1',-3.8,0,5.8,3.6,_('Tip 1 (çıplak donanım)','Type 1 (bare metal)'),{hot:o.sel===1}),
    B('hw1',-3.8,.45,0,5,.6,2.8,_('donanım','hardware'),{c:'hw',face:'front',flat:1,fs:.4}),
    (o.hv||o.v1||o.sel===2)&&B('hv1',-3.8,1.05,0,5,.8,2.8,_('hipervizör','hypervisor'),{c:'kern',face:'front',flat:1,hot:o.hv,fs:.42}),
    o.v1&&[vm('a1',-5.05,1.85,1),vm('a2',-2.55,1.85,2)],
    P('t2',3.8,0,5.8,3.6,_('Tip 2 (barındırılan)','Type 2 (hosted)'),{hot:o.sel===2}),
    B('hw2',3.8,.45,0,5,.6,2.8,_('donanım','hardware'),{c:'hw',face:'front',flat:1,fs:.4}),
    o.h2&&B('os2',3.8,1.05,0,5,.8,2.8,_('ana makine OS','host OS'),{c:'kern',face:'front',flat:1,fs:.4}),
    o.v2&&[B('hv2',3.8,1.85,0,5,.6,2.8,_('hipervizör (uygulama)','hypervisor (an app)'),{c:'p5',face:'front',flat:1,hot:1,fs:.38}),vm('b1',2.55,2.45,3),vm('b2',5.05,2.45,4)]];

  /* 2: yakala ve taklit et */
  const trap=(o)=>{
    const py=[5,3.4,.9];
    return[B('cpu0',0,0,0,7,.5,3,_('fiziksel işlemci','physical CPU'),{c:'hw',face:'front',flat:1,fs:.38}),
      B('hyp',0,.5,0,7,1.3,3,_('hipervizör (çekirdek modu)','hypervisor (kernel mode)'),{c:'kern',face:'front',flat:1,hot:o.at===2,fs:.4}),
      B('gk',0,2.7,0,7,.9,3,_('konuk çekirdek (kullanıcı modu)','guest kernel (user mode)'),{c:'p1',face:'front',flat:1,hot:o.at===1,fs:.4}),
      B('ga',0,4.3,0,7,.7,3,_('konuk uygulama','guest application'),{c:'usr',face:'front',flat:1,hot:o.at===0,fs:.4}),
      K('ins',o.kx??4.3,o.ky??py[o.at]??1,1.2,'',{rad:.34}),
      P('pv',7.6,0,3.6,3,_('Sanal CPU durumu','Virtual CPU state')),
      B('vif',7.6,.45,0,3.4,1.3,1.6,_('sanal kesme\nbayrağı: ','virtual interrupt\nflag: ')+(o.off?_('kapalı','off'):_('açık','on')),{c:o.off?'p4':'ok',hot:o.emu,flat:1,face:'front',fs:.4}),
      o.trap&&L('tr',[[-4.2,3.1,1.2],[-4.2,1.2,1.2]],{free:1,c:'bad',flow:1,th:.1}),
      o.trap&&T('trt',-5.6,2.2,1.2,_('tuzak','trap'),{pill:1,c:'bad',fs:.44}),
      o.emu&&L('em',[[3.6,1.1,1.6],[6,1.1,1.6]],{c:'accent',flow:1,th:.09}),
      o.ret&&L('rt',[[-4.2,1.2,1.2],[-4.2,3.1,1.2]],{free:1,c:'ok',flow:1,th:.1}),
      o.ins&&T('it',0,6,0,o.ins,{pill:1,mono:1,c:'accent',fs:.44})];
  };

  /* 3: donanım desteği: konuk modu ve kök modu */
  const hwv=(o)=>[
    P('gm',-.2,3,9,3,_('Konuk modu (guest)','Guest mode'),{hot:o.at==='g'}),P('rm',-.2,-3,9,3,_('Kök modu (root)','Root mode'),{hot:o.at==='r'}),
    B('gapp',-3,.45,2.8,2.6,.8,1.6,_('konuk\nuygulama','guest\napp'),{c:'usr',flat:1,hot:o.run===0,fs:.38}),
    B('gker',1.6,.45,2.8,2.6,.8,1.6,_('konuk\nçekirdek','guest\nkernel'),{c:'p1',flat:1,hot:o.run===1,fs:.38}),
    B('hv',-1,.45,-3,3.4,1,1.8,_('hipervizör','hypervisor'),{c:'kern',flat:1,hot:o.at==='r',fs:.42}),
    B('vmcs',6.6,0,0,2.6,.9,2,_('kontrol\nyapısı','control\nstructure'),{c:'p5',flat:1,hot:o.save,fs:.38}),
    o.sys&&L('sy',[[-2,1.6,2.8],[.6,1.6,2.8]],{c:'ok',flow:1,th:.09}),
    o.exit&&[L('ex',[[2.6,.9,1.4],[2.6,.9,-2.6],[.9,.9,-3]],{c:'bad',flow:1,th:.1}),T('ext',3,1.5,.2,_('VM exit ~1 µs','VM exit ~1 µs'),{pill:1,c:'bad',fs:.4})],
    o.entry&&[L('en',[[-2.3,.9,-2.6],[-2.3,.9,.6],[.4,.9,2]],{c:'ok',flow:1,th:.1}),T('ent',-2.3,1.4,0,'VM entry',{pill:1,c:'ok',fs:.4})],
    o.save&&L('sv',[[2,.8,-1.6],[5,.8,0]],{c:'p5',flow:1,th:.08})];

  /* 4: iki katmanlı çeviri. Gölge tablo iki tablonun bileşkesi olarak hesaplanır */
  const GT={0:3,1:6,2:5},NT={3:4,5:9,6:2},SH=Object.fromEntries(Object.entries(GT).map(([v,p])=>[v,NT[p]]));
  const walk=(g,h)=>(g+1)*(h+1)-1;
  const mmu=(o={})=>{
    const col=(k,x,title,list,hl)=>[P('p'+k,x,0,3,5.4,title),list.map((n,i)=>B(k+n,x,.45,-1.6+i*1.6,2.2,.5,1.2,_('sayfa ','page ')+n,{c:k==='v'?'usr':k==='g'?'p1':'hw',hot:hl===n,flat:1,fs:.42}))];
    const zi=(list,n)=>-1.6+list.indexOf(n)*1.6,V=[0,1,2],G=[3,5,6],H=[2,4,9];
    return[col('v',-5.4,_('Konuk sanal','Guest virtual'),V,o.v),col('g',0,_('Konuk fiziksel','Guest physical'),G,o.g),col('h',5.4,_('Gerçek fiziksel','Host physical'),H,o.h),
      o.a&&L('a',[[-4.2,.8,zi(V,o.v)],[-1.2,.8,zi(G,GT[o.v])]],{c:'accent',flow:1,th:.09}),
      o.b&&L('b',[[1.2,.8,zi(G,GT[o.v])],[4.2,.8,zi(H,SH[o.v])]],{c:'p5',flow:1,th:.09}),
      o.s&&L('s',[[-4.3,.6,zi(V,o.v)],[-3,.4,4.2],[3,.4,4.2],[4.3,.6,zi(H,SH[o.v])]],{c:'ok',flow:1,th:.09}),
      o.note&&T('nt',0,3.6,-1,o.note,{pill:1,mono:1,c:o.nc||'accent',fs:.44})];
  };

  /* 5: canlı taşıma (ön kopyalama). Turlar ve kesinti süresi hesaplanır */
  const RAM=8,NET=1,DIRTY=.25,LIMIT=.2,R=[];
  {let left=RAM;while(left>LIMIT){const t=left/NET;R.push({send:left,t,dirty:DIRTY*t});left=DIRTY*t}R.push({send:left,t:left/NET,stop:1})}
  const fmt=v=>String(+v.toFixed(3)).replace('.',_(',','.'));
  const mig=(k,o={})=>{
    const dirty=k===0?2:k===1?1:0,last=R.length-1,stopped=k===last,fin=o.fin;
    return[P('pa',-5,0,5.4,4.6,_('Kaynak sunucu','Source host'),{hot:!fin&&!stopped}),P('pb',5,0,5.4,4.6,_('Hedef sunucu','Destination host'),{hot:fin}),
      Array.from({length:8},(_2,i)=>{const x=(i%4)*1.1-1.65,z=Math.floor(i/4)*1.1-1.2,d=i<dirty;
        return[B('s'+i,-5+x,.45,z,.9,fin?.1:.6,.9,'',{c:fin?'idle':d?'bad':'p1',ghost:fin,flat:1}),
          B('d'+i,5+x,.45,z,.9,k<0?.1:.6,.9,'',{c:k<0?'idle':d?'muted':'p1',ghost:k<0,flat:1,hot:fin})]}),
      M('app','run',fin?5:-5,.45,1.6,{c:stopped&&!fin?'bad':'ok',hot:fin||stopped}),T('runt',fin?5:-5,2.5,1.6,stopped&&!fin?_('SM durdu','VM paused'):_('SM çalışıyor','VM running'),{pill:1,c:stopped&&!fin?'bad':'ok',fs:.44}),
      k>=0&&!fin&&L('net',[[-2.1,1,0],[2.1,1,0]],{c:stopped?'bad':'accent',flow:1,th:.11}),
      T('st',0,3.4,0,o.txt||_('bellek 8 GB · ağ 1 GB/s','memory 8 GB · network 1 GB/s'),{pill:1,mono:1,c:stopped&&!fin?'bad':'accent',fs:.46})];
  };
  const rt=i=>_('tur ','round ')+(i+1)+': '+fmt(R[i].send)+' GB → '+fmt(R[i].t)+' s';

  return{id:'sanal-makineler',goal:_('Bir bilgisayarın içinde birden fazla işletim sistemi nasıl çalışır?','How can several operating systems run inside one computer?'),
  steps:[
   {t:_('Hipervizör: iki tip','Hypervisors: two types'),cam:[14,26],body:[
     _('**Sanal makine** (virtual machine), donanımın yazılımla sunulan bir kopyasıdır; içine kendi işletim sistemi kurulur. Bunları yaratıp yalıtan katman **hipervizördür**.','A **virtual machine** is a software-provided copy of the hardware, with its own operating system installed inside. The layer that creates and isolates them is the **hypervisor**.'),
     _('**Tip 1** doğrudan donanım üzerinde çalışır (Xen, ESXi, Hyper-V); sunucularda yaygındır. **Tip 2** bir ana makine işletim sisteminin üzerinde uygulama gibi çalışır (VirtualBox, VMware Workstation).','A **type 1** hypervisor runs directly on the hardware (Xen, ESXi, Hyper-V) and is common on servers. A **type 2** runs as an application on a host operating system (VirtualBox, VMware Workstation).')],
    frames:[F(_('İki sistemin de temeli aynı donanım.','Both systems rest on the same kind of hardware.'),types()),
     F(_('Tip 1: hipervizör donanımın hemen üstündedir.','Type 1: the hypervisor sits right on the hardware.'),types({sel:1,hv:1})),
     F(_('Üzerinde sanal makineler çalışır; her birinin kendi çekirdeği vardır.','Virtual machines run on top, each with its own kernel.'),types({sel:1,v1:1})),
     F(_('Tip 2: önce ana makinenin işletim sistemi gelir.','Type 2: first comes the host operating system.'),types({sel:2,v1:1,h2:1})),
     F(_('Hipervizör onun bir uygulamasıdır; kurması kolay, yol bir kat uzundur.','The hypervisor is one of its applications: easy to install, one layer longer.'),types({sel:2,v1:1,h2:1,v2:1}))]},
   {t:_('Yakala ve taklit et','Trap and emulate'),cam:[18,20],key:2,body:[
     _('Konuk çekirdek gerçekte kullanıcı modunda çalıştırılır. **Yakala ve taklit et** (trap-and-emulate) yönteminde ayrıcalıklı bir komut denediğinde donanım tuzak üretir ve denetim hipervizöre geçer.','The guest kernel really runs in user mode. With **trap-and-emulate**, when it tries a privileged instruction the hardware raises a trap and control passes to the hypervisor.'),
     _('Hipervizör komutun etkisini yalnız o sanal makinenin sanal durumunda uygular. Eski x86’da bazı hassas komutlar tuzak üretmiyordu; bu yüzden ikili çeviri ya da paravirtualization gerekti.','The hypervisor applies the effect just to that VM’s virtual state. On older x86 some sensitive instructions did not trap, so binary translation or paravirtualization was needed.')],
    frames:[F(_('Sıradan komutlar doğrudan işlemcide, tam hızda çalışır.','Ordinary instructions run straight on the CPU at full speed.'),trap({at:0,ins:'add, load'})),
     F(_('Konuk çekirdek kesmeleri kapatmak ister: ayrıcalıklı komut.','The guest kernel wants to disable interrupts: a privileged instruction.'),trap({at:1,ins:'cli'})),
     F(_('Kullanıcı modunda olduğu için donanım tuzak üretir.','Since it is in user mode, the hardware traps.'),trap({at:2,ins:'cli',trap:1})),
     F(_('Hipervizör yalnız sanal bayrağı kapatır; gerçek kesmeler açık kalır.','The hypervisor turns off just the virtual flag; real interrupts stay on.'),trap({at:2,ins:'cli',emu:1,off:1,kx:6,ky:1.6})),
     F(_('Konuğa bir sonraki komuttan devam ettirilir.','The guest is resumed at the next instruction.'),trap({at:1,off:1,ret:1}))]},
   {t:_('Donanım desteği','Hardware support'),cam:[20,40],key:2,body:[
     _('Intel VT-x ve AMD-V işlemciye yeni bir ayrım ekler: **konuk modu** ve **kök modu**. Konuk çekirdek kendi ayrıcalık düzeyinde çalışır, seçilen olaylar ise **VM exit** ile hipervizöre döner.','Intel VT-x and AMD-V add a new split to the CPU: **guest mode** and **root mode**. The guest kernel runs at its own privilege level, while selected events return to the hypervisor through a **VM exit**.'),
     _('Konuğun durumu bellekteki bir kontrol yapısında saklanır. Her çıkış pahalıdır, bu yüzden başarım için çıkış sayısı azaltılır.','The guest state is kept in a control structure in memory. Each exit is costly, so good performance means having fewer of them.')],
    frames:[F(_('Uygulama ve konuk çekirdek konuk modunda çalışır.','The application and the guest kernel both run in guest mode.'),hwv({at:'g',run:0})),
     F(_('Konuk içindeki sistem çağrısı hipervizöre uğramadan yapılır.','A system call inside the guest does not involve the hypervisor.'),hwv({at:'g',run:1,sys:1})),
     F(_('Hassas bir olay VM exit tetikler ve konuğun durumu saklanır.','A sensitive event triggers a VM exit and the guest state is saved.'),hwv({at:'r',exit:1,save:1})),
     F(_('Hipervizör olayı işler, örneğin sanal bir aygıtı taklit eder.','The hypervisor handles the event, for instance by emulating a virtual device.'),hwv({at:'r'})),
     F(_('VM entry ile konuk kaldığı yerden sürer.','A VM entry resumes the guest where it left off.'),hwv({at:'g',run:1,entry:1}))]},
   {t:_('Bellek: gölge ve iç içe tablolar','Memory: shadow and nested tables'),cam:[10,46],key:3,body:[
     _('Konuk, sanal adresi “fiziksel” adrese çevirir; ama o adres de sanaldır. Hipervizör ikinci bir çeviriyle gerçek çerçeveyi bulur.','The guest translates a virtual address to a “physical” one, but that is virtual too. The hypervisor needs a second translation to find the real frame.'),
     _('**Gölge sayfa tablosu** iki çeviriyi yazılımda birleştirir ve konuk tablosu değiştikçe güncellenmelidir. **İç içe sayfa tabloları** (EPT, NPT) ikisini donanıma yürütür: 4+4 düzeyde bir TLB ıskası en kötü '+walk(4,4)+' bellek erişimi ister.','A **shadow page table** merges the two translations in software and must track every guest change. **Nested page tables** (EPT, NPT) let the hardware walk both: with 4+4 levels a TLB miss can cost '+walk(4,4)+' memory accesses.')],
    frames:[F(_('Üç adres uzayı: konuk sanal, konuk fiziksel, gerçek fiziksel.','Three address spaces: guest virtual, guest physical and host physical.'),mmu()),
     F(_('Konuk tablosu: sanal sayfa 2, konuk fiziksel sayfa '+GT[2]+'.','Guest table: virtual page 2 maps to guest physical page '+GT[2]+'.'),mmu({v:2,g:GT[2],a:1})),
     F(_('Hipervizör tablosu: '+GT[2]+' numaralı sayfa gerçekte '+SH[2]+' numaralı çerçevede.','Hypervisor table: page '+GT[2]+' really lives in host frame '+SH[2]+'.'),mmu({v:2,g:GT[2],h:SH[2],a:1,b:1})),
     F(_('Gölge tablo doğrudan 2 → '+SH[2]+' girişini tutar.','The shadow table holds the direct entry 2 → '+SH[2]+'.'),mmu({v:2,h:SH[2],s:1,note:_('gölge: 2 → ','shadow: 2 → ')+SH[2],nc:'ok'})),
     F(_('İç içe tabloda donanım iki tabloyu da kendisi yürür.','With nested tables the hardware walks both tables itself.'),mmu({v:1,g:GT[1],h:SH[1],a:1,b:1,note:'(4+1)×(4+1)−1 = '+walk(4,4)}))]},
   {t:_('Canlı taşıma','Live migration'),cam:[14,40],key:3,body:[
     _('**Canlı taşıma** (live migration), çalışan sanal makineyi başka bir sunucuya aktarır. Ön kopyalamada bellek, makine çalışırken gönderilir; bu sırada değişen (kirli) sayfalar sonraki turda yeniden yollanır.','**Live migration** moves a running virtual machine to another host. In pre-copy, memory is sent while the VM keeps running, and the pages it dirties meanwhile are sent again in the next round.'),
     _('Kalan az olunca makine kısa süre durdurulur. Örnekte kirlenme hızı 0,25 GB/s’dir; bu hız ağdan büyük olsaydı turlar küçülmezdi.','When little is left the VM is paused briefly. In this example pages are dirtied at 0.25 GB/s; if that rate exceeded the network speed, the rounds would never shrink.')],
    frames:[F(_('Sanal makine kaynak sunucuda çalışıyor.','The virtual machine is running on the source host.'),mig(-1)),
     F(_('1. tur: 8 GB, 8 s. Bu sürede 2 GB yeniden kirlenir.','Round 1: 8 GB in 8 s. Meanwhile 2 GB get dirty again.'),mig(0,{txt:rt(0)})),
     F(_('2. tur yalnız 2 GB yollar; 0,5 GB daha kirlenir.','Round 2 sends just 2 GB, and another 0.5 GB get dirty.'),mig(1,{txt:rt(1)})),
     F(_('3. tur: 0,5 GB. Geriye '+fmt(R[2].dirty)+' GB kalır.','Round 3: 0.5 GB, leaving '+fmt(R[2].dirty)+' GB.'),mig(2,{txt:rt(2)})),
     F(_('Makine durdurulur, kalan sayfalar ve işlemci durumu gönderilir.','The VM is paused and the last pages and CPU state are sent.'),mig(R.length-1,{txt:_('kesinti ≈ ','downtime ≈ ')+fmt(R[R.length-1].t)+' s'})),
     F(_('Makine hedefte kaldığı yerden sürer.','The VM carries on at the destination where it stopped.'),mig(R.length-1,{fin:1,txt:_('taşındı','migrated')}))]}],
  quiz:{q:_('Donanım sanallaştırma desteği yokken, kullanıcı modundaki konuk çekirdek ayrıcalıklı bir komut çalıştırırsa ne olur?','Without hardware virtualization support, what happens when a guest kernel in user mode executes a privileged instruction?'),
   a:[_('Komut gerçek donanımda etkili olur','It takes effect on the real hardware'),_('Tuzak oluşur ve hipervizör komutu taklit eder','It traps and the hypervisor emulates it'),_('Sanal makine her zaman çöker','The virtual machine always crashes')],ok:1,
   why:_('Yakala ve taklit et yöntemi tam olarak budur: etki yalnız o makinenin sanal durumunda uygulanır.','This is trap-and-emulate: the effect is applied to that machine’s virtual state alone.')}};
});
