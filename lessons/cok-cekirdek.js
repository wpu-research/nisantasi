lesson(()=>{
  /* 1: aynı dört görev tek çekirdekte dönüşümlü ve iki çekirdekte paralel */
  const sched=(cores,upto)=>{const out=[],slot=[];for(let i=0;i<8;i++)slot.push({job:i%4,core:i%cores,t:Math.floor(i/cores)});return slot.filter(s=>s.t<upto)};
  const lanes=(cores,upto)=>[
    B('base',0,0,0,13.4,.2,5,'',{c:'idle'}),
    Array.from({length:cores},(_u,c)=>T('c'+c,-5.7,.8,cores===1?0:-1.1+c*2.2,_('çekirdek ','core ')+(c+1),{fs:.5,c:'muted'})),
    sched(cores,upto).map(s=>B(`s${s.job}_${Math.floor((s.t*cores+s.core)/4)}`,-3.6+s.t*1.3,.2,cores===1?0:-1.1+s.core*2.2,1.2,s.t===upto-1?1:.6,1.5,'G'+(s.job+1),{c:'p'+(s.job+1),flat:1,hot:s.t===upto-1,fs:.56,in:1})),
    T('tm',0,3,-1.5,_(`geçen süre: ${upto} dilim`,`elapsed: ${upto} slices`),{pill:1,fs:.56,c:'accent'})];

  /* 2: veri ve görev paralelliği */
  const par=(mode,k)=>{
    const x=i=>-4.8+i*3.2, ops=[_('toplam','sum'),_('en büyük','max'),_('en küçük','min'),_('sırala','sort')];
    return[P('mem',0,-3,13,2.4,_('Veri (bellekte)','Data (in memory)')),
      mode==='d'?[0,1,2,3].map(i=>B('d'+i,x(i),.45,-3,2.9,.8,1.2,`${i*250}–${i*250+249}`,{c:'p'+(i+1),face:'front',flat:1,mono:1,hot:k===1,fs:.44,in:1}))
        :B('all',0,.45,-3,9,.8,1.2,'0–999',{c:'p5',face:'front',flat:1,mono:1,hot:k===1,fs:.5,in:1}),
      [0,1,2,3].map(i=>[P('k'+i,x(i),2.6,2.9,3,_('çekirdek ','core ')+(i+1)),
        k>0&&B('op'+i,x(i),.45,2.6,2.4,1,1.6,mode==='d'?_('toplam','sum'):ops[i],{c:'p'+(i+1),face:'front',flat:1,hot:k===2,fs:.5,in:1}),
        k>1&&L('l'+i,[[mode==='d'?x(i):-2.4+i*1.6,.8,-2.2],[x(i),.8,1]],{c:'p'+(i+1),flow:1,th:.08})])]};

  /* 3-4: Amdahl */
  const S=(s,n)=>1/(s+(1-s)/n), num=v=>{const t=v.toFixed(2);return LANG==='tr'?t.replace('.',','):t}, s0=.25, Ns=[1,2,4,8,16];
  const cols=(k)=>[B('base',0,0,0,14,.2,3.4,'',{c:'idle'}),
    Ns.slice(0,k).map((n,i)=>{const v=S(s0,n),x=-5.2+i*2.6;return[B('h'+i,x,.2,0,1.7,v*1.2,1.5,'',{c:'p1',flat:1,hot:i===k-1,in:1}),
      T('v'+i,x,v*1.2+.8,0,num(v),{pill:1,mono:1,fs:.56,c:i===k-1?'accent':'ink'}),T('n'+i,x,.45,2.2,'N='+n,{mono:1,fs:.56})]}),
    k>=5&&[L('lim',[[-6.6,.2+1.2/s0,-.9],[6.6,.2+1.2/s0,-.9]],{c:'bad',plain:1,th:.06}),T('lt',-4.6,1.2/s0+.9,-.9,_(`sınır 1/s = ${1/s0}`,`limit 1/s = ${1/s0}`),{pill:1,c:'bad',fs:.52})]];
  const split=(s,n)=>{const W=10,a=W*s,b=W*(1-s)/n;return[
    B('base',0,0,0,13.4,.2,6,'',{c:'idle'}),
    T('l1',-5.6,1,-1.6,'N=1',{mono:1,fs:.56}),T('l2',-5.6,1,1.4,'N='+n,{mono:1,fs:.56}),
    B('a1',-4.4+a/2,.2,-1.6,a,.8,1.5,a<1.2?'':_('seri','serial'),{c:'bad',flat:1,fs:.46,in:1}),B('b1',-4.4+a+(W-a)/2,.2,-1.6,W-a,.8,1.5,_('paralel','parallel'),{c:'ok',flat:1,fs:.5,in:1}),
    B('a2',-4.4+a/2,.2,1.4,a,.8,1.5,a<1.2?'':_('seri','serial'),{c:'bad',flat:1,hot:1,fs:.46,in:1}),B('b2',-4.4+a+b/2,.2,1.4,b,.8,1.5,'',{c:'ok',flat:1,hot:1,in:1}),
    T('r',0,2.6,-3.6,_(`s = %${s*100}, N = ${n}: hızlanma ${num(S(s,n))}`,`s = ${s*100}%, N = ${n}: speedup ${num(S(s,n))}`),{pill:1,fs:.54,c:'accent'})]};

  /* 5: havuz. 3 işçi, 5 istek; boşalan işçi sıradakini alır */
  const W=3, dur=[3,4,2,3,1];
  const pool=(()=>{const frames=[];let next=0;const w=Array(W).fill(null),done=[];
    for(let t=0;done.length<dur.length;t++){
      w.forEach((j,i)=>{if(j&&--j.left===0){done.push(j.id);w[i]=null}});
      for(let i=0;i<W;i++)if(!w[i]&&next<dur.length){w[i]={id:next,left:dur[next]};next++}
      frames.push({t,w:w.map(j=>j?j.id:null),q:dur.map((_u,i)=>i).slice(next),done:[...done]});
    }return frames})();
  const view=(st)=>{const wx=i=>-3+i*3;return[
    P('pp',0,0,9.6,3.2,_('İş parçacığı havuzu','Thread pool')),
    [0,1,2].map(i=>B('w'+i,wx(i),.45,0,2.4,1,1.8,_('işçi ','worker ')+(i+1),{c:'kern',face:'front',flat:1,hot:st.w[i]!==null,fs:.5,in:1})),
    dur.map((d,i)=>{const wi=st.w.indexOf(i),qi=st.q.indexOf(i),di=st.done.indexOf(i);
      const[x,y,z]=wi>=0?[wx(wi),1.45,0]:qi>=0?[-4+qi*1.8,0,4]:[-4+di*1.8,0,-4];
      return B('r'+i,x,y,z,1.5,.8,1.1,'R'+(i+1)+' ('+d+')',{c:di>=0?'ok':'p'+(i+1),face:'front',flat:1,mono:1,hot:wi>=0,fs:.4,in:wi>=0?1:0})}),
    T('tq',-6.6,.8,4,_('kuyruk','queue'),{fs:.52,c:'muted'}),T('td',-6.6,.8,-4,_('biten','done'),{fs:.52,c:'muted'}),
    T('tt',6.4,2,0,'t='+st.t,{pill:1,mono:1,fs:.56,c:'accent'})]};
  const end=pool.length-1,sig=f=>JSON.stringify([f.w,f.q]),pick=pool.map((_f,i)=>i).filter(i=>!i||sig(pool[i])!==sig(pool[i-1]));
  const list=a=>a.map(i=>'R'+(i+1)).join(', ');
  const pcap=f=>{const busy=f.w.filter(x=>x!==null);return f.t===0?_(`İlk üç istek işçilere gider; ${list(f.q)} kuyrukta.`,`The first three requests go to workers; ${list(f.q)} wait in the queue.`)
    :busy.length?_(`t=${f.t}: işlenen ${list(busy)}. Biten istek sayısı ${f.done.length}.`,`t=${f.t}: serving ${list(busy)}. Requests finished: ${f.done.length}.`)
    :_(`t=${f.t}: beş istek de bitti; işçiler yeni iş bekler.`,`t=${f.t}: all five are done and the workers wait for more.`)};

  return{id:'cok-cekirdek',goal:_('Birden çok çekirdek bir programı ne kadar hızlandırır ve iş parçacıkları nasıl yönetilir?','How much can several cores speed a program up, and how are its threads managed?'),
  steps:[
   {t:_('Eşzamanlılık ve paralellik','Concurrency and parallelism'),cam:[10,44],body:[
     _('**Eşzamanlılık** (concurrency), birden çok işin aynı dönemde ilerlemesidir. Tek çekirdek bunu işler arasında hızla geçerek sağlar.','**Concurrency** means several tasks make progress over the same period. A single core achieves it by switching rapidly between them.'),
     _('**Paralellik**, işlerin aynı anda yürütülmesidir ve birden çok çekirdek ister. Paralellik olmadan da eşzamanlılık olabilir.','**Parallelism** means tasks execute at the very same instant, which needs several cores. You can have concurrency without parallelism.')],
    frames:[F(_('Tek çekirdek: her an yalnız bir görev çalışır.','One core: only one task runs at any instant.'),lanes(1,1)),
     F(_('Sırayla dördü de ilerler: eşzamanlılık.','Taking turns, all four advance: concurrency.'),lanes(1,4)),
     F(_('İki tur, sekiz dilim sürer.','Two rounds take eight slices.'),lanes(1,8)),
     F(_('İki çekirdek: aynı anda iki görev. Bu paralelliktir.','Two cores: two tasks at once. That is parallelism.'),lanes(2,1)),
     F(_('Aynı sekiz dilimlik iş dört dilimde biter.','The same eight slices of work finish in four.'),lanes(2,4))]},
   {t:_('Veri ve görev paralelliği','Data and task parallelism'),cam:[10,42],key:2,body:[
     _('**Veri paralelliği**: aynı işlem verinin farklı parçalarına uygulanır. Örneğin 1000 sayının toplamı dört çekirdeğe 250\'şer bölünür.','**Data parallelism**: the same operation runs on different parts of the data. Summing 1000 numbers can be split into 250 per core.'),
     _('**Görev paralelliği**: farklı işlemler aynı anda yürür, aynı veriyi kullanabilirler. Gerçek programlar çoğu zaman ikisini karıştırır.','**Task parallelism**: different operations run at the same time, possibly on the same data. Real programs often mix the two.')],
    frames:[F(_('Veri paralelliği: dizi dört parçaya bölünür.','Data parallelism: the array is cut into four parts.'),par('d',0)),
     F(_('Her çekirdeğe aynı işlem verilir: toplama.','Every core gets the same operation: summing.'),par('d',1)),
     F(_('Her biri kendi parçasını toplar; sonunda dört ara toplam birleştirilir.','Each sums its own part; the four partial sums are then combined.'),par('d',2)),
     F(_('Görev paralelliği: dört farklı işlem hazır.','Task parallelism: four different operations are ready.'),par('t',1)),
     F(_('Hepsi aynı veriyi okur, her biri başka bir sonuç üretir.','All read the same data and each produces a different result.'),par('t',2))]},
   {t:_('Amdahl yasası','Amdahl\'s law'),cam:[6,22],body:[
     _('Programın **s** kadarlık bölümü seri çalışmak zorundaysa, N çekirdekle en fazla hızlanma 1 / (s + (1 − s) / N) olur.','If a fraction **s** of a program must run serially, the best speedup on N cores is 1 / (s + (1 − s) / N).'),
     _(`Burada s = %${s0*100}. Çekirdek sayısı ne kadar artarsa artsın hızlanma 1/s = ${1/s0} katını geçemez.`,`Here s = ${s0*100}%. However many cores are added, the speedup cannot exceed 1/s = ${1/s0}.`)],
    frames:Ns.map((n,i)=>F(_(`N = ${n}: hızlanma ${num(S(s0,n))}.`,`N = ${n}: speedup ${num(S(s0,n))}.`),cols(i+1)))},
   {t:_('Seri bölümün bedeli','The price of the serial part'),cam:[8,42],key:2,body:[
     _('N büyüdükçe paralel bölümün süresi küçülür, seri bölüm aynı kalır. Sonunda toplam süreyi seri bölüm belirler.','As N grows the parallel part takes less time while the serial part stays. Eventually the serial part dominates the total.'),
     _(`s = %5 ve 8 çekirdekte hızlanma ${num(S(.05,8))}; s = %50 olursa yalnız ${num(S(.5,8))}. Bu yüzden önce seri bölümü küçültmek gerekir.`,`With s = 5% on 8 cores the speedup is ${num(S(.05,8))}; with s = 50% it is only ${num(S(.5,8))}. So shrink the serial part first.`)],
    frames:[[.25,2],[.25,8],[.05,8],[.5,8]].map(([s,n])=>F(_(`Seri pay %${s*100}, ${n} çekirdek: süre tek çekirdektekinin %${Math.round(100/S(s,n))} kadarı.`,`Serial share ${s*100}%, ${n} cores: run time is ${Math.round(100/S(s,n))}% of one core.`),split(s,n)))},
   {t:_('İş parçacığı havuzu','Thread pools'),cam:[8,44],key:1,body:[
     _('Her istek için yeni iş parçacığı açmak zaman alır ve sayı sınırsız büyüyebilir. **Havuz**, baştan belirli sayıda işçi oluşturur; istekler kuyrukta bekler.','Creating a thread per request takes time and the count can grow without bound. A **pool** creates a fixed number of workers up front; requests wait in a queue.'),
     _(`Boşalan işçi sıradaki isteği alır. Örnekte ${W} işçi ve ${dur.length} istek var, parantez içi süre; hepsi t=${pool[end].t} anında biter.`,`A free worker takes the next request. Here there are ${W} workers and ${dur.length} requests, with durations in brackets; all finish at t=${pool[end].t}.`)],
    frames:pick.map(i=>F(pcap(pool[i]),view(pool[i])))}],
  quiz:{q:_('Bir programın %20\'si seri ise sonsuz çekirdekle en fazla kaç kat hızlanabilir?','If 20% of a program is serial, what is the largest speedup with unlimited cores?'),
   a:[_('5 kat','5 times'),_('20 kat','20 times'),_('80 kat','80 times')],ok:0,
   why:_('N sonsuza giderken (1 − s)/N sıfıra yaklaşır ve hızlanma 1/s = 1/0,2 = 5 olur.','As N goes to infinity (1 − s)/N tends to zero, so the speedup is 1/s = 1/0.2 = 5.')}};
});
