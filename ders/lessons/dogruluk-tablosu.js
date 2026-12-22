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
      out.push(M(g.t,id,g.x,0,g.z,{label:g.t.toUpperCase(),hot:!!val(id)}));
      if(tags&&g.tag)out.push(T('tg_'+id,g.x+(g.dx??1.1),g.ty??.85,g.z+(g.dz||0),g.tag+(env&&tags>1?' = '+val(id):''),{pill:1,mono:1,c:val(id)?'accent':'ink',fs:.4}))}
    if(c.o){to('w_out',c.o.from,[c.o.x,c.o.z],c.o.via);
      out.push(M('lamp','lamp',c.o.x,0,c.o.z,{hot:!!val(c.o.from)}),T('ol',c.o.x,1.85,c.o.z,c.o.ad+(env?' = '+val(c.o.from):''),{pill:1,mono:1,c:val(c.o.from)?'accent':'ink',fs:.44}))}
    for(const[n,zs]of Object.entries(taps)){const far=Math.max(...zs);[...new Set(zs)].filter(z=>z<far).forEach((z,k)=>out.push(B(`j_${n}_${k}`,c.i[n][0],.1,z,.24,.22,.24,'',{c:env&&env[n]?'accent':'hw',hot:env&&env[n],flat:1,in:1,r:.1})))}
    return out};
  /* doğruluk tablosu: x boyunca sütunlar, z boyunca satırlar */
  const tbl=(x0,z0,heads,data,{w=[],hr=-1,hc=-1,dz=.74}={})=>{let x=x0;return heads.map((h,k)=>{const wd=w[k]||.95,cx=x+wd/2;x+=wd;
    return[B('th'+k,cx,0,z0,wd-.08,.24,.66,h,{c:'p5',hot:k===hc,flat:1,mono:1,fs:.42}),
      data.map((r,j)=>B(`td${j}_${k}`,cx,0,z0+(j+1)*dz,wd-.08,.18,.66,r[k]===undefined?'':String(r[k]),{c:j===hr?'accent':k===hc?'p5':'idle',hot:j===hr,flat:1,mono:1,fs:.46}))]})};
  const two=rows(['x','y']),one=rows(['x']);
  /* tek kapı: anahtarlar, kapı, lamba ve dolan tablo */
  const gate=t=>({i:t==='not'?{x:[-4.6,0]}:{x:[-4.6,-1.3],y:[-4.6,1.3]},g:{g1:{t,x:-1,z:0,a:t==='not'?['x']:['x','y']}},o:{x:2.2,z:0,from:'g1',ad:'f'}});
  const single=(t,row,filled)=>{const c=gate(t),list=t==='not'?one:two;
    return[circ(c,row==null?null:list[row]),
      tbl(4,-1.8,t==='not'?['x','f']:['x','y','f'],list.map((e,j)=>[...Object.values(e),j<filled?value(c,e,'g1'):undefined]),{hr:row??-1})]};

  /* kabarcık: AND + NOT, sonra NAND, NOR, XOR, XNOR */
  const bubble=(t,row,base)=>{const c=t==='andnot'?{i:{x:[-4.6,-1.3],y:[-4.6,1.3]},g:{g1:{t:'and',x:-1.8,z:0,a:['x','y']},g2:{t:'not',x:.5,z:0,a:['g1']}},o:{x:2.6,z:0,from:'g2',ad:'f'}}:gate(t);
    const b=gate(base),name=(t==='andnot'?'nand':t).toUpperCase(),e=two[row];
    return[circ(c,e),tbl(4.2,-1.8,['x','y',base.toUpperCase(),name],two.map(q=>[q.x,q.y,value(b,q,'g1'),value(c,q,c.o.from)]),{w:[.8,.8,1.2,1.4],hr:row,hc:3}),
      T('rule',-1,1.6,-2.6,{andnot:'(xy)\'',nand:'NAND = (xy)\'',nor:'NOR = (x+y)\'',xor:'XOR = x ⊕ y',xnor:'XNOR = (x ⊕ y)\''}[t],{pill:1,mono:1,fs:.46,c:'accent'})]};

  /* üç değişken: f = (x+y)z' */
  const C3={rail:1,i:{x:[-5.6,-3.4],y:[-4.2,-3.4],z:[-2.8,-3.4]},g:{or1:{t:'or',x:-.6,z:-.9,a:['x','y'],tag:'x+y',dx:1.3,dz:-.3},n1:{t:'not',x:-.6,z:1.7,a:['z'],tag:"z'",dx:1.15,dz:.4},
    a1:{t:'and',x:2.4,z:.4,a:['or1','n1'],via:[1,.6]}},o:{x:4.5,z:.4,from:'a1',ad:'f'}};
  const three=rows(['x','y','z']),F3="(x+y)z'";
  three.forEach(e=>{if(ev(F3,e)!==value(C3,e,'a1'))throw Error('devre yanlış')});
  const big=(cols,row,hc)=>[circ(C3,row==null?null:three[row]),
    tbl(5.5,-3.6,['x','y','z','x+y',"z'",'f'],three.map(e=>[e.x,e.y,e.z,cols>0?ev('x+y',e):undefined,cols>1?ev("z'",e):undefined,cols>2?ev(F3,e):undefined]),{w:[.75,.75,.75,1.1,.85,.85],hr:row??-1,hc,dz:.76})];

  /* NAND ile her kapı */
  const N=(x,z,a,o={})=>({t:'nand',x,z,a,...o}),XY={x:[-5.2,-1.6],y:[-5.2,1.6]};
  const NC={
    not:{i:{x:[-4.4,0]},g:{g1:N(-1,0,['x','x'],{via:[-2.6,-2.6]})},o:{x:2.4,z:0,from:'g1',ad:"x'"}},
    and:{i:XY,g:{g1:N(-2,0,['x','y']),g2:N(1.2,0,['g1','g1'],{via:[0,0]})},o:{x:3.8,z:0,from:'g2',ad:'xy'}},
    or:{i:XY,g:{g1:N(-2,-1.6,['x','x'],{via:[-3.6,-3.6]}),g3:N(-2,1.6,['y','y'],{via:[-3.6,-3.6]}),g2:N(1.2,0,['g1','g3'])},o:{x:3.8,z:0,from:'g2',ad:'x+y'}},
    xor:{i:XY,g:{g1:N(-2.6,0,['x','y'],{via:[-3.9,-3.9]}),g2:N(0,-1.4,['x','g1'],{via:[-4.4,-1.3]}),g3:N(0,1.4,['g1','y'],{via:[-1.3,-4.4]}),g4:N(2.7,0,['g2','g3'])},o:{x:5,z:0,from:'g4',ad:'x⊕y'}}};
  const WANT={not:"x'",and:'xy',or:'x+y',xor:'x⊕y'};
  for(const k in NC)rows(Object.keys(NC[k].i)).forEach(e=>{if(value(NC[k],e,NC[k].o.from)!==ev(WANT[k],e))throw Error('NAND devresi yanlış: '+k)});
  const nandS=(k,row)=>{const c=NC[k],list=rows(Object.keys(c.i)),h=c.o.ad;
    return[circ(c,list[row]),tbl(6.2,-1.8,[...Object.keys(c.i),h],list.map(e=>[...Object.values(e),value(c,e,c.o.from)]),{w:k==='not'?[.9,1.1]:[.8,.8,1.2],hr:row,hc:k==='not'?1:2})]};

  const cnt=n=>2**n;
  return{id:'dogruluk-tablosu',goal:_('Bir kapı girişlerine bakıp ne üretir ve bunu tabloyla nasıl yazarız?','What does a gate produce from its inputs, and how do we write that as a table?'),
  steps:[
   {t:_('Kapı nedir? AND','What is a gate? AND'),cam:[14,50],body:[
     _('**Mantık kapısı**, birkaç transistörden yapılmış küçük bir devredir: girişlerindeki 0 ve 1’lere bakıp tek bir kurala göre çıkış üretir.','A **logic gate** is a small circuit made of a few transistors: it looks at the 0s and 1s on its inputs and produces an output by one fixed rule.'),
     _('**Doğruluk tablosu** her giriş birleşimi için çıkışı yazar; n giriş varsa 2ⁿ satır olur. AND çarpma gibi yazılır (xy): yalnız iki giriş de 1 iken 1’dir.','A **truth table** lists the output for every input combination; with n inputs it has 2ⁿ rows. AND is written like a product (xy): it is 1 only when both inputs are 1.')],
    frames:[F(_(`İki anahtar, bir AND kapısı, bir lamba. 2 giriş, ${cnt(2)} satır.`,`Two switches, one AND gate, one lamp. 2 inputs, ${cnt(2)} rows.`),single('and',null,0)),
     ...[0,1,2,3].map(r=>F(_(`x=${two[r].x}, y=${two[r].y}: `+(two[r].x&two[r].y?'iki giriş de 1, lamba yanar.':'en az biri 0, lamba sönük.'),`x=${two[r].x}, y=${two[r].y}: `+(two[r].x&two[r].y?'both inputs are 1, the lamp lights.':'at least one is 0, the lamp stays off.')),single('and',r,r+1)))]},
   {t:_('OR ve NOT','OR and NOT'),cam:[14,50],key:3,body:[
     _('**OR** toplama gibi yazılır (x+y): girişlerden en az biri 1 ise çıkış 1’dir. Mantıkta 1+1 yine 1 eder.','**OR** is written like a sum (x+y): the output is 1 if at least one input is 1. In logic, 1+1 is still 1.'),
     _('**NOT** tek girişlidir ve x’ diye yazılır: 0’ı 1, 1’i 0 yapar. Tek girişli tabloda 2¹ = 2 satır vardır.','**NOT** has a single input and is written x’: it turns 0 into 1 and 1 into 0. A one-input table has 2¹ = 2 rows.')],
    frames:[...[0,1,2,3].map(r=>F(_(`OR: x=${two[r].x}, y=${two[r].y} → ${two[r].x|two[r].y}.`+(r===3?' 1+1 de 1’dir.':''),`OR: x=${two[r].x}, y=${two[r].y} → ${two[r].x|two[r].y}.`+(r===3?' 1+1 is also 1.':'')),single('or',r,r+1))),
     F(_('NOT: giriş 0 iken çıkış 1, lamba yanıyor.','NOT: with input 0 the output is 1 and the lamp is lit.'),single('not',0,1)),
     F(_('Giriş 1 olunca çıkış 0 olur.','When the input becomes 1 the output is 0.'),single('not',1,2))]},
   {t:_('NAND, NOR, XOR, XNOR: kabarcık tersler','NAND, NOR, XOR, XNOR: a bubble inverts'),cam:[14,50],key:1,body:[
     _('Kapının ucundaki küçük daire (**kabarcık**) çıkışı tersle demektir: NAND = AND’in tersi, NOR = OR’un tersi, XNOR = XOR’un tersi.','The small circle on a gate’s tip (the **bubble**) means invert the output: NAND is inverted AND, NOR is inverted OR, XNOR is inverted XOR.'),
     _('Sınav tuzakları: NAND yalnız 1,1 iken 0’dır; NOR yalnız 0,0 iken 1’dir. **XOR** girişler farklıyken, XNOR eşitken 1’dir.','Exam traps: NAND is 0 only for 1,1; NOR is 1 only for 0,0. **XOR** is 1 when the inputs differ, XNOR when they are equal.')],
    frames:[F(_('AND’in arkasına NOT koyarsak sonuç terslenir: x=1, y=1 için 0.','Put a NOT after an AND and the result is inverted: 0 for x=1, y=1.'),bubble('andnot',3,'and')),
     F(_('İkisi tek simgede: NAND. Tablonun son sütunu AND’in tersi.','Both in one symbol: NAND. The last column is AND inverted.'),bubble('nand',3,'and')),
     F(_('NOR: OR’un tersi. Yalnız iki giriş de 0 iken 1.','NOR: inverted OR. It is 1 only when both inputs are 0.'),bubble('nor',0,'or')),
     F(_('XOR: girişler farklıysa 1. OR’dan farkı son satır: 1,1 için 0.','XOR: 1 when the inputs differ. Unlike OR, the last row (1,1) gives 0.'),bubble('xor',2,'or')),
     F(_('XNOR: XOR’un tersi, girişler eşitse 1.','XNOR: inverted XOR, 1 when the inputs are equal.'),bubble('xnor',3,'xor'))]},
   {t:_('Üç değişken: ara sütunlar','Three variables: helper columns'),cam:[10,52],key:4,body:[
     _(`Örnek: f = (x+y)z’. Üç giriş olduğu için tabloda 2³ = ${cnt(3)} satır vardır. Satırları 000’dan 111’e ikilik sayar gibi yaz.`,`Example: f = (x+y)z’. With three inputs the table has 2³ = ${cnt(3)} rows. List them from 000 to 111, like counting in binary.`),
     _('Uzun ifadeyi bir kerede hesaplama: her ara kapı için bir sütun aç (x+y, z’), en sonda onları birleştir.','Do not evaluate a long expression in one go: add a column for each inner gate (x+y, z’) and combine them at the end.')],
    frames:[F(_(`${cnt(3)} satır hazır: girişler ikilik sayma sırasında.`,`${cnt(3)} rows are ready: the inputs count up in binary.`),big(0)),
     F(_('1. ara sütun: x+y. x ya da y 1 olan satırlar 1.','Helper column 1: x+y is 1 wherever x or y is 1.'),big(1,null,3)),
     F(_('2. ara sütun: z’, yani z’nin tersi.','Helper column 2: z’, the inverse of z.'),big(2,null,4)),
     F(_('f = iki ara sütunun AND’i.','f is the AND of the two helper columns.'),big(3,null,5)),
     F(_('Satır 100’ü devrede izle: x+y=1 ve z’=1, lamba yanar.','Trace row 100 in the circuit: x+y=1 and z’=1, so the lamp lights.'),big(3,4)),
     F(_('Satır 101: z=1 olduğu için z’=0, AND’in çıkışı 0.','Row 101: z=1 makes z’=0, so the AND outputs 0.'),big(3,5))]},
   {t:_('NAND ile her kapı','Every gate from NAND'),cam:[12,54],key:3,body:[
     _('NAND **evrensel kapıdır**: yalnız NAND kullanarak NOT, AND, OR ve XOR, yani her mantık devresi kurulabilir.','NAND is a **universal gate**: using NAND only you can build NOT, AND, OR and XOR, and therefore any logic circuit.'),
     _('İki girişi birbirine bağlı NAND, NOT olur: (xx)’ = x’. Gerisi buradan ve De Morgan’dan çıkar: (x’y’)’ = x+y.','A NAND with its inputs tied together is a NOT: (xx)’ = x’. The rest follows from this and De Morgan: (x’y’)’ = x+y.')],
    frames:[F(_('NOT: x iki girişe birden bağlanır. x=1 için çıkış 0.','NOT: x feeds both inputs. For x=1 the output is 0.'),nandS('not',1)),
     F(_('AND: bir NAND, ardından NOT görevi yapan ikinci NAND.','AND: a NAND followed by a second NAND acting as NOT.'),nandS('and',3)),
     F(_('OR: önce x ve y terslenir, sonra NAND: (x’y’)’ = x+y.','OR: invert x and y first, then NAND them: (x’y’)’ = x+y.'),nandS('or',2)),
     F(_('XOR dört NAND ile kurulur. Girişler farklı: lamba yanar.','XOR takes four NANDs. The inputs differ, so the lamp lights.'),nandS('xor',2)),
     F(_('Aynı devre, girişler eşit (1,1): çıkış 0.','Same circuit with equal inputs (1,1): the output is 0.'),nandS('xor',3))]}],
  quiz:{q:_('Hangi kapının çıkışı yalnız iki giriş de 0 iken 1 olur?','Which gate outputs 1 only when both inputs are 0?'),
   a:['NAND','NOR','XNOR'],ok:1,
   why:_('NOR, OR’un tersidir; OR yalnız 0,0 için 0 verdiğinden NOR yalnız orada 1 verir. XNOR 1,1 için de 1’dir.','NOR is inverted OR; OR is 0 only for 0,0, so NOR is 1 only there. XNOR is also 1 for 1,1.')}};
});
