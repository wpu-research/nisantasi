lesson(()=>{
  /* 1: kesmenin akışı. Komut bandı CPU'nun önünde kayar */
  const irq=(o)=>{
    const ins=['load','add','cmp','mov','store','jmp'],pc=o.pc;
    return[P('pcpu',0,0,3.6,3.4,_('İşlemci','Processor')),M('cpu','cpu',0,.45,0,{label:'CPU',hot:o.on==='prog'||o.on==='hnd'}),
      B('belt',-.3,0,3.4,8.2,.2,1.5,'',{c:'dark'}),ins.map((s,i)=>B('in'+i,-3.7+i*1.36,.2,3.4,1.2,.35,1.1,s,{c:'usr',mono:1,hot:o.on==='prog'&&i===pc,dim:i<pc,fs:.34,in:1})),T('bt',-4.4,.9,4.9,_('Kullanıcı programı','User program')),
      P('pd',6.4,0,3,3,'Disk'),M('disk','dsk',6.4,.45,0,{hot:o.on==='disk'}),L('wire',[[4.8,.25,0],[1.9,.25,0]],{c:o.on==='disk'?'bad':'line',flow:o.on==='disk',th:.09,plain:o.on!=='disk'}),
      o.on==='disk'&&T('irq',3.4,1,0,_('kesme 14','IRQ 14'),{c:'bad',pill:1,mono:1}),
      B('vb',0,0,-4,4.6,.2,1.6,'',{c:'dark'}),[12,13,14,15].map((v,i)=>B('v'+v,-1.65+i*1.1,.2,-4,1,.35,1.2,String(v),{c:'p5',mono:1,hot:o.on==='vec'&&v===14,in:1})),T('vt',0,1.3,-4.5,_('Kesme vektörü','Interrupt vector')),
      P('ph',6.4,-4,3,2.6,_('Disk işleyicisi','Disk handler')),M('gear','gr',6.4,.45,-4,{s:1.2,hot:o.on==='hnd'}),
      P('ps',-6.4,0,3,2.6,_('Saklanan durum','Saved state')),B('sv',-6.4,.45,0,1.9,.6,1.5,'PC = 3',{c:'p4',mono:1,ghost:!o.saved,hot:o.on==='sav',fs:.36}),
      o.on==='sav'&&L('mv',[[-1.9,.25,0],[-4.8,.25,0]],{c:'p4',flow:1,th:.09}),o.on==='res'&&L('mv',[[-4.8,.25,0],[-1.9,.25,0]],{c:'p4',flow:1,th:.09}),
      o.on==='vec'&&L('mv2',[[0,.25,-1.8],[0,.25,-3.1]],{c:'p5',flow:1,th:.09}),o.on==='hnd'&&L('mv3',[[2.4,.25,-4],[4.8,.25,-4]],{c:'accent',flow:1,th:.09})]};

  /* 2: vektör tablosu. Kaynak -> numara -> işleyici adresi */
  const SRC=[[_('Zamanlayıcı','Timer'),'clock',12,'0x4000'],[_('Klavye','Keyboard'),'keys',13,'0x4200'],['Disk','disk',14,'0x4800'],[_('Ağ kartı','Network card'),'nic',15,'0x4C00']];
  const vec=(i,ph)=>{
    const z=k=>-4.2+k*2.8;
    return[SRC.map(([nm,kind,n,ad],k)=>[P('s'+k,-5.6,z(k),2.8,2.2),T('sn'+k,-8.6,.5,z(k),nm,{c:k===i?'accent':'ink',fs:.42}),M(kind,'d'+k,-5.6,.45,z(k)-.1,{hot:k===i}),
        B('n'+k,-.4,0,z(k),1.2,.5,1.4,String(n),{c:'p5',mono:1,hot:k===i&&ph>0,fs:.46,flat:1}),
        B('a'+k,1.6,0,z(k),2.4,.5,1.4,ad,{c:'idle',mono:1,hot:k===i&&ph>1,fs:.4,flat:1}),
        B('h'+k,6,0,z(k),3,.8,1.8,_('işleyici\n','handler\n')+n,{c:'kern',hot:k===i&&ph>2,fs:.36,flat:1})]),
      T('th',.8,1.6,-6,_('Vektör: numara → adres','Vector: number → address'),{pill:1}),
      ph>0&&L('w1',[[-4,.3,z(i)],[-1.2,.3,z(i)]],{c:'bad',flow:1,th:.09}),
      ph>2&&L('w2',[[3,.3,z(i)],[4.3,.3,z(i)]],{c:'accent',flow:1,th:.09})]};

  /* 3: maskeleme. Kapı kapalıyken maskelenebilir kesme bekler */
  const mask=(o)=>[
    P('pcpu',4.4,0,3.6,6,_('İşlemci','Processor')),M('cpu','cpu',4.4,.45,0,{label:'CPU',hot:!!o.run}),
    T('cs',4.4,2.3,0,o.say,{pill:1,c:o.bad?'bad':'accent'}),
    B('w1',.6,0,-3,.4,1.6,1.6,'',{c:'hw'}),B('w2',.6,0,0,.4,1.6,1.6,'',{c:'hw'}),B('w3',.6,0,3,.4,1.6,1.6,'',{c:'hw'}),
    B('gm',.6,0,-1.5,.3,o.closed?1.3:.15,1.3,'',{c:o.closed?'bad':'ok',hot:1,flat:1}),B('gn',.6,0,1.5,.3,.15,1.3,'',{c:'ok'}),
    T('tm',.6,2.3,-1.9,o.closed?_('maskelendi','masked'):_('açık','open'),{c:o.closed?'bad':'ok',pill:1}),
    T('tl1',-3.6,.2,-3.1,_('maskelenebilir (disk, klavye)','maskable (disk, keyboard)'),{fs:.36}),
    T('tl2',-3.6,.2,3.3,_('maskelenemez (donanım arızası)','non-maskable (hardware fault)'),{fs:.36}),
    B('lane1',-3,0,-1.5,6.4,.12,1.2,'',{c:'dark'}),B('lane2',-3,0,1.5,6.4,.12,1.2,'',{c:'dark'}),
    o.a!==undefined&&K('ka',o.a,.45,-1.5,'IRQ',{c:'p1'}),o.b!==undefined&&K('kb',o.b,.45,-.9-.6,'IRQ 2',{c:'p2'}),
    o.n!==undefined&&K('kn',o.n,.45,1.5,'NMI',{c:'bad'})];

  /* 4: kesme ve tuzak */
  const trap=(o)=>[
    P('pcpu',0,0,3.6,3.4,_('İşlemci','Processor')),M('cpu','cpu',0,.45,0,{label:'CPU',hot:!!o.k}),
    P('pdev',-6.4,0,3.2,6,_('Aygıtlar','Devices'),{hot:o.src==='dev'}),M('disk','dsk',-6.4,.45,-1.6,{hot:o.src==='dev'}),M('keys','ky',-6.4,.45,1.2,{hot:o.src==='dev'}),
    P('pprog',0,5,8,2.4,_('Çalışan program','Running program'),{hot:o.src==='prog'}),['mov','syscall','div x,0','load *0'].map((s,i)=>B('p'+i,-2.9+i*1.93,.45,5,1.8,.4,1.2,s,{c:'usr',mono:1,hot:o.i===i,fs:.3,flat:1,in:1})),
    P('pkh',6.2,0,3,3,_('Çekirdek işleyicisi','Kernel handler'),{hot:!!o.k}),M('gear','gr',6.2,.45,0,{s:1.3,hot:!!o.k}),
    o.src==='dev'&&L('a1',[[-4.7,.5,0],[-1.9,.5,0]],{c:'bad',flow:1,th:.09}),
    o.src==='prog'&&L('a2',[[-2.9+o.i*1.93,.95,4.2],[0,.95,1.8]],{c:'accent',flow:1,th:.09}),
    o.k&&L('a3',[[1.9,.5,0],[4.6,.5,0]],{c:'accent',flow:1,th:.09}),
    o.tag&&T('tg',0,2.8,0,o.tag,{pill:1,c:o.src==='dev'?'bad':'accent',fs:.42})];

  /* 5: yoklama ve kesme. Üç şerit, hesapla */
  const N=18,DONE=11,HL=2,PERIOD=5;
  const sim=mode=>{const s=[];let seen=false,left=HL;
    for(let t=0;t<N;t++){
      if(seen&&left>0){s.push('h');left--;continue}
      if(!seen&&mode==='busy'){s.push('c');if(t>=DONE)seen=true;continue}
      if(!seen&&mode==='per'&&t%PERIOD===PERIOD-1){s.push('c');if(t>=DONE)seen=true;continue}
      if(!seen&&mode==='int'&&t>=DONE){seen=true;s.push('h');left--;continue}
      s.push('u')}
    return s};
  const R=[sim('busy'),sim('per'),sim('int')];
  const useful=s=>s.filter(x=>x==='u').length,lat=s=>s.indexOf('h')-DONE;
  const RN=[_('sürekli yoklama','busy polling'),_('aralıklı yoklama','periodic polling'),_('kesme','interrupt')];
  const CL={u:'p3',c:'p4',h:'p2'};
  const lanes=(shown,upto,hi=-1)=>[
    [0,1,2].map(r=>{const z=-2.6+r*2.6;return[B('rl'+r,0,0,z,N*.62+.3,.15,1.5,'',{c:'dark'}),T('rn'+r,-8,.5,z,RN[r],{c:hi===r?'accent':'ink'}),
      r<shown&&R[r].slice(0,upto).map((c,i)=>B(`c${r}_${i}`,-5.27+i*.62,.15,z,.58,c==='u'?.4:.8,1.2,c==='u'?'':c==='c'?'?':'!',{c:CL[c],fs:.4,flat:1,in:1}))]}),
    L('dl',[[-5.58+DONE*.62,1.4,-3.8],[-5.58+DONE*.62,1.4,3.8]],{c:'bad',plain:1,th:.05}),T('dt',-5.58+DONE*.62,2.1,-3.8,_('aygıt hazır','device ready'),{c:'bad',pill:1}),
    T('lg',0,.3,4.4,_('alçak: iş · ?: yoklama · !: işleyici','low: work · ?: poll · !: handler'),{c:'muted',pill:1})];

  return{id:'kesmeler',goal:_('İşlemci, aygıtların ve programların “bana bak” dediğini nasıl anlar?','How does the CPU learn that a device or a program needs attention?'),steps:[
   {t:_('Kesmenin akışı','The path of an interrupt'),key:4,body:[
     _('Disk işini bitirdiğinde donanım işlemciye bir **kesme** (interrupt) gönderir. İşlemci, çalışan komutu bitirince durur, kaldığı yeri saklar ve işleyiciye atlar.','When the disk finishes, the hardware sends the CPU an **interrupt**. The CPU completes the current instruction, saves its place and jumps to the handler.'),
     _('**Kesme işleyicisi** (interrupt handler) çekirdek içindeki kısa bir koddur. Bitince saklanan durum geri yüklenir ve program hiçbir şey fark etmeden sürer.','The **interrupt handler** is a short piece of kernel code. When it ends, the saved state is restored and the program carries on without noticing.')],
    frames:[F(_('Program komut komut ilerliyor, disk arka planda okuyor.','The program runs instruction by instruction while the disk reads in the background.'),irq({on:'prog',pc:2})),
     F(_('Disk bitirdi: kesme hattına sinyal verir.','The disk is done and raises the interrupt line.'),irq({on:'disk',pc:3})),
     F(_('Durum saklanır: program sayacı (PC) ve yazmaçlar.','State is saved: the program counter (PC) and registers.'),irq({on:'sav',pc:3,saved:1})),
     F(_('14 numara için vektöre bakılır.','The CPU looks up number 14 in the vector.'),irq({on:'vec',pc:3,saved:1})),
     F(_('Disk işleyicisi çalışır ve veriyi teslim alır.','The disk handler runs and takes delivery of the data.'),irq({on:'hnd',pc:3,saved:1})),
     F(_('Durum geri yüklenir, program kaldığı komuttan sürer.','The state is restored and the program resumes where it left off.'),irq({on:'res',pc:3,saved:1}))]},
   {t:_('Kesme vektörü','The interrupt vector'),cam:[0,52],key:3,body:[
     _('Her kesme kaynağının bir numarası vardır. **Kesme vektörü** (interrupt vector), numarayı ilgili işleyicinin adresine çeviren bir tablodur.','Each interrupt source has a number. The **interrupt vector** is a table that turns that number into the address of the matching handler.'),
     _('Tabloya doğrudan numarayla erişildiği için işlemci aygıtları tek tek sormaz. Numaralar ve adresler burada örnektir.','The table is indexed directly by the number, so the CPU need not ask the devices one by one. Numbers and addresses here are examples.')],
    frames:[F(_('Dört kaynak, dört numara, dört işleyici.','Four sources, four numbers, four handlers.'),vec(0,0)),
     F(_('Klavyede bir tuşa basıldı: 13 numaralı kesme.','A key is pressed: interrupt number 13.'),vec(1,1)),
     F(_('Tablonun 13. girişi işleyicinin adresini verir.','Entry 13 of the table gives the handler’s address.'),vec(1,2)),
     F(_('İşlemci o adrese atlar ve klavye işleyicisi çalışır.','The CPU jumps to that address and the keyboard handler runs.'),vec(1,3)),
     F(_('Zamanlayıcı kesmesi aynı yolla kendi işleyicisine gider.','A timer interrupt reaches its own handler the same way.'),vec(0,3))]},
   {t:_('Maskeleme ve öncelik','Masking and priority'),cam:[8,48],key:2,body:[
     _('Çekirdek kritik bir veriyi güncellerken bazı kesmeleri geçici olarak kapatabilir. Bunlar **maskelenebilir** (maskable) kesmelerdir; kaybolmaz, bekler.','While updating critical data, the kernel can switch some interrupts off for a while. These are **maskable** interrupts; they are not lost, they wait.'),
     _('**Maskelenemez** kesme (NMI), bellek hatası gibi ertelenemeyecek olaylar içindir. Kesmelerin önceliği de vardır: acil olan, az acil olanın işleyicisini kesebilir.','A **non-maskable** interrupt (NMI) is for events that cannot wait, such as memory errors. Interrupts also have priorities: an urgent one can preempt a less urgent handler.')],
    frames:[F(_('Normalde kapı açık: disk kesmesi işlemciye yol alır.','Normally the gate is open: a disk interrupt heads for the CPU.'),mask({a:-4.5,say:_('normal çalışma','normal work')})),
     F(_('Çekirdek kritik bölüme girer ve kesmeleri maskeler.','The kernel enters a critical section and masks interrupts.'),mask({a:-3,closed:1,run:1,say:_('kritik bölüm','critical section')})),
     F(_('Maskelenen kesmeler kapıda bekler.','Masked interrupts wait at the gate.'),mask({a:-.3,b:-1.3,closed:1,run:1,say:_('kritik bölüm','critical section')})),
     F(_('NMI maskeye takılmaz; hemen işlemciye ulaşır.','An NMI ignores the mask and reaches the CPU at once.'),mask({a:-.3,b:-1.3,n:2.6,closed:1,run:1,bad:1,say:_('NMI işleniyor','handling NMI')})),
     F(_('Maske kalkar, bekleyen kesmeler öncelik sırasıyla işlenir.','The mask is lifted and pending interrupts are served by priority.'),mask({a:2.6,b:-.3,run:1,say:_('kesme işleniyor','handling IRQ')}))]},
   {t:_('Kesme mi, tuzak mı?','Interrupt or trap?'),key:4,body:[
     _('**Donanım kesmesi** aygıttan gelir ve programla **eşzamansız**dır: hangi komutta geleceği bilinmez.','A **hardware interrupt** comes from a device and is **asynchronous**: nobody knows at which instruction it will arrive.'),
     _('**Tuzak** (trap) ya da **istisna** (exception), çalışan komutun kendisinden doğar; bu yüzden **eşzamanlı**dır. Sistem çağrısı bilerek yapılır, sıfıra bölme ve geçersiz adres hatadır.','A **trap** or **exception** is raised by the running instruction itself, so it is **synchronous**. A system call is deliberate; divide by zero and an invalid address are errors.')],
    frames:[F(_('Aygıt kesmesi dışarıdan gelir; programdan bağımsızdır.','A device interrupt comes from outside, independent of the program.'),trap({src:'dev',tag:_('kesme: eşzamansız','interrupt: asynchronous')})),
     F(_('İşlemci çekirdek işleyicisine geçer.','The CPU transfers to the kernel handler.'),trap({src:'dev',k:1,tag:_('kesme: eşzamansız','interrupt: asynchronous')})),
     F(_('Program sistem çağrısı komutunu çalıştırır: bilerek tuzak.','The program executes a system call instruction: a deliberate trap.'),trap({src:'prog',i:1,k:1,tag:_('tuzak: sistem çağrısı','trap: system call')})),
     F(_('Sıfıra bölme: istisna. Çekirdek genellikle süreci sonlandırır.','Divide by zero raises an exception. The kernel usually ends the process.'),trap({src:'prog',i:2,k:1,tag:_('istisna: sıfıra bölme','exception: divide by zero')})),
     F(_('Geçersiz adres de istisnadır; yine aynı komutta yakalanır.','An invalid address is also an exception, caught at that very instruction.'),trap({src:'prog',i:3,k:1,tag:_('istisna: geçersiz adres','exception: invalid address')}))]},
   {t:_('Yoklama ile karşılaştırma','Compared with polling'),cam:[0,56],body:[
     _('**Yoklama** (polling), işlemcinin aygıta tekrar tekrar “bitti mi?” diye sormasıdır. Sık sorarsa zaman harcar, seyrek sorarsa geç fark eder.','**Polling** means the CPU repeatedly asks the device “done yet?”. Asking often wastes time; asking rarely means noticing late.'),
     _('Kesmede işlemci işine devam eder. Ama her kesmenin de maliyeti vardır: çok hızlı aygıtlarda yoklama daha ucuz olabilir.','With interrupts the CPU keeps working. Each interrupt has a cost too, so for very fast devices polling can be cheaper.')],
    frames:[F(_('Aygıt '+DONE+'. birimde hazır olacak. İşlemci ne yapıyor?','The device will be ready at unit '+DONE+'. What is the CPU doing?'),lanes(0,0)),
     F(_('Sürekli yoklama: hemen fark eder ama beklerken iş yapamaz.','Busy polling notices at once but does no work while waiting.'),lanes(1,N,0)),
     F(_(PERIOD+' birimde bir sormak daha çok iş bırakır, ama '+lat(R[1])+' birim geç kalır.','Asking every '+PERIOD+' units leaves more time for work but is '+lat(R[1])+' units late.'),lanes(2,N,1)),
     F(_('Kesme: hazır olana kadar iş yapılır, işleyici hemen çalışır.','Interrupt: work continues until the device is ready, then the handler runs.'),lanes(3,N,2)),
     F(_(N+' birimde yararlı iş: '+useful(R[0])+', '+useful(R[1])+' ve '+useful(R[2])+' birim.','Useful work in '+N+' units: '+useful(R[0])+', '+useful(R[1])+' and '+useful(R[2])+'.'),lanes(3,N))]}],
  quiz:{q:_('Aşağıdakilerden hangisi çalışan komutla eşzamanlıdır?','Which of these is synchronous with the running instruction?'),
   a:[_('Diskin okumayı bitirmesi','The disk finishing a read'),_('Sıfıra bölme hatası','A divide-by-zero error'),_('Klavyede tuşa basılması','A key press')],ok:1,
   why:_('Sıfıra bölme komutun kendisinden doğar. Disk ve klavye olayları programdan bağımsız, herhangi bir anda gelir.','Divide by zero is raised by the instruction itself. Disk and keyboard events arrive at any moment, independent of the program.')}};
});
