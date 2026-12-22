lesson(()=>{
  /* 1: write() yolu */
  const AT=[[-5.4,4],[-1.6,4],[0,0],[-3.6,-3.6],[1.2,-3.6],[6,-3.6]];
  const path=(i,o={})=>{
    const p=o.from===undefined?null:AT[o.from],q=AT[i];
    return[P('U',-2,4,11,3,_('Kullanıcı modu','User mode')),P('Kp',1,-3.6,15,3.4,_('Çekirdek modu','Kernel mode'),{hot:i>2}),
      B('w1',-4.6,0,0,6.2,.5,.4,'',{c:'hw'}),B('w2',4.6,0,0,6.2,.5,.4,'',{c:'hw'}),
      B('gt',0,0,0,2.4,.3,1,_('tuzak','trap'),{c:'gold',hot:i===2,flat:1,fs:.4}),
      B('app',-5.4,.45,4,2.6,.8,1.6,'write()',{c:'usr',mono:1,hot:i===0,fs:.46,flat:1,in:1}),
      B('lib',-1.6,.45,4,2.8,.8,1.6,_('C kütüphanesi\n(libc)','C library\n(libc)'),{c:'p5',hot:i===1,fs:.36,flat:1,in:1}),
      B('tbl',-3.6,.45,-3.6,2.8,.8,1.8,_('çağrı tablosu\n1: sys_write','syscall table\n1: sys_write'),{c:'p4',face:'front',hot:i===3,fs:.34,flat:1,in:1}),
      B('fn',1.2,.45,-3.6,2.8,.8,1.8,'sys_write',{c:'kern',mono:1,hot:i===4,fs:.42,flat:1,in:1}),
      M('screen','scr',6,.45,-3.6,{hot:i===5}),
      p&&L('mv',[[p[0],1.5,p[1]],[q[0],1.5,q[1]]],{c:o.back?'ok':'accent',flow:1,th:.08}),
      K('tk',q[0],1.9,q[1],''),
      o.reg&&T('rg',5.6,1.4,3,o.reg,{pill:1,mono:1,fs:.38}),o.say&&T('say',-5.4,2.6,0,o.say,{pill:1,c:'accent',fs:.4})]};

  /* 2: tablo. Numara dizine dönüşür */
  const SC=['read','write','open','close'];
  const table=(n,o={})=>[
    B('reg',-6,0,0,2.2,1,2,String(n),{c:'p4',mono:1,hot:o.ph===0,fs:.9,flat:1}),T('rl',-6,2.4,0,_('çağrı numarası','call number'),{fs:.36}),
    SC.map((s,i)=>[B('n'+i,-2,0,-3+i*2,1,.5,1.4,String(i),{c:'p5',mono:1,hot:o.ph>0&&n===i,fs:.46,flat:1}),B('e'+i,0,0,-3+i*2,2.6,.5,1.4,'sys_'+s,{c:'idle',mono:1,hot:o.ph>0&&n===i,fs:.4,flat:1}),
      B('f'+i,5,0,-3+i*2,2.4,.8,1.4,s+'()',{c:'kern',mono:1,hot:o.ph>1&&n===i,fs:.4,flat:1})]),
    T('th',-1,1.6,-4.4,_('sistem çağrısı tablosu','system call table'),{pill:1}),
    o.ph>0&&n<4&&L('a',[[-4.8,.4,0],[-2.7,.4,-3+n*2]],{c:'accent',flow:1,th:.08}),
    o.ph>1&&n<4&&L('b',[[1.4,.4,-3+n*2],[3.7,.4,-3+n*2]],{c:'accent',flow:1,th:.08}),
    o.bad&&T('no',-4.4,1.4,2.8,_('tabloda yok: hata','not in table: error'),{pill:1,c:'bad'})];

  /* 3: parametre geçirme */
  const par=(way,ph)=>{
    const V=['fd = 1','buf','n = 5'];
    const pos=i=>way==='reg'?[-1.2,.75,-1.6+i*1.6]:way==='blk'?[2.4,.45+i*.65,0]:[-1.2,.45+i*.65,0];
    return[P('pa',-4.8,0,3,4.6,_('Program','Program'),{hot:ph===0}),M('app','ap',-4.8,.45,-1.4,{s:1.3}),
      P('pr',-1.2,0,3,5.4,way==='stk'?_('Yığın','Stack'):_('Yazmaçlar','Registers')),
      way!=='stk'&&[0,1,2].map(i=>B('r'+i,-1.2,.45,-1.6+i*1.6,2.6,.25,1.3,'R'+(i+1),{c:'hw',ghost:!(way==='reg'&&ph>0)&&!(way==='blk'&&ph>1&&i===0),fs:.4,mono:1,flat:1,in:1})),
      P('pm',2.4,0,3,4.6,_('Bellek','Memory')),
      P('pk',6,0,3,4.6,_('Çekirdek','Kernel'),{hot:ph===3}),M('gear','gr',6,.45,0,{s:1.6,hot:ph===3}),
      V.map((s,i)=>{const at=ph===0?[-4.8,.45+i*.65,1]:pos(i);return B('v'+i,at[0],at[1],at[2],2.2,.6,1.1,s,{c:['p1','p2','p3'][i],face:way==='reg'&&ph>0?'top':'front',mono:1,fs:.42,flat:1,in:1})}),
      way==='blk'&&ph>1&&B('ptr',-1.2,.75,-1.6,2.2,.45,1.1,'0x9000',{c:'p4',mono:1,hot:1,fs:.4,flat:1,in:1}),
      way==='blk'&&ph>1&&L('pt',[[0,1,-1.6],[1.2,1,-.4]],{c:'p4',flow:1,th:.08}),
      ph===3&&L('rd',[[way==='blk'?3.6:.4,1,1],[4.8,1,.6]],{c:'accent',flow:1,th:.09})]};

  /* 4: tamponlama. 8 yazdırma, 4 baytlık; tampon 16 bayt. Hesaplanır */
  const PR=8,LEN=4,CAP=16;
  const buf=n=>{let used=0,calls=0;for(let i=0;i<n;i++){used+=LEN;if(used>=CAP){calls++;used=0}}return{used,calls}};
  const api=(n,o={})=>{
    const b=o.raw?{used:0,calls:n}:buf(n);if(o.flush&&b.used){b.calls++;b.used=0}
    return[P('pa',-6,0,3.6,3,_('Program','Program')),M('app','ap',-6,.45,0,{s:1.4,hot:o.on===0}),
      P('pl',0,0,6.4,3,o.raw?_('doğrudan write()','direct write()'):_('libc tamponu (16 bayt)','libc buffer (16 bytes)'),{hot:o.on===1}),
      [0,1,2,3].map(i=>B('s'+i,-2.1+i*1.4,.45,0,1.3,.2,1.6,'',{c:'hw',ghost:1,in:1})),
      !o.raw&&Array.from({length:b.used/LEN},(_u,i)=>B('d'+i,-2.1+i*1.4,.65,0,1.2,.7,1.4,'4 B',{c:'p3',fs:.36,flat:1,in:1})),
      P('pk',6.4,0,3.4,3,_('Çekirdek','Kernel'),{hot:o.on===2}),M('gear','gr',6.4,.45,0,{s:1.5,hot:o.on===2}),
      B('cnt',6.4,0,3.6,3.2,.8,1.6,'write × '+b.calls,{c:o.raw?'bad':'ok',mono:1,fs:.44,flat:1,hot:o.on===2}),
      T('pc',-6,3,0,'printf × '+n,{pill:1,mono:1}),
      o.on===0&&L('a',[[-4.1,.8,0],[-3.3,.8,0]],{c:'accent',flow:1,th:.1}),
      o.on===2&&L('b',[[3.3,.8,0],[4.6,.8,0]],{c:'accent',flow:1,th:.1})]};

  /* 5: maliyet. 4096 baytı farklı parça boylarıyla okumak */
  const SIZE=4096,SZ=[1,64,4096],NS=100;
  const calls=s=>Math.ceil(SIZE/s),dec=x=>x.toFixed(1).replace('.',_(',','.')),ms=s=>{const t=calls(s)*NS;return t>=1e5?dec(t/1e6)+' ms':t>=1000?dec(t/1000)+' µs':t+' ns'};
  const cost=(n,o={})=>[
    B('ref',-6,0,0,2.2,.3,2,_('işlev\nçağrısı','function\ncall'),{c:'usr',fs:.4,flat:1,hot:n===0}),T('rt',-6,1.2,0,'~1 ns',{mono:1}),
    SZ.map((s,i)=>{const show=n>i,h=show?.3+Math.log2(calls(s))*.3:.2,x=-2.4+i*3.6;return[B('t'+i,x,0,0,2.2,h,2,show?String(calls(s)):'',{c:['bad','p4','ok'][i],hot:n===i+1,ghost:!show,fs:.5,mono:1,flat:1}),
      T('l'+i,x,.3,2.2,s+_(' baytlık',' B chunks'),{fs:.36}),show&&T('m'+i,x,h+.8,0,'≈ '+ms(s),{mono:1,c:n===i+1?'accent':'muted'})]}),
    T('hd',1.2,6.8,0,_(SIZE+' bayt okumak: çağrı sayısı','Reading '+SIZE+' bytes: number of calls'),{pill:1})];

  return{id:'sistem-cagrilari',goal:_('Program, çekirdekten bir işi nasıl ister ve sonucu nasıl geri alır?','How does a program ask the kernel to do something and get the result back?'),steps:[
   {t:_('write() yolculuğu','The journey of write()'),cam:[16,44],key:3,body:[
     _('**Sistem çağrısı** (system call), programın çekirdekten hizmet istediği denetimli giriştir. Ekrana yazmak bile write gibi bir çağrıyla olur.','A **system call** is the controlled entry through which a program asks the kernel for a service. Even printing to the screen goes through a call such as write.'),
     _('Kütüphane işlevi çağrı numarasını ve parametreleri yazmaçlara koyar, tuzak komutunu çalıştırır. Çekirdek işi bitirince sonuç yine bir yazmaçla döner.','The library function puts the call number and parameters in registers and runs the trap instruction. When the kernel is done, the result comes back in a register.')],
    frames:[F(_('Program write(1, "hello", 5) çağırır.','The program calls write(1, "hello", 5).'),path(0,{say:'fd = 1, n = 5'})),
     F(_('libc numarayı ve parametreleri yazmaçlara yerleştirir.','libc places the number and parameters in registers.'),path(1,{from:0,reg:_('no = 1 · fd = 1 · buf · n = 5','nr = 1 · fd = 1 · buf · n = 5')})),
     F(_('Tuzak komutu: mod biti 0 olur, denetim çekirdeğe geçer.','The trap instruction sets the mode bit to 0 and control enters the kernel.'),path(2,{from:1,say:_('bit 1 → 0','bit 1 → 0')})),
     F(_('Çekirdek numarayı tabloda arar.','The kernel looks the number up in its table.'),path(3,{from:2,say:'1'})),
     F(_('sys_write parametreleri denetler, veriyi sürücüyle ekrana yollar.','sys_write checks the parameters and sends the data to the screen via the driver.'),path(5,{from:4})),
     F(_('Dönüş: bit 1 olur, program yazılan bayt sayısını (5) alır.','On return the bit is 1 again and the program receives the byte count, 5.'),path(0,{from:4,back:1,say:_('sonuç = 5','result = 5')}))]},
   {t:_('Sistem çağrısı tablosu','The system call table'),cam:[14,46],key:2,body:[
     _('Her çağrının bir numarası vardır. Çekirdek numarayı **sistem çağrısı tablosuna** dizin yaparak çalıştıracağı işlevi bulur.','Every call has a number. The kernel uses it as an index into the **system call table** to find the function to run.'),
     _('Program çekirdek içinde istediği adrese atlayamaz, yalnız tablodaki işlerden birini isteyebilir. Numaralar Linux x86-64’ten örnektir.','A program cannot jump to any address it likes inside the kernel; it can only ask for an entry in the table. The numbers follow Linux x86-64.')],
    frames:[F(_('Yazmaçta 1 numarası bekliyor.','The number 1 is waiting in a register.'),table(1,{ph:0})),
     F(_('Numara tablonun 1. girişini seçer.','The number selects entry 1 of the table.'),table(1,{ph:1})),
     F(_('Girişteki işlev çalışır: write.','The function in that entry runs: write.'),table(1,{ph:2})),
     F(_('Başka numara, başka iş: 0 ile read çalışır.','A different number means a different job: 0 runs read.'),table(0,{ph:2})),
     F(_('Geçersiz numara çalıştırılmaz; programa hata döner.','An invalid number is not executed; the program gets an error.'),table(999,{ph:1,bad:1}))]},
   {t:_('Parametre geçirme','Passing parameters'),cam:[10,36],key:2,body:[
     _('En hızlı yol parametreleri **yazmaçlara** koymaktır; ama yazmaç sayısı sınırlıdır. Çok veri için bellekte bir **blok** hazırlanır ve yalnız adresi yazmaçla verilir.','The fastest way is to put parameters in **registers**, but there are only a few. For more data a **block** is prepared in memory and just its address is passed in a register.'),
     _('Üçüncü yol, parametreleri **yığına** (stack) itmek ve çekirdeğin oradan almasıdır. Her durumda çekirdek gelen değerleri ve adresleri denetlemek zorundadır.','The third way is to push parameters onto the **stack** for the kernel to pop. In every case the kernel must validate the values and addresses it receives.')],
    frames:[F(_('Program üç parametre hazırlar: dosya, tampon adresi, uzunluk.','The program prepares three parameters: file, buffer address and length.'),par('reg',0)),
     F(_('Yol 1: her parametre bir yazmaca.','Way 1: one register per parameter.'),par('reg',1)),
     F(_('Yol 2: değerler bellekte blok olur, yazmaçta yalnız adresi vardır.','Way 2: the values form a block in memory and a register holds its address.'),par('blk',2)),
     F(_('Çekirdek adresi izleyip bloğu okur.','The kernel follows the address and reads the block.'),par('blk',3)),
     F(_('Yol 3: parametreler sırayla yığına itilir.','Way 3: the parameters are pushed onto the stack in turn.'),par('stk',1)),
     F(_('Çekirdek yığındaki değerleri alır.','The kernel takes the values from the stack.'),par('stk',3))]},
   {t:_('API ile sistem çağrısı aynı şey değil','An API is not a system call'),cam:[12,42],key:3,body:[
     _('Programcı çoğunlukla bir **API** kullanır: C kütüphanesi, POSIX, Windows API. Bir API işlevi hiç, bir ya da birkaç sistem çağrısı yapabilir.','Programmers mostly use an **API**: the C library, POSIX, the Windows API. One API function may make zero, one or several system calls.'),
     _('strlen hiç çekirdeğe girmez. printf ise çıktıyı tamponda biriktirip seyrek write yapar; terminalde genellikle satır sonunda boşaltır.','strlen never enters the kernel. printf collects output in a buffer and calls write rarely; on a terminal it usually flushes at the end of a line.')],
    frames:[F(_('Tampon olmasaydı her printf bir write olurdu.','Without a buffer every printf would become a write.'),api(PR,{raw:1,on:2})),
     F(_('Tamponlu: ilk printf yalnız belleğe yazar.','Buffered: the first printf only writes to memory.'),api(1,{on:0})),
     F(_('Tampon dolmak üzere; hâlâ sistem çağrısı yok.','The buffer is nearly full, still with no system call.'),api(3,{on:0})),
     F(_('Tampon dolunca tek write ile boşaltılır.','When the buffer fills, one write empties it.'),api(4,{on:2})),
     F(_(PR+' printf, '+buf(PR).calls+' write. Tamponsuz olsa '+PR+' olurdu.',PR+' printf calls, '+buf(PR).calls+' writes. Unbuffered it would be '+PR+'.'),api(PR,{on:2}))]},
   {t:_('Maliyet','The cost'),cam:[18,26],body:[
     _('Sistem çağrısı mod geçişi, denetim ve dönüş ister. Büyüklük olarak bir işlev çağrısı ~1 ns, sistem çağrısı ~100 ns mertebesindedir; donanıma göre değişir.','A system call needs a mode switch, checks and a return. In order of magnitude a function call is ~1 ns and a system call ~100 ns, depending on the hardware.'),
     _('Bu yüzden veri büyük parçalarla okunur. Sayılar yalnız geçiş yükünü gösterir: parça sayısı × ~'+NS+' ns.','That is why data is read in large chunks. The figures show only the entry overhead: number of chunks × ~'+NS+' ns.')],
    frames:[F(_('İşlev çağrısı ucuzdur: mod değişmez.','A function call is cheap: the mode does not change.'),cost(0)),
     F(_('Bayt bayt okumak: '+calls(1)+' çağrı, yaklaşık '+ms(1)+' yük.','Reading byte by byte: '+calls(1)+' calls, about '+ms(1)+' of overhead.'),cost(1)),
     F(_('64 baytlık parçalar: '+calls(64)+' çağrı.','64-byte chunks: '+calls(64)+' calls.'),cost(2)),
     F(_('Tek seferde '+SIZE+' bayt: bir çağrı.','All '+SIZE+' bytes at once: a single call.'),cost(3))]}],
  quiz:{q:_('Yazmaçlara sığmayacak kadar çok parametre nasıl geçirilir?','How are parameters passed when they do not fit in the registers?'),
   a:[_('Mod biti içinde','Inside the mode bit'),_('Bellekteki bir bloğa konur, bloğun adresi yazmaçla verilir','They go in a memory block whose address is passed in a register'),_('Kesme vektörüne yazılır','They are written into the interrupt vector')],ok:1,
   why:_('Yazmaç sayısı sınırlıdır. Blok yöntemiyle tek bir adres, istenen uzunlukta veriyi gösterebilir.','Registers are few. With the block method a single address can point to as much data as needed.')}};
});
