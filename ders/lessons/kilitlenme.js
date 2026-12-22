lesson(()=>{
  /* kaynak ayırma grafiği: dugum {id:[x,z]}, ok [kimden,kime]. R→P atama, P→R istek */
  const graf=(konum,adet,oklar,o={})=>{
    const uc=(a,b)=>{const[x1,z1]=konum[a],[x2,z2]=konum[b],l=Math.hypot(x2-x1,z2-z1),k=1.15/l;return[[x1+(x2-x1)*k,.55,z1+(z2-z1)*k],[x2-(x2-x1)*k,.55,z2-(z2-z1)*k]]};
    return[Object.entries(konum).map(([id,[x,z]])=>{
        if(id[0]==='P'){const bit=(o.biten||[]).includes(id);return B(id,x,0,z,1.6,.9,1.6,id,{c:bit?'idle':'p'+id[1],r:9,hot:!bit&&(o.sicak||[]).includes(id),dim:bit,flat:1,fs:.6})}
        const n=adet[id],dolu=oklar.filter(e=>e[0]===id).length;
        return[B(id,x,0,z,1.9,.45,1.5,'',{c:'hw'}),T('ad'+id,x,.7,z+1.15,id,{mono:1,fs:.46,pill:1}),
          Array.from({length:n},(_x,i)=>K(id+'_'+i,x+(i-(n-1)/2)*.65,.45,z,'',{c:i<dolu?'gold':'ok',rad:.22}))]}),
      oklar.map(([a,b])=>{const istek=a[0]==='P',dongu=(o.dongu||[]).includes(a+b);
        return L(a+'>'+b,uc(a,b),{c:dongu?'bad':istek?'accent':'ok',flow:dongu||istek,th:dongu?.12:.07})}),
      o.not&&T('no',o.x??0,o.y??2.4,o.z??0,o.not,{pill:1,c:o.c||'bad',fs:.5})]};

  /* 1-2: iki süreç, iki kilit */
  const iki={P1:[-4.2,0],P2:[4.2,0],R1:[0,-2.8],R2:[0,2.8]},bir={R1:1,R2:1};
  const ADIM=[[],[['R1','P1']],[['R1','P1'],['R2','P2']],[['R1','P1'],['R2','P2'],['P1','R2']],[['R1','P1'],['R2','P2'],['P1','R2'],['P2','R1']]];
  const DONGU=['R1P1','P1R2','R2P2','P2R1'];
  const kod=(n,o={})=>[graf(iki,bir,ADIM[n],o),T('k1',-4.2,1,-1.8,'lock(R1)\nlock(R2)',{mono:1,pill:1,fs:.4,c:'p1'}),T('k2',4.2,1,-1.8,'lock(R2)\nlock(R1)',{mono:1,pill:1,fs:.4,c:'p2'})];

  /* 4: çok örnekli kaynak. hepsi bitebiliyor mu diye indirgeme */
  const cok={P1:[-4.4,-2.6],P2:[4.6,-2.6],P3:[4.4,2.6],P4:[-4.6,2.6],R1:[0,2.6],R2:[0,-2.6]},iki2={R1:2,R2:2};
  const bas=[['R1','P1'],['R1','P4'],['R2','P2'],['R2','P3'],['P1','R2'],['P3','R1']];
  const indirge=oklar=>{let e=oklar.slice();const bitti=[];
    for(;;){const p=['P1','P2','P3','P4'].find(p=>!bitti.includes(p)&&e.filter(x=>x[0]===p).every(([_a,r])=>e.filter(x=>x[0]===r).length<iki2[r]));
      if(!p)return{bitti,kalan:e};bitti.push(p);e=e.filter(x=>x[0]!==p&&x[1]!==p)}};
  const SIRA=indirge(bas).bitti,kotu=[...bas,['P2','R1'],['P4','R2']],KOTU=indirge(kotu);
  const s1=bas.filter(x=>x[0]!=='P2'&&x[1]!=='P2'&&!(x[0]==='P1'&&x[1]==='R2')).concat([['R2','P1']]);
  const s2=s1.filter(x=>x[0]!=='P1'&&x[1]!=='P1');
  const s3=s2.filter(x=>!(x[0]==='P3'&&x[1]==='R1')).concat([['R1','P3']]);
  const dng=['P1R2','R2P3','P3R1','R1P1'];

  return{id:'kilitlenme',goal:_('Her süreç haklı bir şey beklerken hiçbiri nasıl ilerleyemez?','How can every process be waiting for something reasonable and none of them ever move?'),
  steps:[
   {t:_('İki süreç, iki kilit','Two processes, two locks'),cam:[0,52],body:[
     _('P1 önce R1’i sonra R2’yi ister, P2 ise ters sırada. Her biri ilkini alırsa ikincisi ötekindedir.','P1 asks for R1 then R2, P2 in the opposite order. Once each has its first, the second is held by the other.'),
     _('Bir kümedeki her süreç, yalnız o kümedeki başka bir sürecin yapabileceği bir olayı bekliyorsa **kilitlenme** vardır.','A set of processes is in **deadlock** when each one waits for an event that only another process in the set can cause.')],
    frames:ADIM.map((_a,i)=>F([_('R1 ve R2 boş.','R1 and R2 are free.'),_('P1, R1’i alır. Ok kaynaktan sürece: atandı.','P1 takes R1. An arrow from resource to process means assigned.'),_('P2, R2’yi alır. Buraya kadar sorun yok.','P2 takes R2. No problem so far.'),_('P1, R2’yi ister ve bekler. Ok süreçten kaynağa: istek.','P1 requests R2 and waits. Process to resource means a request.'),_('P2 de R1’i ister. İkisi de sonsuza dek bekler.','P2 requests R1 as well. Both now wait forever.')][i],kod(i,{dongu:i===4?DONGU:[],not:i===4?_('kilitlenme','deadlock'):'',y:.8})))},
   {t:_('Dört Coffman koşulu','The four Coffman conditions'),cam:[0,52],body:[
     _('Kilitlenme için dört koşul aynı anda sağlanmalıdır: **karşılıklı dışlama**, **tut ve bekle**, **geri alınamazlık** (no preemption) ve **döngüsel bekleme**.','Deadlock needs four conditions at the same time: **mutual exclusion**, **hold and wait**, **no preemption** and **circular wait**.'),
     _('Bunlar gerekli koşullardır: biri bile bozulursa kilitlenme oluşamaz. Sık hata, yalnız döngüsel beklemeyi koşul saymaktır.','They are necessary conditions: break any one and deadlock cannot occur. A common mistake is to name only circular wait.')],
    frames:[F(_('Karşılıklı dışlama: R1’i aynı anda tek süreç kullanabilir.','Mutual exclusion: only one process at a time can use R1.'),kod(1,{sicak:['P1'],not:_('1. karşılıklı dışlama','1. mutual exclusion'),c:'accent',y:.8})),
      F(_('Tut ve bekle: P1, R1 elindeyken R2’yi bekler.','Hold and wait: P1 keeps R1 while waiting for R2.'),kod(3,{sicak:['P1'],not:_('2. tut ve bekle','2. hold and wait'),c:'accent',y:.8})),
      F(_('Geri alınamazlık: R2, P2 bırakmadan elinden alınamaz.','No preemption: R2 cannot be taken from P2 until it lets go.'),kod(3,{sicak:['P2'],not:_('3. geri alınamaz','3. no preemption'),c:'accent',y:.8})),
      F(_('Döngüsel bekleme: P1 P2’yi, P2 de P1’i bekliyor.','Circular wait: P1 waits for P2 and P2 waits for P1.'),kod(4,{dongu:DONGU,not:_('4. döngüsel bekleme','4. circular wait'),y:.8}))]},
   {t:_('Kaynak ayırma grafiği','The resource-allocation graph'),key:3,cam:[0,58],body:[
     _('Grafikte süreçler yuvarlak, kaynak türleri kutudur; kutudaki her top bir örnektir. **İstek kenarı** süreçten kaynağa, **atama kenarı** kaynaktan sürece gider.','In the graph processes are round, resource types are boxes, and each ball is one instance. A **request edge** runs process to resource, an **assignment edge** resource to process.'),
     _('Döngü yoksa kilitlenme yoktur. Her türden tek örnek varsa döngü, kilitlenme demektir.','No cycle means no deadlock. With a single instance of every type, a cycle means deadlock.')],
    frames:[F(_('Sarı top: atanmış örnek. Yeşil ok, sahibini gösterir.','A gold ball is an assigned instance. The green arrow shows its holder.'),graf(iki,bir,ADIM[2])),
      F(_('P1 → R2 istek kenarı eklenir.','The request edge P1 → R2 is added.'),graf(iki,bir,ADIM[3])),
      F(_('Okları izle: P1 → R2 → P2. Zincir henüz açık uçlu.','Follow the arrows: P1 → R2 → P2. The chain is still open.'),graf(iki,bir,ADIM[3],{sicak:['P1','P2']})),
      F(_('P2 → R1 ile döngü kapanır. Tek örnek olduğundan kilitlenme.','P2 → R1 closes the cycle. Single instances, so this is deadlock.'),graf(iki,bir,ADIM[4],{dongu:DONGU}))]},
   {t:_('Döngü her zaman kilitlenme değildir','A cycle is not always deadlock'),key:0,cam:[0,58],body:[
     _('Kaynağın birden çok örneği varsa döngü **gerekli ama yeterli değildir**. Döngü dışındaki bir süreç işini bitirip örneğini bırakabilir.','With several instances of a resource, a cycle is **necessary but not sufficient**. A process outside the cycle may finish and give its instance back.'),
     _('Burada P2 ve P4 hiçbir şey istemiyor. Onlar da istekte bulunursa kurtaracak kimse kalmaz.','Here P2 and P4 request nothing. If they start requesting too, nobody is left to break the wait.')],
    frames:[F(_('Kırmızı döngü var: P1 → R2 → P3 → R1 → P1.','There is a cycle in red: P1 → R2 → P3 → R1 → P1.'),graf(cok,iki2,bas,{dongu:dng})),
      F(_('P2 bir şey beklemiyor: bitirir, R2 örneği P1’e verilir.','P2 waits for nothing: it finishes and its R2 instance goes to P1.'),graf(cok,iki2,s1,{biten:['P2'],sicak:['P1']})),
      F(_('P1 artık bitebilir ve iki örneği de bırakır.','P1 can now finish and releases both of its instances.'),graf(cok,iki2,s2,{biten:['P2','P1']})),
      F(_(`P3, R1’i alır. Bitiş sırası ${SIRA.join(', ')} mümkün: kilitlenme yok.`,`P3 gets R1. The order ${SIRA.join(', ')} can finish: no deadlock.`),graf(cok,iki2,s3,{biten:['P2','P1'],sicak:['P3'],not:_('kilitlenme yok','no deadlock'),c:'ok',y:.8})),
      F(_(`P2 ve P4 de isterse bitebilen süreç sayısı ${KOTU.bitti.length}: dördü de kilitli.`,`If P2 and P4 request too, ${KOTU.bitti.length} processes can finish: all four are stuck.`),graf(cok,iki2,kotu,{sicak:['P1','P2','P3','P4'],not:_('kilitlenme','deadlock'),y:.8}))]}],
  quiz:{q:_('Kaynak ayırma grafiğinde döngü var ve bazı türlerin birden çok örneği var. Ne söylenebilir?','A resource-allocation graph has a cycle, and some types have several instances. What can we say?'),
   a:[_('Kesin kilitlenme vardır','There is certainly a deadlock'),_('Kilitlenme olabilir de olmayabilir de','There may or may not be a deadlock'),_('Kilitlenme imkânsızdır','Deadlock is impossible')],ok:1,
   why:_('Döngü dışındaki bir süreç örneğini bırakırsa bekleme çözülebilir. Kesin karar için tespit algoritması gerekir.','A process outside the cycle may release an instance and end the wait. A detection algorithm is needed to decide.')}};
});
