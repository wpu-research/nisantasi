lesson(()=>{
  const seg=()=>({text:_('metin (kod)','text (code)'),data:_('veri','data'),heap:_('öbek (heap)','heap'),stack:_('yığın (stack)','stack')});

  /* 1: diskteki program, bellekteki süreç, işlemci */
  const load=(o)=>[
    P('pd',-5.2,0,3.4,3.4,_('Disk','Disk')),M('disk','dsk',-5.9,.45,-.4,{hot:o.st===0}),M('doc','prg',-4.2,.45,1,{s:1.2,hot:o.st===1}),T('pl',-3.7,2.1,1.4,_('program','program'),{fs:.42}),
    P('pm',0,0,4.2,3.4,_('Bellek','Memory')),
    ['text','data','heap','stack'].map((k,i)=>o.mem>i&&B('s'+i,0,.45+i*.75,0,3,.7,2,seg()[k],{c:['p3','p5','p2','p4'][i],face:'front',flat:1,hot:o.st===2,fs:.38})),
    !o.mem&&B('slot',0,.45,0,3,.1,2,'',{ghost:1}),
    P('pc',5.4,0,3.4,3.4,_('İşlemci','Processor')),M('cpu','cpu',5.4,.45,0,{label:'CPU',hot:o.st===3}),
    o.st===2&&L('mv',[[-3.3,.6,.6],[-1.8,.6,.4]],{c:'accent',flow:1,th:.09}),
    o.st===3&&L('mv',[[1.8,.6,0],[4,.6,0]],{c:'accent',flow:1,th:.09}),
    o.pc&&T('pct',5.4,2,0,o.pc,{pill:1,mono:1,c:'accent'})];

  /* 2-3-5: bellek kulesi. TOP sabit: yığın oradan aşağı büyür */
  const TOP=7.45;
  const tower=(o={})=>{
    const n=seg(),hh=o.heap??0,sh=o.stack??0,x=o.x??0;
    return[P('pt',x,0,4.4,3,o.title||_('Sürecin belleği','Process memory')),
      o.text!==0&&B('tx',x,.45,0,3.4,1,2,n.text,{c:'p3',face:'front',flat:1,hot:o.hot==='text',fs:.4}),
      o.data!==0&&B('dt',x,1.45,0,3.4,.9,2,n.data,{c:'p5',face:'front',flat:1,hot:o.hot==='data',fs:.4}),
      hh&&B('hp',x,2.35,0,3.4,hh,2,n.heap,{c:'p2',face:'front',flat:1,hot:o.hot==='heap',fs:.4}),
      sh&&B('sk',x,TOP-sh,0,3.4,sh,2,n.stack,{c:'p4',face:'front',flat:1,hot:o.hot==='stack',fs:.4}),
      o.addr&&[T('a0',x-2.8,.8,1,'0',{mono:1,c:'muted'}),T('a1',x-2.8,TOP,1,'max',{mono:1,c:'muted'})]]};
  const grow=(o)=>[tower(o),
    o.up&&L('gu',[[2.3,2.5,.6],[2.3,3.9,.6]],{free:1,c:'accent',flow:1,th:.09}),
    o.dn&&L('gd',[[2.3,7.2,.6],[2.3,5.8,.6]],{free:1,c:'accent',flow:1,th:.09}),
    o.note&&T('nt',4.6,o.ny??4.4,0,o.note,{pill:1,mono:1,c:o.bad?'bad':'accent'})];

  /* 4: aynı programdan iki süreç */
  const two=(o)=>{
    const col=(p,x,v,h)=>[P('p'+p,x,0,4,3,_('Süreç ','Process ')+'P'+p,{hot:h}),
      B('t'+p,x,.45,0,3,.9,2,_('metin (kod)','text (code)'),{c:'p3',face:'front',flat:1,fs:.38}),
      B('d'+p,x,1.35,0,3,.9,2,'x = '+v,{c:'p'+p,face:'front',flat:1,mono:1,hot:h,fs:.42}),
      B('h'+p,x,2.25,0,3,.6,2,_('öbek','heap'),{c:'p'+p,face:'front',flat:1,fs:.34}),
      B('k'+p,x,3.85,0,3,.9,2,_('yığın','stack'),{c:'p'+p,face:'front',flat:1,fs:.38}),
      T('pid'+p,x,5.5,0,'PID '+(p===1?4120:4121),{mono:1,pill:1,c:'p'+p})];
    return[M('doc','prg',0,0,2.6,{s:1.3,hot:o.src}),T('pl',0,2.1,2.6,_('program','program'),{fs:.5}),
      o.a&&col(1,-4,o.x1,o.h===1),o.b&&col(2,4,o.x2,o.h===2),
      o.src&&o.a&&L('c1',[[-.9,.5,2.6],[-3.2,.5,1.7]],{c:'accent',flow:1,th:.09}),
      o.src&&o.b&&L('c2',[[.9,.5,2.6],[3.2,.5,1.7]],{c:'accent',flow:1,th:.09})]};

  /* 5: C programının parçaları nereye gider */
  const where=(k)=>{
    const rows=[['int main()','text',.95,'p3'],['int sayac = 0;','data',1.9,'p5'],['int *d = malloc(40);','heap',2.95,'p2'],['int i;  (main)','stack',6.7,'p4']];
    return[tower({x:3,heap:1.2,stack:1.5,hot:k>=0?rows[k][1]:''}),
      P('src',-4,0,5.4,3,_('Kaynak kod','Source code')),
      rows.map((r,i)=>B('r'+i,-4,.45+(3-i)*1.05,0,4.8,.9,1.6,r[0],{c:r[3],mono:1,flat:1,face:'front',hot:i===k,fs:.4})),
      k>=0&&L('lk',[[-1.6,.9+(3-k)*1.05,.5],[1.3,rows[k][2],.5]],{c:'accent',flow:1,th:.08})]};

  return{id:'surec-nedir',goal:_('Diskteki bir dosya ne zaman süreç olur ve bellekte nasıl görünür?','When does a file on disk become a process, and what does it look like in memory?'),
  steps:[
   {t:_('Program ve süreç','Program and process'),body:[
     _('**Program**, diskte duran edilgen bir dosyadır: komutlar ve başlangıç verisi. Kendi başına hiçbir şey yapmaz.','A **program** is a passive file on disk: instructions and initial data. On its own it does nothing.'),
     _('**Süreç** (process), çalışmakta olan programdır. Belleği, program sayacı, yazmaç değerleri ve açık dosyaları vardır.','A **process** is a program in execution. It has memory, a program counter, register values and open files.')],
    frames:[F(_('Program diskte bir dosya olarak bekliyor.','The program sits on disk as a file.'),load({st:0,mem:0})),
     F(_('Kullanıcı dosyayı çalıştırmak ister.','The user asks to run the file.'),load({st:1,mem:0})),
     F(_('İşletim sistemi dosyayı belleğe yükler ve alanları hazırlar.','The OS loads the file into memory and sets up its regions.'),load({st:2,mem:4})),
     F(_('Program sayacı ilk komutu gösterir. Artık ortada bir süreç var.','The program counter points at the first instruction. Now there is a process.'),load({st:3,mem:4,pc:'PC = main'}))]},
   {t:_('Bellekteki dört bölge','Four regions in memory'),cam:[24,22],body:[
     _('**Metin** bölgesi makine komutlarını, **veri** bölgesi global değişkenleri tutar. İkisinin boyutu program çalışırken değişmez.','The **text** section holds machine instructions and the **data** section holds global variables. Their size stays fixed while the program runs.'),
     _('**Öbek** (heap) çalışırken istenen bellektir. **Yığın** (stack) fonksiyon çağrılarının parametrelerini, yerel değişkenlerini ve dönüş adreslerini tutar.','The **heap** is memory requested at run time. The **stack** holds parameters, local variables and return addresses of function calls.')],
    frames:[F(_('En altta, düşük adreslerde kod durur.','Code sits at the bottom, at low addresses.'),tower({data:0,hot:'text',addr:1})),
     F(_('Hemen üstünde global değişkenler.','Global variables come right above it.'),tower({hot:'data',addr:1})),
     F(_('Sonra öbek. malloc ya da new ile alınan yer buradadır.','Then the heap, where malloc or new get their space.'),tower({heap:1.2,hot:'heap',addr:1})),
     F(_('Yığın en üstten başlar. Aradaki boşluk ikisinin büyüme payıdır.','The stack starts at the top. The gap between them is room for both to grow.'),tower({heap:1.2,stack:1.3,hot:'stack',addr:1}))]},
   {t:_('Öbek yukarı, yığın aşağı','Heap up, stack down'),cam:[24,22],key:2,body:[
     _('Her fonksiyon çağrısı yığına bir çerçeve ekler, dönüşte o çerçeve kalkar. Bu yüzden yığın kendiliğinden büyüyüp küçülür.','Every function call pushes a frame onto the stack, and returning removes it. So the stack grows and shrinks by itself.'),
     _('Öbekteki yer programcı ya da çöp toplayıcı geri verene kadar ayrılmış kalır. Sık hata: free çağırmayı unutup **bellek sızıntısı** yaratmak.','Heap space stays allocated until the programmer or a garbage collector releases it. A common bug is forgetting free and causing a **memory leak**.')],
    frames:[F(_('Başlangıç: yalnız main fonksiyonunun çerçevesi var.','At the start there is only the frame of main.'),grow({heap:.8,stack:.9})),
     F(_('main, f() çağırır: yığın aşağı doğru uzar.','main calls f(), so the stack extends downwards.'),grow({heap:.8,stack:1.8,dn:1,hot:'stack',note:'f()',ny:6.2})),
     F(_('f() içinde malloc: öbek yukarı doğru uzar.','A malloc inside f() extends the heap upwards.'),grow({heap:2,stack:1.8,up:1,hot:'heap',note:'malloc',ny:3.4})),
     F(_('f() döner: çerçevesi kalkar, ama öbekteki yer durur.','f() returns: its frame is gone, but the heap space remains.'),grow({heap:2,stack:.9,note:'return',ny:6.2})),
     F(_('Sonsuz özyineleme yığını sınırına kadar büyütür: yığın taşması.','Endless recursion grows the stack to its limit: stack overflow.'),grow({heap:2,stack:3,dn:1,hot:'stack',note:_('taşma','overflow'),bad:1,ny:4.8}))]},
   {t:_('Bir program, iki süreç','One program, two processes'),cam:[18,24],key:3,body:[
     _('Aynı programı iki kez açarsan iki ayrı süreç oluşur. Her birinin kendi **süreç numarası** (PID), verisi, öbeği ve yığını vardır.','Open the same program twice and you get two processes. Each has its own **process ID** (PID), data, heap and stack.'),
     _('Kod aynı olduğundan işletim sistemi metin bölgesinin fiziksel kopyasını paylaştırabilir. Birinin değişkeni ötekini etkilemez.','The code is identical, so the OS may share one physical copy of the text section. A variable changed in one does not affect the other.')],
    frames:[F(_('Tek bir program dosyası var.','There is a single program file.'),two({})),
     F(_('İlk çalıştırma P1 sürecini oluşturur.','The first run creates process P1.'),two({src:1,a:1,x1:0})),
     F(_('İkinci çalıştırma ayrı bir süreç daha oluşturur: P2.','The second run creates another, separate process: P2.'),two({src:1,a:1,b:1,x1:0,x2:0})),
     F(_('P1 kendi x değişkenini 5 yapar. P2 bunu görmez.','P1 sets its own x to 5. P2 does not see it.'),two({a:1,b:1,x1:5,x2:0,h:1})),
     F(_('P2 de kendi x değişkenini 9 yapar. P1 hâlâ 5 görür.','P2 sets its x to 9. P1 still sees 5.'),two({a:1,b:1,x1:5,x2:9,h:2}))]},
   {t:_('Hangi parça nereye?','Which part goes where?'),cam:[18,22],body:[
     _('Sınav sorularında sık sorulur: kod metne, global değişken veriye, malloc ile alınan 40 bayt öbeğe, yerel değişken yığına gider.','A frequent exam question: code goes to text, a global to data, the 40 bytes from malloc to the heap, a local to the stack.'),
     _('Dikkat: d işaretçisi main içinde tanımlıysa kendisi yığındadır, gösterdiği 40 bayt öbektedir.','Note: if the pointer d is declared inside main, the pointer itself is on the stack and the 40 bytes it points to are on the heap.')],
    frames:[F(_('main fonksiyonunun komutları metin bölgesine gider.','The instructions of main go to the text section.'),where(0)),
     F(_('Fonksiyon dışındaki sayac veri bölgesinde durur.','The global sayac lives in the data section.'),where(1)),
     F(_('malloc ile istenen 40 bayt öbekten verilir.','The 40 bytes requested with malloc come from the heap.'),where(2)),
     F(_('Yerel değişken i yığındaki çerçevede yaşar.','The local variable i lives in a stack frame.'),where(3))]}],
  quiz:{q:_('Aynı programdan iki süreç çalışıyor. Biri global bir değişkeni değiştirirse ötekinde ne olur?','Two processes run the same program. One changes a global variable. What happens in the other?'),
   a:[_('O da yeni değeri görür','It sees the new value too'),_('Değeri değişmez, çünkü veri bölgeleri ayrıdır','Its value is unchanged, because their data sections are separate'),_('İkinci süreç sonlanır','The second process terminates')],ok:1,
   why:_('Her sürecin kendi adres uzayı vardır. Paylaşım için ortak bellek gibi açık bir yöntem gerekir.','Each process has its own address space. Sharing needs an explicit mechanism such as shared memory.')}};
});
