lesson(()=>{
  const kop=o=>JSON.parse(JSON.stringify(o));
  /* 1: dairesel tampon */
  const N=5;
  const halka=(()=>{const d={s:Array(N).fill(null),in:0,out:0,son:null},iz=[kop(d)];let no=1;
    const koy=()=>{d.s[d.in]='v'+no++;d.in=(d.in+1)%N},al=()=>{d.son=d.s[d.out];d.s[d.out]=null;d.out=(d.out+1)%N};
    for(const g of['PPP','CC','PPP','P']){for(const k of g)k==='P'?koy():al();iz.push(kop(d))}return iz})();
  const tamponS=d=>{const x=i=>(i-2)*2;const dolu=d.s.filter(Boolean).length;
    return[P('bf',0,0,10.8,2.4,_('Dairesel tampon (5 yer)','Circular buffer (5 slots)')),
      d.s.map((v,i)=>B('y'+i,x(i),.45,0,1.7,.6,1.4,String(i),{c:'idle',ghost:true,fs:.4})),
      d.s.map((v,i)=>v&&B(v,x(i),.45,0,1.5,1,1.2,v,{c:'accent',hot:1,mono:1,flat:1,fs:.5,in:1})),
      B('in',x(d.in),0,2.2,1.5,.5,.9,'in = '+d.in,{c:'p1',mono:1,hot:1,flat:1,fs:.38}),B('out',x(d.out),0,3.5,1.5,.5,.9,'out = '+d.out,{c:'p2',mono:1,hot:1,flat:1,fs:.38}),
      M('app','pr',-7,0,0,{label:_('Üretici','Producer'),s:1.3}),M('app','tk',7,0,0,{label:_('Tüketici','Consumer'),s:1.3}),
      T('say',0,2.6,0,_('dolu: ','full: ')+dolu+' / '+N,{pill:1,c:dolu===N?'bad':'ink'})]};

  /* 2: okurlar-yazarlar, okur öncelikli */
  const okyaz=(()=>{const d={rc:0,rw:1,in:[],bek:[],bitti:[]},iz=[kop(d)];
    const gel=a=>{if(a[0]==='R'){if(d.rc===0&&!d.rw){d.bek.push(a);return}if(++d.rc===1)d.rw=0;d.in.push(a)}else if(d.rw){d.rw=0;d.in.push(a)}else d.bek.push(a)};
    const git=a=>{d.in.splice(d.in.indexOf(a),1);d.bitti.push(a);if(a[0]==='R'){if(--d.rc===0)d.rw=1}else d.rw=1;if(d.rw&&d.bek.length){const u=d.bek.shift();gel(u)}};
    for(const g of[['+R1'],['+R2'],['+W'],['-R1','+R3'],['-R2','-R3']]){for(const k of g)(k[0]==='+'?gel:git)(k.slice(1));iz.push(kop(d))}return iz})();
  const okyazS=d=>{const ad=['R1','R2','R3','W'],renk={R1:'p1',R2:'p3',R3:'p5',W:'p2'};
    return[P('db',0,-3,8,3.6,_('Veritabanı','Database'),{hot:d.in.length>0}),M('disk','dsk',0,.45,-4,{s:1.2,hot:d.in.includes('W')}),
      B('rc',-3,0,.6,3,1,1.3,'read_count = '+d.rc,{c:d.rc?'usr':'idle',face:'front',mono:1,hot:d.rc>0,flat:1,fs:.38}),
      B('rw',3,0,.6,3,1,1.3,'rw_mutex = '+d.rw,{c:d.rw?'ok':'bad',face:'front',mono:1,hot:1,flat:1,fs:.38}),
      P('kq',0,3.8,9,2.2,_('Gelenler ve bekleyenler','Arrivals and waiters')),
      ad.map((a,i)=>{const g=d.in.indexOf(a),q=d.bek.indexOf(a),b=d.bitti.includes(a);
        const p=g>=0?[-2.6+g*2.6,.45,-2.2]:q>=0?[-3+q*2,.45,3.6]:b?[6.6,0,-3+d.bitti.indexOf(a)*1.6]:[-6.6,0,-3+i*1.6];
        return B(a,...p,1.3,.9,1.1,a,{c:renk[a],hot:g>=0,flat:1,fs:.5})}),
      T('g',-6.6,1.8,-3,_('gelecek','to come'),{fs:.38}),T('c',6.6,1.8,-3,_('çıktı','left'),{fs:.38}),
      d.bek.includes('W')&&T('wt',3.6,1.8,3.6,_('yazar bekliyor','writer waits'),{pill:1,c:'bad'})]};

  /* 3-4: yemek yiyen filozoflar */
  const ac=a=>a*Math.PI/180,nok=(a,r)=>[Math.cos(ac(a))*r,Math.sin(ac(a))*r];
  /* f[i]: i numaralı çatalı tutan filozof (yoksa null). Filozof i, i ve i+1 çatallarını kullanır */
  const masayap=()=>{const d={f:Array(5).fill(null),otur:[0,1,2,3,4],iz:[]};
    d.dene=(p,c)=>{if(d.f[c]===null){d.f[c]=p;return true}return false};
    d.birak=p=>d.f.forEach((h,i)=>{if(h===p)d.f[i]=null});
    d.kare=()=>d.iz.push(kop({f:d.f,otur:d.otur}));return d};
  const elde=(d,p)=>d.f.filter(h=>h===p).length;
  const kilit=(()=>{const m=masayap();m.kare();m.dene(0,0);m.dene(0,1);m.kare();m.dene(2,2);m.dene(2,3);m.kare();m.birak(0);m.birak(2);m.kare();
    for(let p=0;p<5;p++)m.dene(p,p);m.kare();return m.iz})();
  const dort=(()=>{const m=masayap();m.otur=[0,1,2,3];m.kare();m.otur.forEach(p=>m.dene(p,p));m.kare();
    m.otur.forEach(p=>{if(elde(m,p)===1)m.dene(p,(p+1)%5)});m.kare();return m.iz})();
  const sirali=(()=>{const m=masayap(),ilk=p=>Math.min(p,(p+1)%5),son=p=>Math.max(p,(p+1)%5);for(let p=0;p<5;p++)m.dene(p,ilk(p));m.kare();
    for(let p=0;p<5;p++)if(elde(m,p)===1)m.dene(p,son(p));m.kare();return m.iz})();
  const masaS=(d,o={})=>{
    return[B('masa',0,0,0,5.6,.8,5.6,'',{c:'hw',r:9}),
      [0,1,2,3,4].map(i=>{const a=-90+72*i,[x,z]=nok(a,4.2),[tx,tz]=nok(a,1.7),oturur=d.otur.includes(i),n=elde(d,i);
        const [px,pz]=oturur?[x,z]:nok(a,6);
        return[B('tb'+i,tx,.8,tz,1.1,.12,1.1,'',{c:n===2?'ok':'idle',r:9,hot:n===2,flat:1,in:1}),
          B('g'+i,px,0,pz,1,1.3,1,'',{c:'p'+(i+1),r:.45,hot:1,flat:1}),K('h'+i,px,1.3,pz,'P'+(i+1),{c:'p'+(i+1),rad:.42}),
          !oturur&&T('dis',px,3.3,pz,_('ayakta bekler','stands and waits'),{pill:1,c:'bad'})]}),
      d.f.map((h,i)=>{const bos=h===null,a=bos?-126+72*i:-90+72*h+(h===i?-17:17);
        const[x1,z1]=nok(a,bos?1.1:2),[x2,z2]=nok(a,bos?2.3:3.2);
        return L('c'+i,[[x1,.98,z1],[x2,bos?.98:1.25,z2]],{plain:1,free:1,c:bos?'dark':'p'+(h+1),th:.11})}),
      o.not&&T('no',0,3,0,o.not,{pill:1,c:o.c||'bad',fs:.46})]};

  return{id:'klasik-problemler',goal:_('Aynı üç kalıp neden her eşzamanlı sistemde karşımıza çıkar?','Why do the same three patterns show up in every concurrent system?'),
  steps:[
   {t:_('Sınırlı tampon','Bounded buffer'),key:3,cam:[14,40],body:[
     _('Üretici veri koyar, tüketici alır ve yer sayısı sabittir. Dolu tampona koyan ve boş tampondan alan beklemelidir.','A producer adds items, a consumer removes them, and the space is fixed. Adding to a full buffer or taking from an empty one must wait.'),
     _('`in` yazılacak, `out` okunacak yeri gösterir ve ikisi de `(i + 1) % 5` ile döner. Bekleme `empty`, `full`, `mutex` semaforlarıyla kurulur.','`in` marks where to write and `out` where to read, and both advance as `(i + 1) % 5`. Waiting is built from the `empty`, `full` and `mutex` semaphores.')],
    frames:halka.map((d,i)=>F([_('Tampon boş: in = out = 0.','The buffer is empty: in = out = 0.'),_('Üç veri konur: in = 3.','Three items go in: in = 3.'),_('Tüketici en eski ikisini alır: out = 2.','The consumer takes the two oldest: out = 2.'),_(`Üç veri daha: in başa sarar, in = ${halka[3].in}.`,`Three more: in wraps around to ${halka[3].in}.`),_(`Tampon doldu: in = out = ${halka[4].in}. Yeni üretim beklemeli.`,`Now full: in = out = ${halka[4].in}. The next item must wait.`)][i],tamponS(d)))},
   {t:_('Okurlar ve yazarlar','Readers and writers'),key:3,cam:[14,44],body:[
     _('Okurlar veriyi değiştirmediği için birlikte okuyabilir, yazar ise tek başına olmalıdır. İlk okur `rw_mutex`i alır, son okur bırakır.','Readers change nothing, so they may read together, while a writer must be alone. The first reader takes `rw_mutex`, the last one releases it.'),
     _('`read_count` de ortaktır ve ayrı bir mutex ile korunur. Bu okur öncelikli çözümde okurlar art arda geldikçe yazar **açlık** çekebilir.','`read_count` is shared too and has its own mutex. In this readers-preference solution, a steady stream of readers can **starve** the writer.')],
    frames:okyaz.map((d,i)=>F([_('Kimse yok. rw_mutex boş.','Nobody is in. rw_mutex is free.'),_('R1 ilk okur: rw_mutex’i alır.','R1 is the first reader and takes rw_mutex.'),_('R2 de girer: iki okur birlikte okur.','R2 comes in too: two readers read together.'),_('Yazar W gelir ve rw_mutex’te bekler.','Writer W arrives and waits on rw_mutex.'),_('R1 çıkar, R3 girer. W hâlâ bekliyor.','R1 leaves and R3 enters. W is still waiting.'),_('Son okur da çıkınca kilit boşalır ve W yazar.','When the last reader leaves, the lock frees and W writes.')][i],okyazS(d)))},
   {t:_('Yemek yiyen filozoflar','Dining philosophers'),key:4,cam:[10,50],body:[
     _('Beş filozof yuvarlak masada, aralarında beş çatal var. Her biri düşünür, acıkınca iki yanındaki çatalı alıp yer.','Five philosophers sit at a round table with five forks between them. Each thinks, and when hungry picks up the two neighbouring forks and eats.'),
     _('Herkes önce aynı yandaki çatalı alırsa her biri bir çatal tutup ötekini bekler. Kimse bırakmadığı için sonsuza dek beklerler.','If everyone takes the fork on the same side first, each holds one and waits for the other. Nobody lets go, so they wait forever.')],
    frames:kilit.map((d,i)=>F([_('Herkes düşünüyor, çatallar masada.','Everyone is thinking; the forks are on the table.'),_('P1 iki çatalı alır ve yer.','P1 picks up both forks and eats.'),_('Komşu olmayan P3 de aynı anda yiyebilir.','P3, who is not a neighbour, can eat at the same time.'),_('Yemek biter, çatallar geri konur.','They finish and put the forks back.'),_('Hepsi acıkır ve aynı yandaki ilk çatalı alır: kilitlenme.','All get hungry and take the first fork on the same side: deadlock.')][i],masaS(d,{not:i===4?_('kilitlenme','deadlock'):''})))},
   {t:_('Kilitlenmeyi kırmak','Breaking the deadlock'),key:4,cam:[10,50],body:[
     _('Çözüm 1: masaya aynı anda en çok dört filozof otursun. Beş çatal dört kişiye yettiği için en az biri iki çatala ulaşır.','Fix 1: let at most four philosophers sit down. Five forks among four people means at least one can get both.'),
     _('Çözüm 2: herkes önce küçük numaralı çatalı alsın; döngü kurulamaz. Başka bir yol iki çatalı birlikte, monitör içinde almaktır. Hiçbiri tek başına açlığı önlemez.','Fix 2: everyone takes the lower-numbered fork first, so no cycle can form. Another way is to take both at once inside a monitor. None of these alone prevents starvation.')],
    frames:[F(_('Kural: en çok dört kişi oturur. P5 ayakta.','Rule: at most four may sit. P5 stays standing.'),masaS(dort[0])),
      F(_('Dördü de ilk çatalını alır. Bir çatal boşta kalır.','All four take their first fork. One fork is left over.'),masaS(dort[1])),
      F(_('P4 boştaki çatalı alıp yer. Sonra ötekilere sıra gelir.','P4 takes the spare fork and eats. The others follow in turn.'),masaS(dort[2],{not:_('ilerleme var','progress'),c:'ok'})),
      F(_('Numara sırası: P5 önce 1. çatalı ister, P1’de olduğu için eli boş bekler.','Ordering: P5 must ask for fork 1 first. P1 has it, so P5 waits empty-handed.'),masaS(sirali[0])),
      F(_('Böylece P4 ikinci çatalı alır ve yer. Döngü hiç oluşmaz.','So P4 gets its second fork and eats. A cycle never forms.'),masaS(sirali[1],{not:_('döngü yok','no cycle'),c:'ok'}))]}],
  quiz:{q:_('Okur öncelikli çözümde kim açlık çekebilir?','In the readers-preference solution, who can starve?'),
   a:[_('Okurlar','Readers'),_('Yazarlar','Writers'),_('Hiçbiri','Neither')],ok:1,
   why:_('İçeride okur oldukça yeni okurlar girebilir ve read_count sıfıra hiç inmeyebilir. Yazar rw_mutex’i bu yüzden alamayabilir.','While any reader is inside, new ones may join and read_count may never reach zero, so the writer never gets rw_mutex.')}};
});
