lesson(()=>{
  const BAS=60, SON=199, KUYRUK=[95,22,141,51,172,10,66,118];
  /* algoritmalar: kafanın uğradığı silindirlerin sırası (başlangıç hariç) */
  const artan=[...KUYRUK].sort((a,b)=>a-b), ust=artan.filter(c=>c>=BAS), alt=artan.filter(c=>c<BAS), ters=[...alt].reverse();
  const sstf=()=>{const k=[...KUYRUK],y=[];let p=BAS;while(k.length){let i=0;k.forEach((c,j)=>{if(Math.abs(c-p)<Math.abs(k[i]-p))i=j});p=k.splice(i,1)[0];y.push(p)}return y};
  const YOL={FCFS:KUYRUK,SSTF:sstf(),SCAN:[...ust,SON,...ters],LOOK:[...ust,...ters],'C-SCAN':[...ust,SON,0,...alt],'C-LOOK':[...ust,...alt]};
  const gez=(y,n=y.length)=>y.slice(0,n).reduce((s,c,i)=>s+Math.abs(c-(i?y[i-1]:BAS)),0);
  const TOP=Object.fromEntries(Object.entries(YOL).map(([k,y])=>[k,gez(y)]));
  const X=c=>-6+12*c/SON, Z=i=>-2.6+i*.72;

  /* 1: ray üzerinde kafa, zeminde hareket izi */
  const ray=(alg,n)=>{
    const y=YOL[alg],goz=y.slice(0,n),kafa=n?y[n-1]:BAS,pts=[BAS,...goz];
    const donus=alg.startsWith('C-')?y.findIndex((c,i)=>i&&c<y[i-1]):-1;
    const iz=(id,a,b,c='accent')=>b>a&&L(id,pts.slice(a,b+1).map((v,i)=>[X(v),.15,Z(a+i)]),{c,th:.07});
    return[KUYRUK.map((c,i)=>{const bitti=goz.includes(c);return B('k'+i,-5.3+i*1.5,0,-6.4,1.3,.5,1.3,String(c),{c:bitti?'ok':'p4',hot:kafa===c&&n>0,dim:bitti&&kafa!==c,flat:1,mono:1,fs:.5})}),
      T('qt',-7.4,.6,-6.4,_('kuyruk','queue'),{pill:1,fs:.42}),
      B('rail',0,0,-4.4,12.8,.2,.5,'',{c:'dark'}),
      B('head',X(kafa),.55,-4.4,.5,.6,.9,'',{c:'accent',hot:1,flat:1}),T('hv',X(kafa),1.9,-4.4,_('kafa ','head ')+kafa,{pill:1,c:'accent',mono:1,fs:.44}),
      T('e0',-7.2,.4,-4.4,'0',{mono:1,fs:.44}),T('e1',7.3,.4,-4.4,String(SON),{mono:1,fs:.44}),
      iz('s0',0,donus>0&&donus<n?donus:n),
      donus>0&&donus<n&&[iz('s1',donus,donus+1,'bad'),iz('s2',donus+1,n)],
      pts.map((c,i)=>[K('d'+i,X(c),0,Z(i),'',{c:i?'accent':'kern',rad:.14}),T('t'+i,X(c)+(X(c)>3?-.85:.85),.45,Z(i),String(c),{mono:1,fs:.46})]),
      T('sum',5.6,.4,-2.3,alg+': '+gez(y,n),{pill:1,c:'accent',mono:1,fs:.55})]};
  const fr=(alg,n,tr,en)=>F(_(tr,en),ray(alg,n));

  /* 2: toplam yol karşılaştırması ve SSD */
  const AD=['FCFS','SSTF','SCAN','LOOK','C-SCAN','C-LOOK'];
  const bars=(m)=>AD.map((a,i)=>{const x=-6+i*2.4,on=i<m,h=on?TOP[a]/TOP.FCFS*4.5:.25;
    return[B('b'+i,x,0,0,1.6,h,1.6,'',{c:a==='FCFS'?'bad':'p'+(i+1),ghost:!on,hot:on,flat:1}),T('bv'+i,x,h+.6,0,on?String(TOP[a]):'?',{pill:1,mono:1,fs:.5}),T('bn'+i,x,.2,1.8,a,{pill:1,fs:.4,mono:1})]});
  const ssd=(hot)=>[M('ssd','sd',0,0,-2.6,{s:1.8,label:'SSD',hot:1}),
    artan.map((c,i)=>B('a'+i,-5.3+i*1.5,0,1.2,1.3,.5,1.3,String(c),{c:'p3',hot:hot.includes(c),flat:1,mono:1,fs:.5})),
    hot.map((c,j)=>L('l'+j,[[0,.3,-.8],[-5.3+artan.indexOf(c)*1.5,.6,.5]],{c:'accent',flow:1,th:.07})),
    T('es',0,2,-2.6,_('her adrese erişim süresi aynı düzeyde','any address costs about the same'),{pill:1,fs:.46})];

  return{id:'disk-zamanlama',goal:_('Kuyrukta bekleyen disk istekleri hangi sırayla karşılanırsa kafa daha az yol gider?','In what order should queued disk requests be served so the head travels less?'),
  steps:[
   {t:_('FCFS: geliş sırası','FCFS: order of arrival'),cam:[8,56],body:[
     _('Disk '+(SON+1)+' silindirli (0–'+SON+'), kafa '+BAS+' numarada. Kuyruk geliş sırasıyla: '+KUYRUK.join(', ')+'. Ölçüt, **toplam kafa hareketi** (silindir).','The disk has '+(SON+1)+' cylinders (0–'+SON+') and the head is at '+BAS+'. Queue in arrival order: '+KUYRUK.join(', ')+'. The measure is **total head movement** in cylinders.'),
     _('**FCFS** istekleri geldikleri sırayla işler. Adildir ve açlık yaratmaz, ama kafa bir uçtan ötekine savrulur.','**FCFS** serves requests in arrival order. It is fair and starves no one, but the head swings from one side to the other.')],
    frames:[fr('FCFS',0,'Kafa '+BAS+' numaralı silindirde, sekiz istek bekliyor.','The head is at cylinder '+BAS+' with eight requests waiting.'),
     fr('FCFS',2,'Önce '+KUYRUK[0]+', sonra '+KUYRUK[1]+': şimdiden '+gez(YOL.FCFS,2)+' silindir.','First '+KUYRUK[0]+', then '+KUYRUK[1]+': already '+gez(YOL.FCFS,2)+' cylinders.'),
     fr('FCFS',5,'Zemindeki iz zikzak çiziyor: '+gez(YOL.FCFS,5)+' silindir.','The trail on the floor zigzags: '+gez(YOL.FCFS,5)+' cylinders.'),
     fr('FCFS',8,'FCFS toplamı: '+TOP.FCFS+' silindir.','FCFS total: '+TOP.FCFS+' cylinders.')]},
   {t:_('SSTF: en yakın istek','SSTF: nearest request first'),cam:[8,56],body:[
     _('**SSTF** her seferinde kafaya en yakın isteği seçer. FCFS’ye göre yolu çok kısaltır.','**SSTF** always picks the request closest to the head. It shortens the path a great deal compared with FCFS.'),
     _('Yakına sürekli yeni istek gelirse uzaktaki istek **açlık** yaşar. Açgözlü seçimdir; en kısa toplam yolu garanti etmez.','If new requests keep arriving nearby, a distant one suffers **starvation**. The choice is greedy and does not guarantee the shortest total path.')],
    frames:[fr('SSTF',1,BAS+' konumuna en yakın istek '+YOL.SSTF[0]+'.','The request nearest to '+BAS+' is '+YOL.SSTF[0]+'.'),
     fr('SSTF',3,'Ardından yine en yakınlar: '+YOL.SSTF.slice(1,3).join(', ')+'.','Then the nearest again: '+YOL.SSTF.slice(1,3).join(', ')+'.'),
     fr('SSTF',5,'Alt taraf bitince en yakın istek artık '+YOL.SSTF[4]+', uzak bir sıçrama.','Once the low side is done the nearest is '+YOL.SSTF[4]+', a long jump.'),
     fr('SSTF',8,'SSTF toplamı: '+TOP.SSTF+' silindir.','SSTF total: '+TOP.SSTF+' cylinders.')]},
   {t:_('SCAN ve LOOK: asansör gibi','SCAN and LOOK: the elevator'),cam:[8,56],body:[
     _('**SCAN** bir yönde giderek yoldaki istekleri karşılar, diskin ucuna varınca döner. Burada ilk yön büyük numaralara doğru.','**SCAN** moves in one direction serving requests on the way and turns at the end of the disk. Here it first moves towards higher numbers.'),
     _('**LOOK** uca kadar gitmez, o yöndeki son istekte döner. Sınavda başlangıç yönünü ve algoritmanın uca gidip gitmediğini kontrol et.','**LOOK** does not go to the end; it turns at the last request in that direction. In an exam, check the starting direction and whether the head goes to the edge.')],
    frames:[fr('SCAN',ust.length,'SCAN yukarı giderken '+ust.join(', ')+' isteklerini karşılar.','Going up, SCAN serves '+ust.join(', ')+'.'),
     fr('SCAN',ust.length+1,'İstek olmasa da '+SON+' ucuna kadar gider.','It continues to the edge at '+SON+' although nothing waits there.'),
     fr('SCAN',YOL.SCAN.length,'Dönüşte alttakiler. SCAN toplamı: '+TOP.SCAN+'.','On the way back come the low ones. SCAN total: '+TOP.SCAN+'.'),
     fr('LOOK',ust.length,'LOOK son istek olan '+ust[ust.length-1]+' numarada durup döner.','LOOK stops at the last request, '+ust[ust.length-1]+', and turns.'),
     fr('LOOK',YOL.LOOK.length,'LOOK toplamı: '+TOP.LOOK+' silindir.','LOOK total: '+TOP.LOOK+' cylinders.')]},
   {t:_('C-SCAN ve C-LOOK: tek yönlü tur','C-SCAN and C-LOOK: one-way sweeps'),cam:[8,56],body:[
     _('**C-SCAN** yalnız bir yönde hizmet verir; uca varınca istek almadan başa döner. Bekleme süreleri daha düzgün dağılır.','**C-SCAN** serves in one direction only; at the edge it returns to the start without serving. Waiting times are spread more evenly.'),
     _('Burada dönüş sıçraması toplama **dahildir**. Bazı kaynaklar saymaz; sınavda kabulünü yaz. **C-LOOK** son istekten en küçük isteğe döner.','Here the return jump **is counted**. Some sources leave it out, so state your assumption in an exam. **C-LOOK** jumps from the last request to the lowest one.')],
    frames:[fr('C-SCAN',ust.length+1,'Yukarı giderken istekler karşılanır ve uca, '+SON+' numaraya varılır.','Requests are served on the way up, to the edge at '+SON+'.'),
     fr('C-SCAN',ust.length+2,'Kafa hizmet vermeden 0’a döner (kırmızı iz): '+SON+' silindir.','The head returns to 0 without serving (red trail): '+SON+' cylinders.'),
     fr('C-SCAN',YOL['C-SCAN'].length,'Yine yukarı: '+alt.join(', ')+'. C-SCAN toplamı '+TOP['C-SCAN']+'.','Upwards again: '+alt.join(', ')+'. C-SCAN total '+TOP['C-SCAN']+'.'),
     fr('C-LOOK',ust.length+1,'C-LOOK '+ust[ust.length-1]+' numaradan doğrudan '+alt[0]+' numaraya atlar.','C-LOOK jumps straight from '+ust[ust.length-1]+' to '+alt[0]+'.'),
     fr('C-LOOK',YOL['C-LOOK'].length,'C-LOOK toplamı: '+TOP['C-LOOK']+' silindir.','C-LOOK total: '+TOP['C-LOOK']+' cylinders.')]},
   {t:_('Karşılaştırma ve SSD','Comparison and SSDs'),cam:[18,32],key:1,body:[
     _('Bu kuyrukta en kısa yol SSTF’de ('+TOP.SSTF+'), en uzun yol FCFS’de ('+TOP.FCFS+'). Sıralama kuyruğa bağlıdır; genel kural gibi ezberleme.','For this queue the shortest path is SSTF ('+TOP.SSTF+') and the longest is FCFS ('+TOP.FCFS+'). The ranking depends on the queue, so do not memorise it as a rule.'),
     _('**SSD’de** kafa ve dönen plaka yoktur, silindir sırasına dizmek kazandırmaz. Çoğu sistem basit FCFS benzeri bir kuyruk kullanır; bitişik istekleri birleştirmek yine işe yarar.','An **SSD** has no head or spinning platter, so ordering by cylinder gains nothing. Systems mostly use a simple FCFS-like queue; merging adjacent requests still helps.')],
    frames:[F(_('FCFS ile SSTF arasındaki fark: '+(TOP.FCFS-TOP.SSTF)+' silindir.','FCFS against SSTF: a difference of '+(TOP.FCFS-TOP.SSTF)+' cylinders.'),bars(2)),
     F(_('Altı yöntemin aynı kuyruktaki toplamları.','The totals of the six methods on the same queue.'),bars(6)),
     F(_('SSD’de 172 ile 10 arasında “gidilecek yol” diye bir şey yoktur.','On an SSD there is no distance to travel between 172 and 10.'),ssd([172,10])),
     F(_('Sıra değişse de süre hemen hemen değişmez.','Changing the order hardly changes the time.'),ssd([51,141,95]))]}],
  quiz:{q:_('Kafa 50’de, kuyruk geliş sırasıyla 90, 45, 20. SSTF ile toplam kafa hareketi kaç silindirdir?','Head at 50, queue in arrival order 90, 45, 20. What is the total head movement under SSTF?'),
   a:['100','115','70'],ok:0,
   why:_('50→45 (5), 45→20 (25), 20→90 (70): toplam 100. FCFS aynı kuyrukta 110 yapardı.','50→45 (5), 45→20 (25), 20→90 (70): 100 in total. FCFS would take 110 on the same queue.')}};
});
