lesson(()=>{
  /* küçük ifade değerlendirici: ' değil, yan yana AND, + OR, ⊕ XOR */
  const ev=(s,env)=>{let i=0;const q=s.replace(/\s/g,''),
    or=()=>{let v=xor();while(q[i]==='+'){i++;v|=xor()}return v},xor=()=>{let v=and();while(q[i]==='⊕'){i++;v^=and()}return v},
    and=()=>{let v=atom();while(i<q.length&&/[a-z01(]/.test(q[i]))v&=atom();return v},
    atom=()=>{let v;if(q[i]==='('){i++;v=or();i++}else{const ch=q[i++];v=/[01]/.test(ch)?+ch:env[ch]}while(q[i]==="'"){i++;v^=1}return v};
    return or()};
  const rows=names=>[...Array(2**names.length)].map((u,r)=>Object.fromEntries(names.map((n,i)=>[n,r>>(names.length-1-i)&1])));
  /* devre: {i:{ad:[x,z]}, g:{id:{t,x,z,a:[kaynak..],via:[x..],tag}}, o:{x,z,from,ad}, rail} */
  const OP={and:(a,b)=>a&b,or:(a,b)=>a|b,not:a=>a^1,nand:(a,b)=>(a&b)^1,nor:(a,b)=>(a|b)^1,xor:(a,b)=>a^b,xnor:(a,b)=>a^b^1};
  const OUT={and:.7,or:.75,not:.35,nand:.9,nor:.95,xor:.75,xnor:.95};
  const value=(c,env,n)=>n in c.i?env[n]:OP[c.g[n].t](...c.g[n].a.map(s=>value(c,env,s)));
  const circ=(c,env,{tags=1}={})=>{
    const out=[],val=n=>env?value(c,env,n):0,at=n=>n in c.i?c.i[n]:[c.g[n].x+OUT[c.g[n].t],c.g[n].z],taps={};
    const wire=(id,src,pts)=>{const v=val(src),p=pts.filter((q,i)=>!i||Math.abs(q[0]-pts[i-1][0])+Math.abs(q[1]-pts[i-1][1])>.02);
      out.push(L(id,p.map(q=>[q[0],.2,q[1]]),{plain:1,c:v?'accent':'muted',flow:v,th:v?.07:.055}))};
    const to=(id,src,p,via)=>{const s=at(src);
      if(c.rail&&src in c.i){(taps[src]=taps[src]||[]).push(p[1]);wire(id,src,[s,[s[0],p[1]],p])}
      else{const x=via??(s[0]+p[0])/2;wire(id,src,[s,[x,s[1]],[x,p[1]],p])}};
    for(const[n,v]of Object.entries(c.i))out.push(B('in_'+n,v[0],0,v[1],1.3,.5,.85,env?`${n} = ${env[n]}`:n,{c:env&&env[n]?'accent':'usr',hot:env&&env[n],flat:1,mono:1,fs:.44}));
    for(const[id,g]of Object.entries(c.g)){
      g.a.forEach((s,k)=>to(`w_${id}_${k}`,s,g.a.length===1?[g.x-.45,g.z]:[g.x-.6,g.z+(k?.33:-.33)],g.via&&g.via[k]));
      out.push(M(g.t,id,g.x,0,g.z,{label:g.t.toUpperCase(),hot:!!val(id)||!!g.hl}));
      if(tags&&g.tag)out.push(T('tg_'+id,g.x+(g.dx??1.1),g.ty??.85,g.z+(g.dz||0),g.tag+(env&&tags>1?' = '+val(id):''),{pill:1,mono:1,c:val(id)?'accent':'ink',fs:.4}))}
    if(c.o){to('w_out',c.o.from,[c.o.x,c.o.z],c.o.via);
      out.push(M('lamp','lamp',c.o.x,0,c.o.z,{hot:!!val(c.o.from)}),T('ol',c.o.x,1.85,c.o.z,c.o.ad+(env?' = '+val(c.o.from):''),{pill:1,mono:1,c:val(c.o.from)?'accent':'ink',fs:.44}))}
    for(const[n,zs]of Object.entries(taps)){const far=Math.max(...zs);[...new Set(zs)].filter(z=>z<far).forEach((z,k)=>out.push(B(`j_${n}_${k}`,c.i[n][0],.1,z,.24,.22,.24,'',{c:env&&env[n]?'accent':'hw',hot:env&&env[n],flat:1,in:1,r:.1})))}
    return out};
  /* doğruluk tablosu: x boyunca sütunlar, z boyunca satırlar */
  const tbl=(x0,z0,heads,data,{w=[],hr=-1,hc=-1,dz=.74}={})=>{let x=x0;return heads.map((h,k)=>{const wd=w[k]||.95,cx=x+wd/2;x+=wd;
    return[B('th'+k,cx,0,z0,wd-.08,.24,.66,h,{c:'p5',hot:k===hc,flat:1,mono:1,fs:.42}),
      data.map((r,j)=>B(`td${j}_${k}`,cx,0,z0+(j+1)*dz,wd-.08,.18,.66,r[k]===undefined?'':String(r[k]),{c:j===hr?'accent':k===hc?'p5':'idle',hot:j===hr,flat:1,mono:1,fs:.46}))]})};
  const XYZ={x:[-6.4,-4.6],y:[-5,-4.6],z:[-3.6,-4.6]},three=rows(['x','y','z']);
  const pick=(c,ids,out)=>({...c,g:Object.fromEntries(ids.map(k=>[k,c.g[k]])),o:out?c.o:null});
  const same=(c,f)=>three.forEach(e=>{if(value(c,e,c.o.from)!==ev(f,e))throw Error('devre yanlış: '+f)});
  const note=(x,z,s)=>T('note',x,1.7,z,s,{pill:1,mono:1,c:'accent',fs:.5});
  const bits=e=>`${e.x}${e.y}${e.z}`,row=(x,y,z)=>x*4+y*2+z;

  /* 1: işlem önceliği */
  const P1={rail:1,i:XYZ,g:{n1:{t:'not',x:-1.6,z:1.6,a:['z'],tag:"z'"},a1:{t:'and',x:.8,z:1.27,a:['y','n1'],tag:"yz'"},o1:{t:'or',x:3.4,z:-.4,a:['x','a1'],via:[null,2.2],tag:"x+yz'",dz:-.9,dx:.6}},o:{x:5.8,z:-.4,from:'o1',ad:'f'}};
  const P2={rail:1,i:XYZ,g:{o1:{t:'or',x:-1,z:-1.4,a:['x','y'],tag:'x+y'},n1:{t:'not',x:-1.6,z:1.6,a:['z'],tag:"z'"},a1:{t:'and',x:2.6,z:0,a:['o1','n1'],via:[1.2,1.2],tag:"(x+y)z'",dz:-1.2,dx:.3}},o:{x:5.8,z:-.4,from:'a1',ad:'g'}};
  const F1="x+yz'",G1="(x+y)z'";same(P1,F1);same(P2,G1);
  const e1={x:1,y:0,z:1};

  /* 2: f = xy + x'z */
  const P3={rail:1,i:XYZ,g:{n1:{t:'not',x:-1.8,z:1.27,a:['x'],tag:"x'"},a1:{t:'and',x:.4,z:-1.4,a:['x','y'],tag:'xy'},a2:{t:'and',x:.4,z:1.6,a:['n1','z'],tag:"x'z",dz:1.2,dx:.9},
    o1:{t:'or',x:3.4,z:0,a:['a1','a2'],via:[2,2]}},o:{x:5.8,z:0,from:'o1',ad:'f'}};
  const F3="xy+x'z";same(P3,F3);const e3={x:0,y:0,z:1};

  /* 3: tablodan çarpımların toplamı */
  const ONES=[3,5];
  const term=e=>['x','y','z'].map(v=>e[v]?v:v+"'").join(''),terms=ONES.map(i=>term(three[i])),F4=terms.join('+');
  const P4={rail:1,i:{x:[-4.6,-4.6],y:[-3.2,-4.6],z:[-1.8,-4.6]},g:{nx:{t:'not',x:-.3,z:-2.6,a:['x']},a1:{t:'and',x:1.5,z:-2.3,a:['nx','y']},a2:{t:'and',x:3.5,z:-1.9,a:['a1','z'],tag:terms[0],dz:-.8,dx:.7},
    ny:{t:'not',x:-.3,z:1.9,a:['y']},b1:{t:'and',x:1.5,z:1.5,a:['x','ny']},b2:{t:'and',x:3.5,z:2.4,a:['b1','z'],tag:terms[1],dz:1,dx:.9},
    o1:{t:'or',x:5.6,z:0,a:['a2','b2'],via:[4.6,4.6]}},o:{x:7.3,z:0,from:'o1',ad:'f'}};
  same(P4,F4);three.forEach((e,i)=>{if(ev(F4,e)!==+ONES.includes(i))throw Error('minterm')});
  const mt=({upto=0,hr=-1,c=null,env=null}={})=>[c&&circ(c,env),
    tbl(8.3,-3.6,['x','y','z','f',_('terim','term')],three.map((e,i)=>[e.x,e.y,e.z,+ONES.includes(i),ONES.indexOf(i)>=0&&ONES.indexOf(i)<upto?term(e):undefined]),{w:[.7,.7,.7,.7,1.4],hr,hc:3,dz:.8}),
    !c&&B('hint',1,0,0,6,.3,2,upto?'f = '+terms.slice(0,upto).join(' + '):_("f = 1 olan satırlar?","rows with f = 1?"),{c:upto?'usr':'idle',flat:1,mono:1,fs:.56})];

  /* 4: sadeleştirme */
  const F5="xy+x'y+y'z",F6='y+z';three.forEach(e=>{if(ev(F5,e)!==ev(F6,e))throw Error('sadeleştirme eşdeğer değil')});
  const o2=a=>({t:'or',x:5,z:.5,a,via:[4,4]}),lampF={x:7.2,z:.5,from:'o2',ad:'f'};
  const nY={t:'not',x:-2,z:2,a:['y']},t3={t:'and',x:.2,z:2.33,a:['ny','z'],tag:"y'z",dz:.9,dx:1.3};
  const before={rail:1,i:XYZ,g:{nx:{t:'not',x:-2,z:0,a:['x']},ny:nY,t1:{t:'and',x:.2,z:-2.2,a:['x','y'],tag:'xy',dz:-.6},t2:{t:'and',x:.2,z:.33,a:['nx','y'],tag:"x'y",dz:-.3,dx:1.25},t3,
    o1:{t:'or',x:2.8,z:-1,a:['t1','t2'],via:[1.6,1.6]},o2:o2(['o1','t3'])},o:lampF};
  const mark={...before,g:{...before.g,t1:{...before.g.t1,hl:1},t2:{...before.g.t2,hl:1}}};
  const mid={rail:1,i:XYZ,g:{ny:nY,t3,o2:o2(['y','t3'])},o:lampF};
  const after={rail:1,i:XYZ,g:{o2:o2(['y','z'])},o:lampF};
  same(before,F5);same(mid,"y+y'z");same(after,F6);
  const count=c=>Object.keys(c.g).length,gates=(c,s)=>T('cnt',2,.6,4.4,_(`${count(c)} kapı`,`${count(c)} gate${count(c)>1?'s':''}`),{pill:1,fs:.56,c:s||'ink'});

  /* 5: tabloyla sağlama */
  const Q={i:{y:[-6.4,-1.4],z:[-6.4,1.4]},g:{o2:{t:'or',x:-3.4,z:0,a:['y','z'],tag:'y+z',dz:-1.9,dx:0}},o:{x:-1,z:0,from:'o2',ad:'f'}};
  const chk=(n,{hr=-1,hc=-1,env=null}={})=>[circ(Q,env),
    tbl(1,-3.6,['x','y','z','xy',"x'y","y'z",'f','y+z'],three.map(e=>[e.x,e.y,e.z,...['xy',"x'y","y'z"].map(s=>n>0?ev(s,e):undefined),n>1?ev(F5,e):undefined,n>2?ev(F6,e):undefined]),{w:[.7,.7,.7,.85,.85,.85,.85,1.1],hr,hc,dz:.78})];

  const val=(f,e)=>ev(f,e),r3=row(e3.x,e3.y,e3.z);

  return{id:'fonksiyondan-devreye',goal:_('Bir Boole ifadesi ya da tablo nasıl kapı devresine dönüşür?','How does a Boolean expression or table turn into a gate circuit?'),
  steps:[
   {t:_('İşlem önceliği','Order of operations'),cam:[12,54],key:3,body:[
     _('Gösterim: AND çarpma (xy), OR toplama (x+y), NOT üstteki kesme işareti (x’). Öncelik sırası: **parantez, NOT, AND, OR**.','Notation: AND is a product (xy), OR is a sum (x+y), NOT is a prime (x’). Order of precedence: **parentheses, NOT, AND, OR**.'),
     _('Devrede önce yapılan işlem girişe yakındır, en son yapılan işlem çıkıştaki kapıdır. Parantez bu sırayı değiştirir ve başka bir devre verir.','In the circuit the first operation sits near the inputs, and the last one is the output gate. Parentheses change that order and give a different circuit.')],
    frames:[F(_("f = x + yz' için önce NOT: z’ kurulur.","For f = x + yz' the NOT comes first: build z’."),circ(pick(P1,['n1']),null)),
     F(_('Sonra AND: y ile z’ çarpılır.','Then the AND: y is multiplied by z’.'),circ(pick(P1,['n1','a1']),null)),
     F(_('En son OR: x bu çarpıma eklenir. Çıkış kapısı OR’dur.','The OR comes last: x is added to that product. The output gate is an OR.'),circ(P1,null)),
     F(_(`x=1, y=0, z=1: yz’ = 0, ama x = 1, yani f = ${val(F1,e1)}.`,`x=1, y=0, z=1: yz’ = 0, but x = 1, so f = ${val(F1,e1)}.`),circ(P1,e1)),
     F(_(`Parantezli g = (x+y)z’ başka devredir: aynı girişte g = ${val(G1,e1)}.`,`With parentheses, g = (x+y)z’ is another circuit: same inputs give g = ${val(G1,e1)}.`),circ(P2,e1))]},
   {t:_('Kapı kapı kurmak: xy + x’z','Building gate by gate: xy + x’z'),cam:[12,54],key:4,body:[
     _('f = xy + x’z ifadesinde en son işlem OR’dur; onun iki girişi xy ve x’z çarpımlarıdır. Her çarpım bir AND, her kesme işareti bir NOT ister.','In f = xy + x’z the last operation is the OR; its two inputs are the products xy and x’z. Each product needs an AND, each prime a NOT.'),
     _('Bir değişken birden çok kapıya gidiyorsa telini dallandır. Nokta bağlantıyı gösterir; noktasız kesişen teller bağlı değildir.','When a variable feeds several gates, branch its wire. A dot marks a connection; wires crossing without a dot are not connected.')],
    frames:[F(_('Üç giriş: x, y, z. x iki yerde kullanılacak.','Three inputs: x, y, z. x will be used twice.'),circ(pick(P3,[]),null)),
     F(_('x’ için bir NOT.','One NOT for x’.'),circ(pick(P3,['n1']),null)),
     F(_('İlk çarpım: xy.','First product: xy.'),circ(pick(P3,['n1','a1']),null)),
     F(_('İkinci çarpım: x’z.','Second product: x’z.'),circ(pick(P3,['n1','a1','a2']),null)),
     F(_('İki çarpım OR ile toplanır: f hazır.','The OR adds the two products: f is ready.'),circ(P3,null)),
     F(_(`Deneme x=0, y=0, z=1: xy=0, x’z=1, f = ${val(F3,e3)}.`,`Test x=0, y=0, z=1: xy=0, x’z=1, f = ${val(F3,e3)}.`),circ(P3,e3))]},
   {t:_('Tablodan devreye: çarpımların toplamı','From table to circuit: sum of products'),cam:[10,56],key:4,body:[
     _('Elinde yalnız tablo varsa f=1 olan her satır için bir çarpım yaz: değeri 1 olan değişken olduğu gibi, 0 olan tersli girer. Bu çarpıma **minterm** denir.','If you only have a table, write one product for every row with f=1: a variable that is 1 appears as it is, one that is 0 appears inverted. This product is a **minterm**.'),
     _('Mintermleri OR’la: sonuç **çarpımların toplamıdır** ve tabloyu birebir verir. Sık hata, f=0 satırlarını da yazmaktır.','OR the minterms together: this **sum of products** reproduces the table exactly. A common mistake is to include the rows where f=0 too.')],
    frames:[F(_(`f yalnız ${ONES.length} satırda 1: ${ONES.map(i=>bits(three[i])).join(' ve ')}.`,`f is 1 in only ${ONES.length} rows: ${ONES.map(i=>bits(three[i])).join(' and ')}.`),mt()),
     F(_(`Satır ${bits(three[ONES[0]])}: x=0 tersli, y ve z düz: ${terms[0]}.`,`Row ${bits(three[ONES[0]])}: x=0 is inverted, y and z plain: ${terms[0]}.`),mt({upto:1,hr:ONES[0]})),
     F(_(`Satır ${bits(three[ONES[1]])}: ${terms[1]}. Toplam: f = ${terms.join(' + ')}.`,`Row ${bits(three[ONES[1]])}: ${terms[1]}. Sum: f = ${terms.join(' + ')}.`),mt({upto:2,hr:ONES[1]})),
     F(_(`İlk minterm ${terms[0]}: bir NOT ve art arda iki AND.`,`First minterm ${terms[0]}: one NOT and two ANDs in a row.`),mt({upto:2,c:pick(P4,['nx','a1','a2'])})),
     F(_('İkinci minterm de kurulur, iki sonuç OR’a girer.','Build the second minterm too and feed both into an OR.'),mt({upto:2,c:P4})),
     F(_(`Sağlama: ${bits(three[ONES[0]])} girişinde lamba yanar.`,`Check: with input ${bits(three[ONES[0]])} the lamp lights.`),mt({upto:2,c:P4,env:three[ONES[0]],hr:ONES[0]}))]},
   {t:_('Sadeleştirme: daha az kapı','Simplification: fewer gates'),cam:[12,54],key:4,body:[
     _('f = xy + x’y + y’z olduğu gibi kurulabilir, ama gereksiz kapılıdır. xy + x’y = y(x+x’) = y, çünkü x+x’ = 1.','f = xy + x’y + y’z can be built as it stands, but it wastes gates. xy + x’y = y(x+x’) = y, because x+x’ = 1.'),
     _('Kalan y + y’z = y + z (a + a’b = a + b yasası). Sonuç **f = y + z**: AND’ler ve NOT’lar gider, x’e hiç gerek kalmaz.','What is left, y + y’z, equals y + z (the law a + a’b = a + b). So **f = y + z**: the ANDs and NOTs disappear and x is not needed at all.')],
    frames:[F(_('Önce: ifadenin doğrudan devresi. 3 girişli OR yerine iki OR var.','Before: the direct circuit. Two ORs stand in for one 3-input OR.'),circ(before,null),gates(before)),
     F(_('xy ve x’y: ortak çarpan y. x+x’ = 1 olduğundan toplamları y.','xy and x’y share the factor y. Since x+x’ = 1, their sum is y.'),circ(mark,null),gates(before),note(2.8,-3.8,"xy + x'y = y(x+x') = y")),
     F(_('Üç kapılık o bölüm ve NOT x gider; y doğrudan OR’a bağlanır.','That three-gate part and the NOT for x go; y connects straight to the OR.'),circ(mid,null),gates(mid),note(2.8,-3.8,"f = y + y'z")),
     F(_('y + y’z = y + z: y=1 ise sonuç zaten 1, y=0 ise y’z = z.','y + y’z = y + z: if y=1 the result is 1 anyway, if y=0 then y’z = z.'),circ(after,null),gates(after),note(2.8,-3.8,"y + y'z = y + z")),
     F(_(`Sonra: ${count(before)} kapı yerine ${count(after)} OR. Daha az transistör, daha az gecikme.`,`After: ${count(after)} OR instead of ${count(before)} gates. Fewer transistors, less delay.`),circ(after,null),gates(after,'accent'),note(2.8,-3.8,'f = y + z'))]},
   {t:_('Tabloyla sağlama','Checking with a table'),cam:[10,56],body:[
     _('İki ifade, bütün giriş birleşimlerinde aynı çıkışı veriyorsa **eşdeğerdir**. Sadeleştirmeyi sınavda böyle sağla.','Two expressions are **equivalent** if they give the same output for every input combination. This is how to check a simplification in an exam.'),
     _('Her çarpım için bir ara sütun aç, f sütununu bunların OR’u olarak doldur, sonra sade ifadenin sütunuyla satır satır karşılaştır.','Open a column for each product, fill f as their OR, then compare it row by row with the column of the simplified expression.')],
    frames:[F(_('Ara sütunlar: xy, x’y, y’z.','Helper columns: xy, x’y, y’z.'),chk(1)),
     F(_('f bu üç sütunun OR’u.','f is the OR of those three columns.'),chk(2,{hc:6})),
     F(_('y+z sütunu 8 satırın hepsinde f ile aynı: eşdeğer.','The y+z column matches f in all 8 rows: equivalent.'),chk(3,{hc:7})),
     F(_(`Satır 010: y=1, lamba yanar. f = ${val(F5,{x:0,y:1,z:0})}.`,`Row 010: y=1, the lamp lights. f = ${val(F5,{x:0,y:1,z:0})}.`),chk(3,{hr:row(0,1,0),env:{y:1,z:0}})),
     F(_(`Satır 100: y=0, z=0. x=1 olsa da f = ${val(F5,{x:1,y:0,z:0})}.`,`Row 100: y=0, z=0. Even with x=1, f = ${val(F5,{x:1,y:0,z:0})}.`),chk(3,{hr:row(1,0,0),env:{y:0,z:0}}))]}],
  quiz:{q:_('x + x’y ifadesinin en sade hali hangisidir?','What is the simplest form of x + x’y?'),
   a:['xy','x + y',"x'y"],ok:1,
   why:_('x=1 ise sonuç 1’dir; x=0 ise x’y = y olur. Yani x + x’y = x + y.','If x=1 the result is 1; if x=0 then x’y = y. So x + x’y = x + y.')}};
});
