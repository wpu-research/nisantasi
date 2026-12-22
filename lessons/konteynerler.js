lesson(()=>{
  /* 1: ad alanları: tek çekirdek, ayrı görünümler */
  const ns=(o={})=>{
    const box=(k,x,pids,ip,nm)=>[
      P('c'+k,x,0,5,4.4,o.wall?_('Konteyner ','Container ')+k:_('Süreçler','Processes'),{hot:o.sel===k}),
      o.wall&&[B('wb'+k,x,.45,-2.1,5,.9,.15,'',{ghost:1,c:'usr'}),B('wl'+k,x-2.43,.45,0,.15,.9,4,'',{ghost:1,c:'usr'}),B('wr'+k,x+2.43,.45,0,.15,.9,4,'',{ghost:1,c:'usr'})],
      [0,1].map(i=>K('p'+k+i,x-1+i*2,.45,.2,String(o.inside?i+1:pids[i]),{c:'p'+(k==='A'?1:2),rad:.4})),
      o.net&&T('ip'+k,x,2.3,-1,ip,{mono:1,pill:1,c:'p'+(k==='A'?1:2)}),
      o.uts&&T('un'+k,x,3.2,-1,nm,{mono:1,pill:1,c:'accent'})];
    return[box('A',-3.2,[4321,4322],'10.0.0.2','web'),box('B',3.2,[5107,5108],'10.0.0.3','db'),
      B('kern',0,0,4,11.4,.7,1.8,_('tek ortak çekirdek (ana makine)','one shared kernel (host)'),{c:'kern',face:'front',flat:1,hot:o.k,fs:.44}),
      o.host&&T('hp',0,.2,6.1,_('ana makinede: ','on the host: ')+'4321, 4322, 5107, 5108',{mono:1,pill:1,c:'accent'})];
  };

  /* 2: cgroup: bellek sınırı ve CPU kotası. Sayılar hesaplanır */
  const LIM=512,QUOTA=50,PERIOD=100,H=v=>v/160;
  const cg=(mem,o={})=>{
    const over=mem>LIM&&!o.killed;
    return[P('pm',-4.8,0,4,3.4,_('Bellek','Memory')),
      B('use',-4.8,.45,0,2.2,H(o.killed?0:mem)+.05,1.6,'',{c:over?'bad':'p1',flat:1,hot:over,ghost:o.killed}),
      B('lim',-4.8,.45+H(LIM)+.12,-.0,3.2,.08,2.2,'',{c:'bad',flat:1,hot:1,in:1}),
      T('lm',-6.9,.45+H(LIM)+.3,1,_('sınır ','limit ')+LIM+' MB',{pill:1,c:'bad',fs:.4}),
      T('um',-4.8,.45+H(Math.max(LIM,mem))+1,0,(o.killed?0:mem)+' MB',{pill:1,mono:1,c:over?'bad':'accent',fs:.46}),
      P('pc',3,0,9,3.4,_('CPU zamanı','CPU time')),
      [0,1,2].map(i=>[B('run'+i,.0+i*2.7-.1,.45,0,1.25,o.cpu>i?.9:.1,1.6,o.cpu>i?QUOTA+' ms':'',{c:o.cpu>i?'ok':'idle',ghost:!(o.cpu>i),flat:1,fs:.34}),
        B('off'+i,.0+i*2.7+1.2,.45,0,1.25,o.cpu>i?.3:.1,1.6,o.cpu>i?_('bekle','wait'):'',{c:'idle',ghost:!(o.cpu>i),flat:1,fs:.34})]),
      T('cq',3,2.8,0,_('kota ','quota ')+QUOTA+' / '+PERIOD+' ms = '+String(QUOTA/PERIOD).replace('.',_(',','.'))+_(' çekirdek',' core'),{pill:1,c:o.cpu?'ok':'muted',fs:.44}),
      o.killed&&T('oom',-4.8,4.6,0,_('OOM: süreç öldürüldü','OOM: process killed'),{pill:1,c:'bad',fs:.44})];
  };

  /* 3: katmanlı imaj ve birleşik dosya sistemi */
  const SZ=[80,120,30],total=n=>SZ.reduce((a,b)=>a+b,0),TOT=total();
  const layers=(o={})=>{
    const nm=[_('temel dağıtım','base system'),_('kitaplıklar','libraries'),_('uygulama','application')];
    return[P('pi',0,0,6,3.6,_('İmaj (salt okunur katmanlar)','Image (read-only layers)')),
      nm.map((s,i)=>i<o.n&&B('ly'+i,0,.45+i*.75,0,5,.7,2.6,s+' · '+SZ[i]+' MB',{c:['p3','p5','p4'][i],face:'front',flat:1,hot:o.hot===i,fs:.4})),
      o.a&&[B('wa',-4.8,3.4,0,3.8,1,2,o.copy?_('A: yazılabilir\nkonfig (kopya)','A: writable\nconfig (copy)'):_('A: yazılabilir','A: writable'),{c:'usr',face:'front',flat:1,hot:o.sel==='a',fs:.34}),
        L('la',[[-3.2,3.4,.8],[-1.6,2.8,1]],{c:'usr',plain:1,th:.07})],
      o.b&&[B('wb',4.6,3.4,0,3.4,.6,2,_('B: yazılabilir','B: writable'),{c:'p2',face:'front',flat:1,hot:o.sel==='b',fs:.34}),
        L('lb',[[3.2,3.4,.8],[1.6,2.8,1]],{c:'p2',plain:1,th:.07})],
      o.copy===1&&L('cp',[[-2,1.5,1.5],[-4.6,1.5,1.5],[-4.6,3.2,1.2]],{c:'accent',flow:1,th:.09}),
      o.copy&&T('cu',-5.6,1.2,1.5,_('copy-up','copy-up'),{pill:1,c:'accent',fs:.4}),
      o.note&&T('nt',1,5.8,0,o.note,{pill:1,mono:1,c:'ok',fs:.44})];
  };

  /* 4: sanal makine ve konteyner kuleleri */
  const cmp=(o={})=>{
    const app=_('uyg.','app');
    return[P('pv',-4,0,6.6,3.6,_('Sanal makineler','Virtual machines'),{hot:o.sel==='v'}),P('pk',4,0,6.6,3.6,_('Konteynerler','Containers'),{hot:o.sel==='c'}),
      B('hwv',-4,.45,0,6,.5,2.8,_('donanım','hardware'),{c:'hw',face:'front',flat:1,fs:.38}),B('hv',-4,.95,0,6,.6,2.8,_('hipervizör','hypervisor'),{c:'kern',face:'front',flat:1,fs:.38}),
      B('hwc',4,.45,0,6,.5,2.8,_('donanım','hardware'),{c:'hw',face:'front',flat:1,fs:.38}),B('hk',4,.95,0,6,.6,2.8,_('ana makine çekirdeği','host kernel'),{c:'kern',face:'front',flat:1,hot:o.k,fs:.38}),
      [0,1,2].map(i=>{const x=-4+(i-1)*2;return[B('gk'+i,x,1.55,0,1.8,1.1,2.6,_('konuk\nçekirdek','guest\nkernel'),{c:'p5',face:'front',flat:1,hot:o.gk,fs:.34}),
        B('va'+i,x,2.65,0,1.8,.7,2.6,app,{c:'p'+(i+1),face:'front',flat:1,fs:.36}),
        B('ca'+i,4+(i-1)*2,1.55,0,1.8,.7,2.6,app,{c:'p'+(i+1),face:'front',flat:1,fs:.36})]}),
      o.time&&[T('tv',-4,4.3,0,_('açılış: ~10 s','start: ~10 s'),{pill:1,c:'bad',fs:.5}),T('tc',4,3.3,0,_('açılış: ~100 ms','start: ~100 ms'),{pill:1,c:'ok',fs:.5})]];
  };

  /* 5: ortak çekirdek riski ve önlemler */
  const risk=(o={})=>[
    P('pk',0,0,12,7,_('Ana makine','Host')),
    B('kern',0,.45,2.2,10.4,.8,1.6,o.broken?_('çekirdek: açık sömürüldü','kernel: flaw exploited'):_('ortak çekirdek','shared kernel'),{c:o.broken?'bad':'kern',face:'front',flat:1,hot:o.broken,fs:.42}),
    ['A','B','C'].map((k,i)=>{const x=-3.6+i*3.6;return[B('ct'+k,x,.45,-1.6,2.8,o.vm&&i===0?.2:1.3,2,o.vm&&i===0?'':_('konteyner ','container ')+k,{c:i===0?(o.evil?'bad':'usr'):o.broken?'bad':'usr',face:'front',flat:1,hot:i===0&&o.evil,ghost:o.vm&&i===0,fs:.38})]}),
    o.vm&&[B('vmk',-3.6,.65,-1.6,2.8,.5,2,_('konuk çekirdek','guest kernel'),{c:'p5',face:'front',flat:1,hot:1,fs:.34}),B('vmc',-3.6,1.15,-1.6,2.8,1,2,_('konteyner A','container A'),{c:'bad',face:'front',flat:1,fs:.38})],
    o.call&&L('sc',o.filter?[[-4.8,1.2,-.4],[-4.8,1.4,.1]]:[[-3.6,1.2,-.4],[-3.6,1.5,.6],[-3.6,1.3,1.6]],{c:o.filter?'accent':'bad',flow:1,th:.1}),
    o.filter&&B('flt',-3.6,.45,.4,3,1,.3,_('seccomp süzgeci','seccomp filter'),{c:'ok',face:'front',flat:1,hot:1,fs:.34}),
    o.spread&&L('sp',[[-1.6,1.6,2.2],[0,2.6,.2],[0,1.9,-1.4]],{c:'bad',flow:1,th:.1}),
    o.note&&T('nt',o.nx??0,3.6,-1.6,o.note,{pill:1,c:o.nc||'bad',fs:.44})];

  return{id:'konteynerler',goal:_('Ayrı bir işletim sistemi kurmadan süreçler nasıl birbirinden yalıtılır?','How are processes isolated without installing a separate operating system?'),
  steps:[
   {t:_('Ad alanları: ayrı görünüm','Namespaces: a separate view'),cam:[14,42],key:3,body:[
     _('**Konteyner**, ana makinenin çekirdeğini paylaşan yalıtılmış bir süreç grubudur. İçinde ayrı bir çekirdek çalışmaz.','A **container** is an isolated group of processes that shares the host kernel. No separate kernel runs inside it.'),
     _('Linux’ta yalıtımın bir ayağı **ad alanlarıdır** (namespace): süreç numaraları, ağ, bağlama noktaları, makine adı, IPC ve kullanıcı kimlikleri için her gruba ayrı bir görünüm verilir.','On Linux one half of isolation is **namespaces**: each group gets its own view of process IDs, network, mount points, host name, IPC and user IDs.')],
    frames:[F(_('Ana makinede dört sıradan süreç, hepsinin ayrı PID numarası var.','Four ordinary processes on the host, each with its own PID.'),ns()),
     F(_('PID ad alanı: her grup kendi süreçlerini 1’den numaralı görür.','PID namespace: each group sees its own processes numbered from 1.'),ns({wall:1,inside:1,host:1,sel:'A'})),
     F(_('Ağ ad alanı: her konteynerin kendi arayüzü ve adresi vardır.','Network namespace: each container has its own interface and address.'),ns({wall:1,inside:1,net:1})),
     F(_('UTS ve bağlama ad alanları: ayrı makine adı ve dosya ağacı.','UTS and mount namespaces: a separate host name and file tree.'),ns({wall:1,inside:1,net:1,uts:1})),
     F(_('Altta yine tek çekirdek çalışır ve hepsinin sistem çağrılarını karşılar.','Underneath there is still one kernel, serving the system calls of all.'),ns({wall:1,inside:1,net:1,uts:1,k:1,host:1}))]},
   {t:_('cgroup: kaynak sınırı','cgroups: resource limits'),cam:[14,26],key:3,body:[
     _('Ad alanı neyin **görüldüğünü**, **cgroup** (control group) ise ne kadar **kullanılabildiğini** belirler: CPU, bellek, G/Ç hızı, süreç sayısı.','A namespace decides what is **seen**; a **cgroup** (control group) decides how much can be **used**: CPU, memory, I/O rate, number of processes.'),
     _('Örnekte her 100 ms’lik dönemde 50 ms CPU hakkı vardır, yani yarım çekirdek. Bellek sınırı aşılır ve yer açılamazsa çekirdek o gruptan bir süreci öldürür (OOM).','In the example the group may use 50 ms of CPU in every 100 ms period, which is half a core. If it exceeds its memory limit and nothing can be reclaimed, the kernel kills a process in that group (OOM).')],
    frames:[F(_('Konteynere 512 MB bellek sınırı ve yarım çekirdek verilmiş.','The container is given a 512 MB memory limit and half a core.'),cg(200)),
     F(_('CPU: dönemin ilk 50 ms’sinde çalışır, kalanında bekletilir.','CPU: it runs for the first 50 ms of a period and is held back for the rest.'),cg(200,{cpu:1})),
     F(_('Sonraki dönemlerde aynı düzen yinelenir: ortalama 0,5 çekirdek.','Later periods repeat the pattern: 0.5 core on average.'),cg(400,{cpu:3})),
     F(_('Bellek isteği 600 MB olur ve sınırı aşar.','Memory demand reaches 600 MB and breaks the limit.'),cg(600,{cpu:3})),
     F(_('Çekirdek grup içinden bir süreci öldürür; öteki konteynerler etkilenmez.','The kernel kills a process inside the group; other containers are unaffected.'),cg(600,{cpu:3,killed:1}))]},
   {t:_('Katmanlı imaj','Layered images'),cam:[10,28],key:4,body:[
     _('**İmaj**, üst üste konan salt okunur katmanlardır. **Birleşik dosya sistemi** (union file system, örneğin overlayfs) onları tek bir dizin ağacı gibi gösterir ve üste ince bir yazılabilir katman ekler.','An **image** is a stack of read-only layers. A **union file system** (overlayfs, for example) presents them as one directory tree and adds a thin writable layer on top.'),
     _('Alttaki bir dosya değiştirilirken önce üst katmana kopyalanır (**copy-up**); bu, Bölüm 5’teki yazınca kopyala düşüncesidir. Konteyner silinince yazılabilir katman da gider, kalıcı veri ayrı birimde (volume) tutulur.','Changing a lower file first copies it to the top layer (**copy-up**), the copy-on-write idea from Chapter 5. Removing the container removes the writable layer, so lasting data goes in a volume.')],
    frames:[F(_('En altta temel dağıtımın dosyaları durur.','The files of the base system sit at the bottom.'),layers({n:1,hot:0})),
     F(_('Üstüne kitaplık ve uygulama katmanları eklenir: toplam '+TOT+' MB.','Library and application layers go on top: '+TOT+' MB in total.'),layers({n:3,hot:2})),
     F(_('Konteyner başlatılır: üste boş bir yazılabilir katman gelir.','A container starts: an empty writable layer is added on top.'),layers({n:3,a:1,sel:'a'})),
     F(_('İkinci konteyner aynı salt okunur katmanları paylaşır.','A second container shares the same read-only layers.'),layers({n:3,a:1,b:1,sel:'b',note:_('2 konteyner ~','2 containers ~')+TOT+_(' MB (ayrı ayrı ',' MB (not ')+2*TOT+')'})),
     F(_('A bir ayar dosyasını değiştirir: dosya önce A’nın katmanına kopyalanır.','A edits a config file: it is first copied into A’s own layer.'),layers({n:3,a:1,b:1,copy:1,sel:'a',hot:0}))]},
   {t:_('Sanal makine ile karşılaştırma','Compared with virtual machines'),cam:[10,24],key:3,body:[
     _('Sanal makine donanımı sanallaştırır ve her biri kendi çekirdeğini açar. Konteyner işletim sistemini sanallaştırır: çekirdek ortaktır, bu yüzden hafiftir ve hızlı başlar.','A virtual machine virtualizes hardware and each one boots its own kernel. A container virtualizes the operating system: the kernel is shared, so it is light and starts fast.'),
     _('Bedeli de vardır: Linux konteyneri Linux çekirdeği ister ve yalıtım VM’den zayıftır. Süreler büyüklük mertebesidir.','There is a price: a Linux container needs a Linux kernel, and isolation is weaker than with a VM. The times are orders of magnitude.')],
    frames:[F(_('İki yapıda da donanımın üstünde bir paylaştırıcı katman var.','Both designs have a sharing layer above the hardware.'),cmp()),
     F(_('Her sanal makine bir konuk çekirdek taşır: ek bellek ve disk.','Every virtual machine carries a guest kernel: extra memory and disk.'),cmp({sel:'v',gk:1})),
     F(_('Konteynerler doğrudan ana makine çekirdeğine sistem çağrısı yapar.','Containers make system calls straight to the host kernel.'),cmp({sel:'c',k:1})),
     F(_('VM bir işletim sistemi açar; konteyner yalnız bir süreç başlatır.','A VM boots an operating system; a container just starts a process.'),cmp({time:1}))]},
   {t:_('Ortak çekirdek riski','The risk of a shared kernel'),cam:[14,38],key:2,body:[
     _('Bütün konteynerler aynı çekirdeğe güvenir. Çekirdekteki bir açık, **konteynerden kaçışa** yol açıp ana makineyi ve komşuları etkileyebilir.','All containers trust the same kernel. A kernel flaw can allow a **container escape** that affects the host and the neighbours.'),
     _('Önlemler: izinli sistem çağrılarını seccomp ile kısmak, gereksiz yetkileri (capabilities) bırakmak, root olarak çalışmamak ve güvenilmeyen kodu ayrı bir VM içine koymak.','Countermeasures: restrict system calls with seccomp, drop unneeded capabilities, avoid running as root and place untrusted code inside its own VM.')],
    frames:[F(_('Üç konteyner aynı çekirdeğin üzerinde.','Three containers on top of the same kernel.'),risk()),
     F(_('A içindeki kötü kod çekirdeğe özel bir çağrı yapar.','Malicious code in A makes a special call into the kernel.'),risk({evil:1,call:1})),
     F(_('Çekirdekte açık varsa yalıtım tümden aşılır.','If the kernel has a flaw, the isolation is bypassed altogether.'),risk({evil:1,call:1,broken:1,spread:1,note:_('kaçış: komşular açıkta','escape: neighbours exposed'),nx:1.8})),
     F(_('seccomp gereksiz çağrıları baştan reddeder, saldırı yüzeyi daralır.','seccomp rejects unneeded calls up front, shrinking the attack surface.'),risk({evil:1,call:1,filter:1,note:_('çağrı reddedildi','call rejected'),nx:-3.6,nc:'ok'})),
     F(_('Güvenilmeyen iş için araya bir VM sınırı daha konur.','For untrusted work a VM boundary is added in between.'),risk({evil:1,vm:1,note:_('kendi çekirdeği var','has its own kernel'),nx:-3.6,nc:'ok'}))]}],
  quiz:{q:_('Bir konteynerin kullanabileceği belleği sınırlayan Linux mekanizması hangisidir?','Which Linux mechanism limits the memory a container may use?'),
   a:[_('PID ad alanı','The PID namespace'),_('cgroup','cgroups'),_('Birleşik dosya sistemi','The union file system')],ok:1,
   why:_('cgroup kullanım miktarını sınırlar. Ad alanları yalnız neyin görüldüğünü ayırır.','cgroups limit how much is used. Namespaces only separate what is seen.')}};
});
