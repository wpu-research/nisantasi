lesson(()=>{
  /* temsili model: 60 çerçeve, her sürecin yerelliği 10 sayfa. Kapalı kuyruk ağı (MVA):
     CPU, takas diski (hata başına 5 ms) ve 30 ms’lik öteki G/Ç beklemesi */
  const M=60,W=10,CPU=4,DISK=5,BEKLE=30;
  const ara=f=>f>=W?200:200*(f/W)**5;               // iki hata arasındaki CPU süresi (ms)
  const kullanim=n=>{const d=[CPU,DISK*CPU/ara(M/n)],q=[0,0];let x=0;
    for(let k=1;k<=n;k++){const r=d.map((v,i)=>v*(1+q[i]));x=k/(BEKLE+r[0]+r[1]);r.forEach((v,i)=>q[i]=x*v)}
    return{cpu:x*d[0],disk:Math.min(1,x*d[1])}};
  const NS=[2,4,6,8,10,12,14,16],U=NS.map(n=>({n,...kullanim(n)}));
  const TEPE=U.reduce((b,u)=>u.cpu>b.cpu?u:b,U[0]),SON=U[U.length-1];
  const yz=v=>LANG==='tr'?'%'+Math.round(v*100):Math.round(v*100)+'%';
  /* çalışma kümesi */
  const BAS=[2,5,2,7,5,2,7,5,8,9,8,3,9,8,3,9],DELTA=6;
  const ws=t=>[...new Set(BAS.slice(Math.max(0,t-DELTA),t))].sort((a,b)=>a-b);
  /* sayfa hatası sıklığı: CPU saniyesi başına hata */
  const UST=40,ALT=10,hiz=f=>Math.round(1000/ara(f));
  const ayarla=f=>{const iz=[f];while(hiz(f)>UST)iz.push(++f);while(hiz(f)<ALT)iz.push(--f);return iz};
  const A=ayarla(5),Bz=ayarla(14);

  const sutun=(k,o={})=>{
    const out=[T('yb',-7.4,4.6,0,_('CPU kullanımı','CPU utilisation'),{fs:.4}),T('xb',0,.2,3.2,_('çoklu programlama derecesi (süreç sayısı)','degree of multiprogramming (processes)'),{c:'muted',fs:.38})];
    U.forEach((u,i)=>{const x=-6.3+i*1.8,al=i<k,h=al?u.cpu*4.4+.1:.1,dus=u.n>TEPE.n;
      out.push(B('b'+i,x,0,0,1.3,h,1.3,'',{c:dus?'bad':'p1',ghost:!al,hot:al&&i===k-1,flat:1}),
        B('n'+i,x,0,1.7,1.3,.25,.9,String(u.n),{c:'idle',flat:1,mono:1,fs:.5}));
      if(al)out.push(T('v'+i,x,h+.45,0,yz(u.cpu),{mono:1,fs:.4,c:dus?'bad':'ink'}));
      if(o.disk&&al)out.push(B('dk'+i,x,0,-1.8,1.3,u.disk*4.4+.1,1.1,'',{c:'gold',flat:1,hot:u.disk>.9}))});
    if(o.disk)out.push(T('dl',.4,6.2,-1.8,_('arkada: disk kullanımı','behind: disk utilisation'),{pill:1,fs:.38,c:'ink'}));
    if(o.th)out.push(T('th',5.6,5.6,0,'thrashing',{pill:1,c:'bad',fs:.55}));
    return out};

  const pencere=(t)=>{
    const out=[T('h',0,1.3,-4.6,_('başvuru dizisi · pencere Δ = ','reference string · window Δ = ')+DELTA)];
    BAS.forEach((p,i)=>{const ic=i<t&&i>=t-DELTA;out.push(B('r'+i,-7.5+i,0,-3.2,.85,ic?.8:.35,1.2,String(p),{c:ic?'accent':i<t?'muted':'idle',hot:ic,flat:1,mono:1,fs:.6}))});
    const k=ws(t);
    out.push(P('k',0,1.4,11,3.2,_('çalışma kümesi','working set')));
    [2,3,5,7,8,9].forEach((p,i)=>{const var_=k.includes(p),x=-4.25+i*1.7;
      out.push(B('s'+p,x,.45,1.4,1.4,var_?1:.15,1.6,var_?String(p):'',{c:'p'+(i+1),ghost:!var_,flat:1,mono:1,fs:.7}))});
    out.push(T('w',0,.3,4.6,'t = '+t+' · WSS = '+k.length+'  { '+k.join(', ')+' }',{pill:1,mono:1,fs:.5,c:'accent'}));
    return out};

  const BELLEK=20;
  const kume=(liste,o={})=>{
    const M2=BELLEK,D=liste.reduce((s,q,i)=>s+(o.ask===i||o.yeni===i?0:q),0),out=[];
    let x=-7;
    out.push(T('m',-4.5,3.6,-3,_('çalışma kümeleri (WSS)','working sets (WSS)')));
    liste.forEach((q,i)=>{const h=q*.3,px=-6+i*2;out.push(B('p'+i,o.ask===i?7:px,0,o.ask===i?2.6:-3,1.5,h,1.5,'P'+(i+1)+'\n'+q,{c:'p'+(i+1),face:'front',flat:1,hot:o.yeni===i,ghost:o.ask===i,fs:.46}))});
    let z=-6;liste.forEach((q,i)=>{if(o.ask===i||o.yeni===i)return;const w=q*.55;out.push(B('c'+i,z+w/2,0,1,w-.06,.6,1.8,'P'+(i+1)+': '+q,{c:'p'+(i+1),flat:1,fs:.44,hot:o.yeni===i}));z+=w});
    out.push(B('mem',-6+M2*.55/2,0,3.4,M2*.55,.25,1.4,_('bellek: m = ','memory: m = ')+M2+_(' çerçeve',' frames'),{c:'hw',flat:1,fs:.48}));
    out.push(L('sinir',[[-6+M2*.55,.4,-.4],[-6+M2*.55,.4,4.4]],{c:'bad',plain:1,th:.09}));
    out.push(T('d',1.5,5.6,-3,'D = Σ WSS = '+D+(D>M2?' > ':' ≤ ')+'m = '+M2,{pill:1,mono:1,fs:.52,c:D>M2?'bad':'ok'}));
    if(o.ask!=null)out.push(T('as',7,3,2.6,_('askıya alındı','suspended'),{pill:1,c:'muted',fs:.4}));
    return out};
  const K3=[6,5,7],K4=[6,5,7,8],topla=a=>a.reduce((x,y)=>x+y);

  const PF=(a,b)=>{
    const Y=r=>Math.min(5,Math.log10(r)*2.2),out=[
      B('ust',0,Y(UST),-.6,9,.08,1.2,'',{c:'bad',ghost:1}),B('alt',0,Y(ALT),-.6,9,.08,1.2,'',{c:'ok',ghost:1}),
      T('ut',6.2,Y(UST)+.25,-.6,_('üst sınır ','upper bound ')+UST,{c:'bad',fs:.42}),T('at',6.2,Y(ALT)-.15,-.6,_('alt sınır ','lower bound ')+ALT,{c:'ok',fs:.42}),
      T('yb',-5.6,5.4,-.6,_('hata / CPU saniyesi','faults per CPU second'),{fs:.38,c:'muted'})];
    [[a,A,-2.4,'P1','p1'],[b,Bz,2.4,'P2','p2']].forEach(([j,iz,x,ad,c],i)=>{const f=iz[j],r=hiz(f),h=Math.max(.15,Y(r));
      out.push(B('h'+i,x,0,-.6,1.6,h,1,'',{c:r>UST?'bad':r<ALT?'gold':c,flat:1,hot:r>UST||r<ALT}),T('hv'+i,x,Math.max(h,.6)+.7,-.6,String(r),{pill:1,mono:1,fs:.5}),
        B('f'+i,x,0,2.4,3,.5,1.4,ad+': '+f+_(' çerçeve',' frames'),{c,flat:1,fs:.46}))});
    return out};

  return{id:'thrashing',goal:_('Daha çok süreç çalıştırmak ne zaman işlemciyi boş bırakır?','When does running more processes leave the processor idle?'),
  steps:[
   {t:_('Eğri nerede kırılır?','Where the curve breaks'),cam:[16,28],body:[
     _('Süreç sayısı arttıkça işlemci daha az boş kalır. Ama her sürece düşen çerçeve azalır ve bir noktadan sonra süreçler sürekli sayfa hatası verir.','Adding processes keeps the CPU busier. But each gets fewer frames, and past a point the processes fault all the time.'),
     _('**Thrashing**, sistemin iş yapmaktan çok sayfa taşımakla uğraşmasıdır. Sütunlar temsili bir modelden hesaplanmıştır, ölçüm değildir.','**Thrashing** is when the system spends more effort moving pages than doing work. The columns come from an illustrative model, not from measurements.')],
    frames:[F(_('İki süreç: CPU çoğu zaman G/Ç bekliyor, kullanım ','Two processes: the CPU mostly waits for I/O, utilisation is ')+yz(U[0].cpu)+'.',sutun(1)),
     F(_('Süreç ekledikçe kullanım yükselir.','Utilisation climbs as processes are added.'),sutun(4)),
     F(U.filter(u=>yz(u.cpu)===yz(TEPE.cpu)).map(u=>u.n).join('–')+_(' süreçte tepe: ',' processes give the peak: ')+yz(TEPE.cpu)+'.',sutun(NS.indexOf(TEPE.n)+1)),
     F(SON.n+_(' süreçte kullanım ',' processes: utilisation drops to ')+yz(SON.cpu)+_('’e çöker.','.'),sutun(8,{th:1})),
     F(_('Sebep arkada: disk doymuş, herkes sayfa bekliyor.','The cause is behind: the disk is saturated and everyone waits for pages.'),sutun(8,{th:1,disk:1}))]},
   {t:_('Çalışma kümesi','The working set'),cam:[14,42],body:[
     _('Süreç bir süre küçük bir sayfa grubunda dolaşır, sonra başka bir gruba geçer. Buna **yerellik** denir.','A process stays within a small group of pages for a while, then moves to another. This is **locality**.'),
     _('**Çalışma kümesi**, son Δ başvuruda geçen farklı sayfalardır; büyüklüğü WSS. Δ küçükse yerellik kaçar, büyükse eski yerellikler de sayılır.','The **working set** is the set of distinct pages in the last Δ references; its size is WSS. A small Δ misses the locality, a large one includes old ones.')],
    frames:[6,8,11,14,16].map(t=>{const k=ws(t);return F('t = '+t+_(': pencerede { ',': the window holds { ')+k.join(', ')+' }, WSS = '+k.length+'.',pencere(t))}),key:2},
   {t:_('Toplam talep belleği aşarsa','When demand exceeds memory'),cam:[16,40],body:[
     _('Bütün çalışma kümelerinin toplamı D, toplam çerçeve sayısı m’yi geçerse thrashing başlar.','If the sum of all working sets, D, exceeds the number of frames m, thrashing sets in.'),
     _('İşletim sistemi bu durumda bir süreci **askıya alır** ve çerçevelerini dağıtır. Onu ancak çalışma kümesi de eklenince toplam talep belleğe sığacaksa geri getirir: D + WSS ≤ m.','The operating system then **suspends** a process and hands out its frames. It brings it back only when demand still fits with that working set added: D + WSS ≤ m.')],
    frames:[F(_('Üç süreç sığıyor: ','Three processes fit: ')+K3.join(' + ')+' = '+K3.reduce((a,b)=>a+b)+'.',kume(K3)),
     F(_('P4 başlıyor, 8 çerçevelik çalışma kümesi istiyor.','P4 starts and needs a working set of 8 frames.'),kume(K4,{yeni:3})),
     F(_('D = ','D = ')+K4.reduce((a,b)=>a+b)+_(': bellek yetmiyor, thrashing tehlikesi.',': memory is not enough and thrashing looms.'),kume(K4)),
     F(_('P4 askıda. Dönmesi için yer yok: ','P4 is suspended. No room to return yet: ')+topla(K3)+' + '+K4[3]+' = '+topla(K4)+' > '+BELLEK+'.',kume(K4,{ask:3}))]},
   {t:_('Sayfa hatası sıklığı','Page-fault frequency'),cam:[10,20],body:[
     _('Daha doğrudan bir yol **sayfa hatası sıklığı**nı (PFF) izlemektir. Sıklık üst sınırı geçerse sürece çerçeve eklenir, alt sınırın altına inerse çerçeve alınır.','A more direct method watches the **page-fault frequency** (PFF). Above the upper bound the process gets more frames; below the lower bound some are taken away.'),
     _('Boş çerçeve kalmadıysa yine bir süreç askıya alınır. Sık yapılan hata: thrashing daha hızlı CPU ile çözülmez, bellek ya da süreç sayısı değişmelidir.','If no free frame is left, a process is again suspended. A common mistake: a faster CPU does not cure thrashing; memory or the number of processes must change.')],
    frames:[F(_('P1 çok sık hata veriyor, P2’nin fazlası var.','P1 faults far too often, while P2 has more than it needs.'),PF(0,0)),
     F(_('P1’e bir çerçeve: sıklık ','One more frame for P1: the rate is ')+hiz(A[1])+'.',PF(1,0)),
     F(_('Bir çerçeve daha: ','One more: ')+hiz(A[A.length-1])+_(', artık iki sınırın arasında.',', now between the two bounds.'),PF(A.length-1,0)),
     F(_('P2 alt sınırın altında: çerçevesi azaltılır.','P2 is below the lower bound, so it loses frames.'),PF(A.length-1,2)),
     F(_('P2 de banda girdi. Boşalan ','P2 is in the band too. The ')+(Bz[0]-Bz[Bz.length-1])+_(' çerçeve başkalarına kalır.',' freed frames go to others.'),PF(A.length-1,Bz.length-1))]}],
  quiz:{q:_('CPU kullanımı düşük, takas diski sürekli meşgul. En doğru hamle hangisi?','CPU utilisation is low and the swap disk is constantly busy. What is the right move?'),
   a:[_('Yeni süreç başlatmak','Start more processes'),_('Bir süreci askıya almak','Suspend a process'),_('Daha hızlı CPU takmak','Install a faster CPU')],ok:1,
   why:_('Bu thrashing belirtisidir; süreç sayısını azaltmak kalanlara çerçeve kazandırır.','These are signs of thrashing; fewer processes means more frames for the rest.')}};
});
