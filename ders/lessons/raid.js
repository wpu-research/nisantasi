lesson(()=>{
  const bit=v=>v.toString(2).padStart(4,'0');
  const xor=a=>a.reduce((s,v)=>s^v,0);
  const D=[0b1011,0b0110,0b0101], PAR=xor(D), KURTAR=xor([D[0],D[2],PAR]);
  const N=6, TB=4;
  const KAP={'RAID 0':N*TB,'RAID 5':(N-1)*TB,'RAID 6':(N-2)*TB,'RAID 10':N/2*TB};

  /* diskler: her sütun bir disk, üstünde şeritler. cell: etiket, '!' ile eşlik */
  const dizi=(cols,o={})=>{
    const n=cols.length,gap=o.gap||2.6,x=i=>(i-(n-1)/2)*gap;
    return[cols.map((col,i)=>{const bad=(o.bad||[]).includes(i);return[
        P('d'+i,x(i),0,2.1,2.2,(bad?'✗ ':'')+_('Disk ','Disk ')+i,{hot:bad}),
        col.map((c,j)=>{if(c==null)return 0;const par=c[0]==='!',lab=par?c.slice(1):c,hot=(o.hot||[]).includes(i+'.'+j);
          return B('c'+i+'_'+j,x(i),.45+(col.length-1-j)*.72,0,1.7,.62,1.5,bad&&!o.geri?'?':lab,{c:bad&&!o.geri?'bad':par?'p4':'p'+(1+(o.renk?o.renk(lab):2)),hot,face:'front',flat:1,ghost:c==='',fs:.42,mono:1})})]}),
      o.pairs&&o.pairs.map(([a,b,s],k)=>[B('br'+k,(x(a)+x(b))/2,0,2.0,x(b)-x(a)+1.6,.25,.5,'',{c:'dark'}),T('bt'+k,(x(a)+x(b))/2,.3,3.1,s,{pill:1,fs:.4})]),
      o.not&&T('not',0,o.ny||4.4,0,o.not,{pill:1,c:o.nc||'accent',fs:.46,mono:o.mono})]};

  const renk=l=>({A:0,B:1,C:2,D:4,P:3,Q:4}[l[0]]??2);
  const raid0=(o={})=>dizi([['A1','A5'],['A2','A6'],['A3','A7'],['A4','A8']],{renk,...o});
  const raid1=(a,b,o={})=>dizi([a,b],{renk,gap:3,...o});
  const stripe=(o={})=>dizi([['A1','B1','C1','!Pd'],['A2','B2','!Pc','D1'],['A3','!Pb','C2','D2'],['!Pa','B3','C3','D3']],{renk,...o});
  const par=(vals,o={})=>dizi(vals.map((v,i)=>[(i===3?'!':'')+v]),{renk:()=>2,gap:3,...o});

  const kapasite=(k,extra)=>Object.entries(KAP).map(([nm,v],i)=>{const x=-4.8+i*3.2,on=i<k,h=on?v/(N*TB)*5:.25;
    return[B('k'+i,x,0,0,2,h,2,'',{c:'p'+(i+1),ghost:!on,hot:on&&i===k-1,flat:1}),T('kv'+i,x,h+.6,0,on?v+' TB':'?',{pill:1,mono:1,fs:.5}),T('kn'+i,x,.2,2.3,nm,{pill:1,fs:.42})]});

  const yedek=(o={})=>[
    P('src',-2.6,0,6,3,_('RAID 1 çifti','RAID 1 pair')),
    [0,1].map(i=>[B('dk'+i,-4+i*2.8,.45,0,2,.5,2,'',{c:'hw',flat:1}),o.has&&M('doc','f'+i,-4+i*2.8,.95,0,{s:1.3})]),
    P('bk',6,0,3.2,3,_('Ayrı yedek','Separate backup')),M('doc','fb',6,.45,0,{s:1.3,hot:o.geri}),
    o.sil&&T('sl',-2.6,3.4,0,_('dosya silindi','file deleted'),{pill:1,c:'bad',fs:.5}),
    o.geri&&L('gl',[[4.3,.3,0],[.7,.3,0]],{c:'ok',flow:1,th:.1})];

  return{id:'raid',goal:_('Birkaç disk birlikte çalışınca hız ve dayanıklılık nasıl kazanılır, bedeli nedir?','How do several disks working together gain speed and resilience, and at what price?'),
  steps:[
   {t:_('RAID 0 ve RAID 1','RAID 0 and RAID 1'),body:[
     _('**RAID 0** veriyi şeritlere bölüp disklere dağıtır (striping). Hız ve tam kapasite verir, yedeklilik yoktur: tek disk bozulursa dizi gider.','**RAID 0** splits data into stripes across disks. It gives speed and full capacity but no redundancy: one failed disk loses the array.'),
     _('**RAID 1** her bloğun kopyasını ikinci diske de yazar (aynalama). Kapasite yarıya iner, ama bir disk bozulsa veri durur.','**RAID 1** writes a copy of every block to a second disk (mirroring). Usable capacity halves, but the data survives one disk failure.')],
    frames:[F(_('RAID 0: ardışık bloklar sırayla dört diske dağılır.','RAID 0: consecutive blocks are dealt out over four disks.'),raid0()),
     F(_('A1–A4 aynı anda okunabilir: dört disk birlikte çalışır.','A1–A4 can be read at once: four disks work together.'),raid0({hot:['0.0','1.0','2.0','3.0']})),
     F(_('Disk 2 bozuldu: A3 ve A7 yok, dosyalar kullanılamaz.','Disk 2 fails: A3 and A7 are gone and the files are unusable.'),raid0({bad:[2]})),
     F(_('RAID 1: iki disk birbirinin aynısıdır.','RAID 1: the two disks are identical.'),raid1(['A1','A2','A3'],['A1','A2','A3'])),
     F(_('Disk 0 bozulsa da bütün bloklar Disk 1’de durur.','Even if disk 0 fails, every block is still on disk 1.'),raid1(['A1','A2','A3'],['A1','A2','A3'],{bad:[0],hot:['1.0','1.1','1.2']}))]},
   {t:_('Eşlik ve XOR','Parity and XOR'),body:[
     _('**Eşlik** (parity), veri bloklarının bit bit XOR’udur: P = D0 ⊕ D1 ⊕ D2. Bir blok kaybolursa kalanların ve P’nin XOR’u onu geri verir.','**Parity** is the bitwise XOR of the data blocks: P = D0 ⊕ D1 ⊕ D2. If one block is lost, XORing the rest with P brings it back.'),
     _('Örnek 4 bit: '+D.map(bit).join(' ⊕ ')+' = '+bit(PAR)+'. Her sütunda 1 sayısı tekse eşlik biti 1 olur.','A 4-bit example: '+D.map(bit).join(' ⊕ ')+' = '+bit(PAR)+'. A parity bit is 1 when its column holds an odd number of ones.')],
    frames:[F(_('Üç veri diski; dördüncü disk eşlik için.','Three data disks; the fourth is for parity.'),par([bit(D[0]),bit(D[1]),bit(D[2]),'....'],{hot:['0.0','1.0','2.0']})),
     F(_('XOR hesaplanır: P = '+bit(PAR)+'.','The XOR is computed: P = '+bit(PAR)+'.'),par([...D.map(bit),bit(PAR)],{hot:['3.0'],not:D.map(bit).join(' ⊕ ')+' = '+bit(PAR),mono:1,ny:2.8})),
     F(_('Disk 1 bozuldu: D1 okunamıyor.','Disk 1 fails: D1 cannot be read.'),par([...D.map(bit),bit(PAR)],{bad:[1]})),
     F(_('Kalan üç değerin XOR’u alınır: '+bit(KURTAR)+'.','XOR the three surviving values: '+bit(KURTAR)+'.'),par([...D.map(bit),bit(PAR)],{bad:[1],hot:['0.0','2.0','3.0'],not:[D[0],D[2],PAR].map(bit).join(' ⊕ ')+' = '+bit(KURTAR),mono:1,ny:2.8})),
     F(_('D1 yeni diske yeniden yazılır. Kaybolan değerin aynısıdır.','D1 is rebuilt onto a new disk, identical to the lost value.'),par([...D.map(bit),bit(PAR)],{hot:['1.0'],not:'D1 = '+bit(KURTAR),mono:1,nc:'ok',ny:2.8}))]},
   {t:_('RAID 5: dağıtılmış eşlik','RAID 5: distributed parity'),body:[
     _('**RAID 5** eşliği tek diskte toplamaz, şeritten şeride başka diske koyar. Böylece eşlik yazmaları tek diske yığılmaz. Bir disk kaybına dayanır.','**RAID 5** does not keep parity on one disk but moves it from stripe to stripe. Parity writes therefore do not pile up on one disk. It survives one disk loss.'),
     _('Küçük bir yazma 4 G/Ç eder: eski veri ve eski eşlik okunur, yeni veri ve yeni eşlik yazılır. P’ = P ⊕ eski ⊕ yeni.','A small write costs 4 I/Os: read old data and old parity, write new data and new parity. P’ = P ⊕ old ⊕ new.')],
    frames:[F(_('Her şeritte bir eşlik bloğu var; yeri her seferinde kayar.','Each stripe holds one parity block, and its place rotates.'),stripe()),
     F(_('A şeridinin eşliği (Pa) Disk 3’te.','The parity of stripe A (Pa) is on disk 3.'),stripe({hot:['0.0','1.0','2.0','3.0']})),
     F(_('A1 güncellenecek: önce eski A1 ve eski Pa okunur.','To update A1, the old A1 and old Pa are read first.'),stripe({hot:['0.0','3.0'],not:_('2 okuma','2 reads')})),
     F(_('Sonra yeni A1 ve yeni Pa yazılır: toplam 4 G/Ç.','Then the new A1 and new Pa are written: 4 I/Os in total.'),stripe({hot:['0.0','3.0'],not:_('2 okuma + 2 yazma','2 reads + 2 writes')})),
     F(_('Disk 1 bozulursa her şeridin eksiği kalan üçünden hesaplanır.','If disk 1 fails, each stripe’s missing block is computed from the other three.'),stripe({bad:[1]}))]},
   {t:_('RAID 6 ve RAID 10','RAID 6 and RAID 10'),body:[
     _('**RAID 6** her şeritte iki bağımsız eşlik (P ve Q) tutar; iki disk kaybına dayanır. En az 4 disk ister. Q yalnız XOR değildir.','**RAID 6** keeps two independent parities (P and Q) per stripe and survives two disk losses. It needs at least 4 disks. Q is not a plain XOR.'),
     _('**RAID 10** (1+0) aynalı çiftlerin üzerine şeritleme yapar. Her çiftten bir disk bozulabilir; aynı çiftin iki diski giderse veri kaybolur.','**RAID 10** (1+0) stripes over mirrored pairs. One disk in each pair may fail; losing both disks of a pair loses data.')],
    frames:[F(_('RAID 6: şerit başına iki eşlik bloğu.','RAID 6: two parity blocks per stripe.'),dizi([['A1','B1'],['A2','!Pb'],['!Pa','!Qb'],['!Qa','B2']],{renk})),
     F(_('İki disk birden bozulsa da P ve Q ile eksikler çözülür.','Even with two disks gone, P and Q recover the missing blocks.'),dizi([['A1','B1'],['A2','!Pb'],['!Pa','!Qb'],['!Qa','B2']],{renk,bad:[0,2]})),
     F(_('RAID 10: iki aynalı çift, veri çiftler arasında şeritlenir.','RAID 10: two mirrored pairs, with data striped across them.'),dizi([['A1','A3'],['A1','A3'],['A2','A4'],['A2','A4']],{renk,pairs:[[0,1,_('ayna 1','mirror 1')],[2,3,_('ayna 2','mirror 2')]]})),
     F(_('Her çiftten birer disk gitse de veri tamdır.','Losing one disk from each pair still leaves all the data.'),dizi([['A1','A3'],['A1','A3'],['A2','A4'],['A2','A4']],{renk,bad:[0,3],hot:['1.0','1.1','2.0','2.1'],pairs:[[0,1,_('ayna 1','mirror 1')],[2,3,_('ayna 2','mirror 2')]]})),
     F(_('Aynı çiftin iki diski giderse A1 ve A3 kaybolur.','If both disks of one pair go, A1 and A3 are lost.'),dizi([['A1','A3'],['A1','A3'],['A2','A4'],['A2','A4']],{renk,bad:[0,1],pairs:[[0,1,_('ayna 1','mirror 1')],[2,3,_('ayna 2','mirror 2')]]}))]},
   {t:_('Kapasite ve yedek','Capacity and backup'),cam:[22,28],key:1,body:[
     _(N+' adet '+TB+' TB disk: RAID 0 = N, RAID 5 = N−1, RAID 6 = N−2, RAID 10 = N/2 disk kadar kullanılabilir alan verir.','With '+N+' disks of '+TB+' TB the usable space is: RAID 0 = N, RAID 5 = N−1, RAID 6 = N−2, RAID 10 = N/2 disks’ worth.'),
     _('**RAID yedek değildir.** Silme, fidye yazılımı ya da bozuk yazılım değişikliği bütün kopyalara aynen uygulanır. Ayrı ve geçmişe dönülebilen yedek gerekir.','**RAID is not a backup.** A deletion, ransomware or a buggy write is applied to every copy at once. You need a separate backup that lets you go back in time.')],
    frames:[F(_('Toplam ham alan '+N*TB+' TB. RAID 0 hepsini kullandırır.','Raw space is '+N*TB+' TB. RAID 0 lets you use all of it.'),kapasite(1)),
     F(_('RAID 5: '+KAP['RAID 5']+' TB, RAID 6: '+KAP['RAID 6']+' TB, RAID 10: '+KAP['RAID 10']+' TB.','RAID 5: '+KAP['RAID 5']+' TB, RAID 6: '+KAP['RAID 6']+' TB, RAID 10: '+KAP['RAID 10']+' TB.'),kapasite(4)),
     F(_('Aynalanmış çiftte dosya iki diskte de var.','On a mirrored pair the file exists on both disks.'),yedek({has:1})),
     F(_('Dosya silinince iki kopyadan da silinir.','Deleting the file removes it from both copies.'),yedek({sil:1})),
     F(_('Geri getiren, ayrı tutulan yedektir.','What brings it back is the separate backup.'),yedek({has:1,geri:1}))]}],
  quiz:{q:_('4 TB’lık 5 diskle kurulan RAID 5’in kullanılabilir kapasitesi ve dayandığı disk kaybı nedir?','For RAID 5 built from five 4 TB disks, what are the usable capacity and the number of disk failures tolerated?'),
   a:['20 TB, 0','16 TB, 1','12 TB, 2'],ok:1,
   why:_('Bir disklik alan eşliğe gider: (5−1) × 4 = 16 TB; tek disk kaybı XOR ile kurtarılır.','One disk’s worth goes to parity: (5−1) × 4 = 16 TB, and one lost disk is recovered by XOR.')}};
});
