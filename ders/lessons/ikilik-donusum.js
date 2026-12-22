lesson(()=>{
  /* bütün sayılar hesaplanır */
  const bin=(v,n=8)=>(v>>>0).toString(2).padStart(n,'0').slice(-n);
  const hex=v=>v.toString(16).toUpperCase();
  const ones=s=>[...s].map((c,i)=>+c?2**(s.length-1-i):0).filter(Boolean);
  const top=a=>a.reduce((p,q)=>p+q,0);
  const signed=s=>top(ones(s))-(s[0]==='1'?2**s.length:0);
  const divide=v=>{const r=[];while(v>0){r.push({n:v,q:v>>1,r:v%2});v>>=1}return r};
  const X=k=>(3.5-k)*1.3,H=k=>.35+k*.42;

  /* 1 ve 2: basamak sütunları. show: kaç sütun görünür; val: bit dizisi; added: toplama taşınan kuvvetler */
  const cols=(show,val,added)=>{
    const n=[];let y=0;
    for(let k=0;k<show;k++){const b=val?+val[7-k]:0;
      n.push(B('col'+k,X(k),0,0,.95,H(k),.95,'',{c:b?'p1':'idle',hot:b,flat:1}),
        T('v'+k,X(k),H(k)+(added&&b&&!added.includes(k)?1.05:.45),0,String(2**k),{c:b?'accent':'ink',fs:.44,mono:1}));
      if(val)n.push(B('bit'+k,X(k),0,1.7,.95,.4,.95,String(b),{c:b?'accent':'idle',hot:b,flat:1,mono:1,fs:.6}))}
    if(added){
      n.push(P('sum',7.3,0,2.2,2.2,_('toplam','sum')));
      for(let k=7;k>=0;k--)if(+val[7-k]){const i=added.indexOf(k);
        if(i<0)n.push(B('add'+k,X(k),H(k),0,.95,.45,.95,String(2**k),{c:'p4',mono:1,fs:.36,face:'front',flat:1,in:1}));
        else{n.push(B('add'+k,7.3,.45+i*.55,0,1.5,.55,1.2,String(2**k),{c:'p4',hot:i===added.length-1,mono:1,fs:.36,face:'front',flat:1}));y=.45+(i+1)*.55}}
      n.push(T('tot',7.3,Math.max(y,.45)+.55,0,'= '+top(added.map(k=>2**k)),{pill:1,c:'accent',mono:1,fs:.5}))}
    return n};

  /* 3: ikiye bölme */
  const div=(v,done,read)=>{
    const D=divide(v),Z=i=>-2.2+i*1.2,n=[B('start',-2.6,0,-3.5,1.8,.5,.95,String(v),{c:'usr',hot:!done,flat:1,mono:1,fs:.55}),
      T('hq',-2.6,.5,-4.6,_('bölme','division'),{fs:.4}),T('hr',1.2,.5,-3.5,_('kalan','remainder'),{fs:.4})];
    D.slice(0,done).forEach((d,i)=>{
      n.push(B('q'+i,-2.6,0,Z(i),3.9,.3,1.05,`${d.n} ÷ 2 = ${d.q}`,{c:'idle',hot:!read&&i===done-1,flat:1,mono:1,fs:.62}),
        B('r'+i,read?-3.3+(D.length-1-i)*1.2:1.2,0,read?3.3:Z(i),.95,.55,.95,String(d.r),{c:'accent',hot:read||i===done-1,flat:1,mono:1,fs:.55}))});
    if(read)n.push(L('up',[[2.4,.15,Z(D.length-1)],[2.4,.15,Z(0)]],{free:1,c:'accent',flow:1,th:.09}),T('um',3.9,.4,(Z(0)+Z(D.length-1))/2,_('aşağıdan\nyukarı oku','read bottom\nto top'),{c:'accent',pill:1,fs:.38}),
      T('res',2.6,.6,3.3,`${v} = ${D.map(d=>d.r).reverse().join('')}₂`,{pill:1,c:'accent',mono:1,fs:.5}));
    return n};

  /* 4: dörtlü gruplar. s: 8 bit, gap: gruplar ayrık mı, hx: hangi onaltılık bloklar açık */
  const grp=(s,{gap=1,hx=[],pad=0,w=0,res,back}={})=>{
    const x=i=>(i-3.5)*1.15+(gap?(i<4?-.75:.75):0),n=[];
    [...s].forEach((c,i)=>{const g=i<4?0:1,on=hx.includes(g);
      n.push(B('b'+i,x(i),0,1,.95,.45,.95,c,{c:+c?'accent':'idle',hot:+c,ghost:i<pad,flat:1,mono:1,fs:.6}));
      if(w)n.push(T('w'+i,x(i),.35,2.7,String(8>>(i%4)),{c:on&&+c?'accent':'muted',mono:1,fs:.44}))});
    [0,1].forEach(g=>{const mid=(x(g*4)+x(g*4+3))/2,v=parseInt(s.slice(g*4,g*4+4),2),on=hx.includes(g);
      if(gap)n.push(B('h'+g,mid,0,-1.6,1.7,on?1.3:.35,1.3,on?hex(v):'?',{c:on?'p5':'idle',hot:on,ghost:!on,flat:1,mono:1,fs:.9}));
      if(on)n.push(T('eq'+g,mid,2.7,-1.6,`${ones(s.slice(g*4,g*4+4)).join('+')||0} = ${v}`,{pill:1,mono:1,fs:.4}))});
    if(res)n.push(T('res',0,.5,back?-3.8:5,res,{pill:1,c:'accent',mono:1,fs:.52}));
    return n};

  /* 5: ikiye tümleyen */
  const two=(s,{flip,w,un,si,note,chg=[]}={})=>{
    const x=i=>(i-3.5)*1.25,n=[];
    [...s].forEach((c,i)=>{n.push(B('t'+i,x(i),0,0,1,.5,1,c,{c:+c?'accent':'idle',hot:chg.includes(i),flat:!chg.includes(i),mono:1,fs:.6}));
      if(w)n.push(T('tw'+i,x(i),.45,1.3,w==='s'&&i===0?'−128':String(128>>i),{c:+c?'accent':'muted',mono:1,fs:.4}))});
    if(note)n.push(T('note',0,1.7,0,note,{pill:1,mono:1,fs:.48}));
    n.push(P('pu',-2.8,3.6,4.6,2.2,_('işaretsiz (unsigned)','unsigned'),{hot:!!un&&!si}),P('ps',2.8,3.6,4.6,2.2,_('işaretli (ikiye tümleyen)','signed (two’s complement)'),{hot:!!si}),
      B('uv',-2.8,.45,3.4,2,.6,1,un?String(top(ones(s))):'',{c:'p3',hot:!!un,ghost:!un,flat:1,mono:1,fs:.55}),
      B('sv',2.8,.45,3.4,2,.6,1,si?String(signed(s)).replace('-','−'):'',{c:'p5',hot:!!si,ghost:!si,flat:1,mono:1,fs:.55}));
    return n};

  const e1='10110100',e2='10011101',o2=ones(e2).map(Math.log2),N=13,five=bin(5),inv=[...five].map(c=>1-c).join(''),neg=bin(parseInt(inv,2)+1),all='11111111';
  const dec=s=>top(ones(s)),plus=s=>ones(s).join(' + ');
  const changed=(a,b)=>[...a].map((c,i)=>c!==b[i]?i:-1).filter(i=>i>=0);
  const nib=s=>s.slice(0,4)+' '+s.slice(4);

  return{id:'ikilik-donusum',goal:_('Bir sayıyı ikilik, onluk ve onaltılık arasında nasıl çeviririz?','How do we convert a number between binary, decimal and hexadecimal?'),
  steps:[
   {t:_('Basamak değerleri','Place values'),cam:[18,30],body:[
     _('Bir transistör iki durumdan birindedir, bu yüzden bilgisayar yalnız 0 ve 1 ile sayar. Her basamağa **bit**, sekiz bite **bayt** denir.','A transistor is in one of two states, so a computer counts with 0 and 1 only. Each digit is a **bit**, and eight bits make a **byte**.'),
     _('Onluk sistemde basamaklar 10’un kuvvetidir; ikilikte 2’nin kuvvetidir: sağdan 1, 2, 4, 8, 16, 32, 64, 128. Sütun boyları temsilidir.','In decimal a position is a power of 10; in binary it is a power of 2: from the right 1, 2, 4, 8, 16, 32, 64, 128. Column heights are only illustrative.')],
    frames:[F(_('En sağdaki basamak 1 değerindedir (bit 0).','The rightmost position is worth 1 (bit 0).'),cols(1)),
     F(_('Sola her adımda değer ikiye katlanır: 1, 2, 4, 8.','Each step to the left doubles the value: 1, 2, 4, 8.'),cols(4)),
     F(_('Sekiz basamak: bit 7’nin değeri 128.','Eight positions: bit 7 is worth 128.'),cols(8)),
     F(_('Bitleri basamakların altına yaz. 1 olan sütun sayılır, 0 olan sayılmaz.','Write the bits under the positions. A column with 1 counts, one with 0 does not.'),cols(8,e1)),
     F(_(`${nib(e1)}₂ = ${plus(e1)} = ${dec(e1)}`,`${nib(e1)}₂ = ${plus(e1)} = ${dec(e1)}`),cols(8,e1),T('r',0,.3,4.6,`${plus(e1)} = ${dec(e1)}`,{pill:1,c:'accent',mono:1,fs:.5}))]},
   {t:_('İkilikten onluğa: topla','Binary to decimal: add'),cam:[18,30],key:5,body:[
     _('Yöntem tek cümle: basamak değerlerini bitlerin üstüne yaz, altında 1 olanları topla. Örnek: 1101₂ = 8 + 4 + 1 = 13.','The method in one line: write the place values above the bits and add those that sit over a 1. Example: 1101₂ = 8 + 4 + 1 = 13.'),
     _('8 bitin en büyüğü 1111 1111₂ = 255’tir. n bit ile 2ⁿ farklı desen yazılır: 0’dan 2ⁿ − 1’e.','The largest 8-bit value is 1111 1111₂ = 255. With n bits there are 2ⁿ patterns: 0 up to 2ⁿ − 1.')],
    frames:[0,1,2,3,4,5].map(j=>{const a=o2.slice(0,j),s=top(a.map(k=>2**k));
      return F(j===0?_(`Örnek: ${nib(e2)}₂. Her 1’in değeri sütununun üstünde bekliyor.`,`Example: ${nib(e2)}₂. The value of every 1 waits above its column.`):j===o2.length?_(`Son blok da eklendi: ${nib(e2)}₂ = ${s}.`,`The last block is in: ${nib(e2)}₂ = ${s}.`):_(`${2**o2[j-1]} eklendi, ara toplam ${s}.`,`${2**o2[j-1]} added, running total ${s}.`),cols(8,e2,a))})},
   {t:_('Onluktan ikiliğe: 2’ye böl','Decimal to binary: divide by 2'),cam:[14,52],body:[
     _('Sayıyı 2’ye böl, kalanı yaz, bölümü tekrar böl. Bölüm 0 olunca dur.','Divide the number by 2, note the remainder, then divide the quotient again. Stop when the quotient is 0.'),
     _(`Sık yapılan hata: kalanları yukarıdan aşağı okumak. İlk kalan en sağdaki bittir, bu yüzden **aşağıdan yukarı** okunur.`,`Common mistake: reading the remainders top to bottom. The first remainder is the rightmost bit, so you read **bottom to top**.`)],
    frames:[F(_(`${N} sayısını ikiliğe çevirelim.`,`Let us convert ${N} to binary.`),div(N,0)),
     ...divide(N).map((d,i)=>F(_(`${d.n} ÷ 2: bölüm ${d.q}, kalan ${d.r}.`+(d.q?'':' Bölüm 0, dur.'),`${d.n} ÷ 2: quotient ${d.q}, remainder ${d.r}.`+(d.q?'':' Quotient 0, stop.')),div(N,i+1))),
     F(_(`Son kalan en sola gider: ${N} = ${bin(N,4)}₂. Sağlama: ${plus(bin(N,4))} = ${N}.`,`The last remainder goes leftmost: ${N} = ${bin(N,4)}₂. Check: ${plus(bin(N,4))} = ${N}.`),div(N,divide(N).length,1))]},
   {t:_('İkilik ve onaltılık: dörtlü gruplar','Binary and hex: groups of four'),cam:[10,44],key:3,body:[
     _('**Onaltılık** (hex) taban 16’dır: 0–9, sonra A=10, B=11, C=12, D=13, E=14, F=15. Bir hex hanesi tam 4 bittir, bir bayt iki hanedir.','**Hexadecimal** is base 16: 0–9, then A=10, B=11, C=12, D=13, E=14, F=15. One hex digit is exactly 4 bits, so a byte is two digits.'),
     _(`Bitleri **sağdan** dörderli grupla, soldaki eksikleri 0 ile doldur. Hex’ten ikiliğe dönerken her haneyi 4 bit olarak aç: 0x2F = ${nib(bin(0x2F))}₂.`,`Group the bits in fours **from the right** and pad the left with zeros. From hex to binary, expand each digit into 4 bits: 0x2F = ${nib(bin(0x2F))}₂.`)],
    frames:[F(_(`Sekiz bit yan yana: ${e1}₂. Okuması zor.`,`Eight bits in a row: ${e1}₂. Hard to read.`),grp(e1,{gap:0})),
     F(_('Sağdan başlayıp dörderli iki gruba ayır.','Starting from the right, split them into two groups of four.'),grp(e1,{w:1})),
     F(_('Sağ grup 0100: yalnız 4’ün altında 1 var, hane 4.','The right group is 0100: only the 4 has a 1, so the digit is 4.'),grp(e1,{w:1,hx:[1]})),
     F(_(`Sol grup 1011: 8+2+1 = 11, yani B. Sonuç 0x${hex(dec(e1))} = ${dec(e1)}.`,`The left group is 1011: 8+2+1 = 11, that is B. Result 0x${hex(dec(e1))} = ${dec(e1)}.`),grp(e1,{w:1,hx:[0,1],res:`${nib(e1)}₂ = 0x${hex(dec(e1))}`})),
     F(_(`Ters yön: 0x3C’de 3 = 0011, C = 1100. Onluk: 3×16 + 12 = ${0x3C}.`,`The other way: in 0x3C, 3 = 0011 and C = 1100. In decimal 3×16 + 12 = ${0x3C}.`),grp(bin(0x3C),{w:1,hx:[0,1],res:`0x3C = ${nib(bin(0x3C))}₂`})),
     F(_('6 bitlik 101101: sola iki 0 ekle, sonra grupla. Sonuç 0x2D.','The 6-bit 101101: add two zeros on the left, then group. Result 0x2D.'),grp(bin(0x2D),{w:1,hx:[0,1],pad:2,res:`101101₂ = 0x${hex(0x2D)} = ${0x2D}`}))]},
   {t:_('İkiye tümleyen: eksi sayılar','Two’s complement: negative numbers'),cam:[10,44],key:4,body:[
     _('Bir sayının eksisini almak için bütün bitleri ters çevir, sonra 1 ekle. Bu gösterime **ikiye tümleyen** denir; en soldaki bit 1 ise sayı eksidir.','To negate a number, invert every bit and then add 1. This is **two’s complement**; if the leftmost bit is 1 the number is negative.'),
     _('Aynı bit deseni, en soldaki bit 1 ise işaretli ve işaretsiz okunuşta farklı, 0 ise aynı sayıdır. 8 bitte aralık işaretsiz 0…255, işaretli −128…127: eksiler bir fazladır.','With the leftmost bit 1 a pattern reads differently signed and unsigned; with 0 it reads the same. With 8 bits the range is 0…255 unsigned and −128…127 signed: there is one extra negative.')],
    frames:[F(_(`+5 = ${nib(five)}₂. Bundan −5’i elde edeceğiz.`,`+5 = ${nib(five)}₂. We will turn it into −5.`),two(five,{note:'+5'})),
     F(_(`1. adım: her biti ters çevir: ${nib(inv)}.`,`Step 1: invert every bit: ${nib(inv)}.`),two(inv,{note:_('ters çevir','invert'),chg:changed(five,inv)})),
     F(_(`2. adım: 1 ekle: ${nib(neg)}.`,`Step 2: add 1: ${nib(neg)}.`),two(neg,{note:'+1',chg:changed(inv,neg)})),
     F(_(`İşaretsiz okursan bütün basamaklar artıdır: ${dec(neg)}.`,`Read as unsigned, every position is positive: ${dec(neg)}.`),two(neg,{w:'u',un:1,note:nib(neg)})),
     F(_(`İşaretli okursan en sol basamak −128’dir: −128 + ${dec(neg)-128} = ${signed(neg)}.`.replace(' = -',' = −'),`Read as signed, the leftmost position is −128: −128 + ${dec(neg)-128} = ${signed(neg)}.`.replace(' = -',' = −')),two(neg,{w:'s',un:1,si:1,note:nib(neg)})),
     F(_(`${nib(all)}: işaretsiz ${dec(all)}, işaretli −${-signed(all)}. Desen aynı, yorum farklı.`,`${nib(all)}: unsigned ${dec(all)}, signed −${-signed(all)}. Same pattern, different reading.`),two(all,{w:'s',un:1,si:1,note:nib(all),chg:changed(neg,all)}))]}],
  quiz:{q:_('8 bitlik 1111 1100 deseni ikiye tümleyen olarak hangi sayıdır?','What is the 8-bit pattern 1111 1100 in two’s complement?'),
   a:['252','−4','−124'],ok:1,
   why:_(`En sol bit 1, sayı eksidir: −128 + 64 + 32 + 16 + 8 + 4 = ${signed('11111100')}. 252 aynı desenin işaretsiz okunuşudur.`.replace('-4','−4'),`The leftmost bit is 1, so it is negative: −128 + 64 + 32 + 16 + 8 + 4 = ${signed('11111100')}. 252 is the unsigned reading.`.replace('-4','−4'))}};
});
