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
  const circ=(c,env,{tags=1,known=null,show=null}={})=>{
    const out=[],val=n=>env&&(!known||n in c.i||known.includes(n))?value(c,env,n):0,at=n=>n in c.i?c.i[n]:[c.g[n].x+OUT[c.g[n].t],c.g[n].z],taps={};
    const wire=(id,src,pts)=>{const v=val(src),p=pts.filter((q,i)=>!i||Math.abs(q[0]-pts[i-1][0])+Math.abs(q[1]-pts[i-1][1])>.02);
      out.push(L(id,p.map(q=>[q[0],.2,q[1]]),{plain:1,c:v?'accent':'muted',flow:v,th:v?.07:.055}))};
    const to=(id,src,p,via)=>{const s=at(src);
      if(c.rail&&src in c.i){(taps[src]=taps[src]||[]).push(p[1]);wire(id,src,[s,[s[0],p[1]],p])}
      else{const x=via??(s[0]+p[0])/2;wire(id,src,[s,[x,s[1]],[x,p[1]],p])}};
    for(const[n,v]of Object.entries(c.i))out.push(B('in_'+n,v[0],0,v[1],1.3,.5,.85,env?`${n} = ${env[n]}`:n,{c:env&&env[n]?'accent':'usr',hot:env&&env[n],flat:1,mono:1,fs:.44}));
    for(const[id,g]of Object.entries(c.g)){
      g.a.forEach((s,k)=>to(`w_${id}_${k}`,s,g.a.length===1?[g.x-.45,g.z]:[g.x-.6,g.z+(k?.33:-.33)],g.via&&g.via[k]));
      out.push(M(g.t,id,g.x,0,g.z,{label:g.t.toUpperCase(),hot:!!val(id)}));
      if(tags&&g.tag&&(!show||show.includes(id)))out.push(T('tg_'+id,g.x+(g.dx??1.1),g.ty??.85,g.z+(g.dz||0),g.tag+(env&&tags>1&&(!known||known.includes(id))?' = '+val(id):''),{pill:1,mono:1,c:val(id)?'accent':'ink',fs:.4}))}
    if(c.o){to('w_out',c.o.from,[c.o.x,c.o.z],c.o.via);const got=env&&(!known||known.includes(c.o.from));
      out.push(M('lamp','lamp',c.o.x,0,c.o.z,{hot:!!val(c.o.from)}),T('ol',c.o.x,1.85,c.o.z,c.o.ad+(got?' = '+val(c.o.from):''),{pill:1,mono:1,c:val(c.o.from)?'accent':'ink',fs:.44}))}
    for(const[n,zs]of Object.entries(taps)){const far=Math.max(...zs);[...new Set(zs)].filter(z=>z<far).forEach((z,k)=>out.push(B(`j_${n}_${k}`,c.i[n][0],.1,z,.24,.22,.24,'',{c:env&&env[n]?'accent':'hw',hot:env&&env[n],flat:1,in:1,r:.1})))}
    return out};
  /* doğruluk tablosu: x boyunca sütunlar, z boyunca satırlar */
  const tbl=(x0,z0,heads,data,{w=[],hr=-1,hc=-1,dz=.74}={})=>{let x=x0;return heads.map((h,k)=>{const wd=w[k]||.95,cx=x+wd/2;x+=wd;
    return[B('th'+k,cx,0,z0,wd-.08,.24,.66,h,{c:'p5',hot:k===hc,flat:1,mono:1,fs:.42}),
      data.map((r,j)=>B(`td${j}_${k}`,cx,0,z0+(j+1)*dz,wd-.08,.18,.66,r[k]===undefined?'':String(r[k]),{c:j===hr?'accent':k===hc?'p5':'idle',hot:j===hr,flat:1,mono:1,fs:.46}))]})};
  /* her kapının çıkışındaki ifade devreden üretilir */
  const str=(c,n)=>{if(n in c.i)return n;const g=c.g[n],s=g.a.map(a=>str(c,a)),sum=a=>!(a in c.i)&&c.g[a].t==='or';
    const prod=()=>s.map((v,k)=>sum(g.a[k])?`(${v})`:v).join(''),add=()=>s.join('+');
    if(g.t==='not')return g.a[0] in c.i?s[0]+"'":`(${s[0]})'`;
    return{and:prod,or:add,nand:()=>`(${prod()})'`,nor:()=>`(${add()})'`}[g.t]()};
  const label=c=>{for(const[id,g]of Object.entries(c.g))g.tag=g.tag||str(c,id);
    rows(Object.keys(c.i)).forEach(e=>{for(const id in c.g)if(ev(str(c,id),e)!==value(c,e,id))throw Error('ifade yanlış: '+str(c,id))});return c};
  const same=(c,f)=>rows(Object.keys(c.i)).forEach(e=>{if(value(c,e,c.o.from)!==ev(f,e))throw Error('eşdeğer değil: '+f)});
  const note=(x,y,z,s,o={})=>T('note',x,y,z,s,{pill:1,mono:1,c:'accent',fs:.5,...o});
  const RAIL=(names,z=-4.6)=>Object.fromEntries(names.map((n,k)=>[n,[-6.4+k*1.4,z]]));

  /* 1: F = (a+b)(ab') */
  const C1=label({rail:1,i:RAIL(['a','b']),g:{n:{t:'not',x:-1.6,z:2.36,a:['b']},o:{t:'or',x:1,z:-1.6,a:['a','b'],dz:-.8,dx:.6},p:{t:'and',x:1,z:2.03,a:['a','n'],dz:1.45,dx:.9},
    q:{t:'and',x:3.9,z:-.1,a:['o','p'],via:[2.5,2.5],dz:-1.2,dx:.6}},o:{x:6.6,z:-.1,from:'q',ad:'F'}});
  const F1=str(C1,'q');same(C1,"ab'");

  /* 2: NOR ve NAND, De Morgan */
  const C2=label({rail:1,i:RAIL(['x','y','z'],-4),g:{g1:{t:'nor',x:-.4,z:-1.2,a:['x','y'],dz:-.9},g2:{t:'nand',x:3,z:.2,a:['g1','z'],via:[1.6],dz:-1.1,dx:.6}},o:{x:6,z:.2,from:'g2',ad:'f'}});
  const D2=label({rail:1,i:C2.i,g:{g1:{t:'or',x:-.4,z:-1.2,a:['x','y'],dz:-.9},n:{t:'not',x:-.4,z:1.6,a:['z'],dz:.7},g2:{t:'or',x:3,z:.2,a:['g1','n'],via:[1.6,1.6],dz:-1.1,dx:.6}},o:C2.o});
  const F2=str(C2,'g2'),S2="x+y+z'";same(C2,S2);same(D2,S2);

  /* 3 ve 4: ara işaretli devre */
  const C3={rail:1,i:RAIL(['x','y','z']),g:{t1:{t:'or',x:-.4,z:-1.8,a:['x','y'],tag:'T1',dz:-.8},t2:{t:'nand',x:-.4,z:1.3,a:['y','z'],tag:'T2',dz:1.4,dx:1.3},
    f:{t:'and',x:3,z:-.2,a:['t1','t2'],via:[1.6,1.6]}},o:{x:6,z:-.2,from:'f',ad:'F'}};
  const three=rows(['x','y','z']),E1='x+y',E2="(yz)'",F3=`(${E1})${E2}`;
  three.forEach(e=>{if(ev(E1,e)!==value(C3,e,'t1')||ev(E2,e)!==value(C3,e,'t2')||ev(F3,e)!==value(C3,e,'f'))throw Error('ara işaret')});
  const tab=(n,{hr=-1,hc=-1}={})=>tbl(7.6,-3.6,['x','y','z','T1','T2','F'],three.map(e=>[e.x,e.y,e.z,n>0?ev(E1,e):undefined,n>1?ev(E2,e):undefined,n>2?ev(F3,e):undefined]),{w:[.75,.75,.75,.9,.9,.9],hr,hc,dz:.8});
  const onesF=three.filter(e=>ev(F3,e)).map(e=>`${e.x}${e.y}${e.z}`);
  const trace=(e,level,tags=2)=>circ(C3,e,{tags,known:[[],['t1','t2'],['t1','t2','f']][level]});
  const v=(e,n)=>value(C3,e,n),A={x:1,y:0,z:1},Bv={x:0,y:1,z:1},Cv={x:0,y:0,z:0};

  /* 5: sınav sorusu F = x'(xy+z)+w */
  const R4={x:[-6.4,-5],y:[-5,-5],z:[-3.6,-5],w:[-2.2,-5]};
  const C5=label({rail:1,i:R4,g:{nx:{t:'not',x:0,z:-3,a:['x'],dz:-.6},a1:{t:'and',x:0,z:-1,a:['x','y'],dz:-.7,dx:.8},o1:{t:'or',x:2.4,z:0,a:['a1','z'],dz:1.35,dx:.8},
    a2:{t:'and',x:5.2,z:-1,a:['nx','o1'],via:[3.6,3.9],dz:-1,dx:.4},o2:{t:'or',x:8,z:1.2,a:['a2','w'],via:[6.6],dz:-1,dx:.4}},o:{x:10.4,z:1.2,from:'o2',ad:'F'}});
  const S5=label({rail:1,i:R4,g:{nx:{...C5.g.nx,tag:''},a2:{...C5.g.a2,a:['nx','z'],via:[3.6],tag:''},o2:{...C5.g.o2,tag:''}},o:C5.o});
  const F5=str(C5,'o2'),R5="x'z+w";same(C5,F5);same(C5,R5);same(S5,R5);
  const e5={x:0,y:1,z:1,w:0},cnt=c=>Object.keys(c.g).length;
  const ex=(show,o={})=>circ(o.c||C5,o.env||null,{show});

  return{id:'devreden-fonksiyona',goal:_('Çizili bir devreden fonksiyonu ve doğruluk tablosunu nasıl okuruz?','How do we read the function and the truth table from a drawn circuit?'),
  steps:[
   {t:_('Girişten çıkışa yaz','Write from input to output'),cam:[12,54],key:4,body:[
     _('Devreyi **girişlerden çıkışa** doğru oku ve her kapının çıkışına, o ana kadarki ifadeyi yaz. Son kapının çıkışı fonksiyondur.','Read the circuit **from the inputs towards the output** and write the expression so far on the output of every gate. The output of the last gate is the function.'),
     _('Bir kapının girişi OR çıkışıysa onu AND içinde paranteze al: (a+b)·ab’. Parantezi unutmak en sık yapılan hatadır.','If a gate’s input comes from an OR, bracket it inside an AND: (a+b)·ab’. Forgetting the brackets is the most common mistake.')],
    frames:[F(_('İki giriş, dört kapı, tek çıkış F. Soru: F nedir?','Two inputs, four gates, one output F. The question: what is F?'),ex([],{c:C1})),
     F(_('NOT’un çıkışına b’ yaz.','Write b’ on the output of the NOT.'),ex(['n'],{c:C1})),
     F(_('OR’un çıkışı a+b.','The output of the OR is a+b.'),ex(['n','o'],{c:C1})),
     F(_('AND, a ile b’ telini çarpar: ab’.','The AND multiplies a with the b’ wire: ab’.'),ex(['n','o','p'],{c:C1})),
     F(_(`Son AND iki ifadeyi çarpar: F = ${F1}.`,`The last AND multiplies the two: F = ${F1}.`),ex(['n','o','p','q'],{c:C1})),
     F(_("Sadeleşir: (a+b)ab' = ab' + bab' = ab', çünkü bb' = 0.","It simplifies: (a+b)ab' = ab' + bab' = ab', because bb' = 0."),ex(['n','o','p','q'],{c:C1}),note(2,1.8,-3.4,"F = ab'"))]},
   {t:_('Ters kapılar ve De Morgan','Inverting gates and De Morgan'),cam:[12,54],key:3,body:[
     _('NAND ya da NOR’dan sonra ifadenin **tamamı** terslenir: önce AND ya da OR’u parantez içinde yaz, sonra kesme işaretini koy.','After a NAND or NOR the **whole** expression is inverted: write the AND or OR in brackets first, then add the prime.'),
     _('**De Morgan**: (xy)’ = x’+y’ ve (x+y)’ = x’y’. Tersi içeri dağıtırken her terim terslenir, AND ile OR yer değiştirir.','**De Morgan**: (xy)’ = x’+y’ and (x+y)’ = x’y’. Pushing the inversion inside inverts every term and swaps AND with OR.')],
    frames:[F(_('Bir NOR ve bir NAND. Kabarcıkları gözden kaçırma.','One NOR and one NAND. Do not overlook the bubbles.'),ex([],{c:C2})),
     F(_('NOR’un çıkışı: (x+y)’.','The output of the NOR: (x+y)’.'),ex(['g1'],{c:C2})),
     F(_(`NAND, bunu z ile çarpıp tersler: f = ${F2}.`,`The NAND multiplies it by z and inverts: f = ${F2}.`),ex(['g1','g2'],{c:C2})),
     F(_(`De Morgan: dıştaki ters (x+y)’’ + z’ verir, yani f = ${S2}.`,`De Morgan: the outer inversion gives (x+y)’’ + z’, so f = ${S2}.`),ex(['g1','g2'],{c:C2}),note(1.6,1.8,-3.8,`${F2} = ${S2}`)),
     F(_('Aynı fonksiyon kabarcıksız: OR, NOT, OR. İki devre eşdeğer.','The same function without bubbles: OR, NOT, OR. The circuits are equivalent.'),ex(['g1','n','g2'],{c:D2}),note(1.6,1.8,-3.8,`f = ${S2}`))]},
   {t:_('Ara işaretlerle doğruluk tablosu','Truth table with intermediate signals'),cam:[10,56],key:3,body:[
     _('Kapı çıkışlarına ad ver (T1, T2). Böylece büyük devreyi tek seferde değil, sütun sütun hesaplarsın.','Name the gate outputs (T1, T2). Then you evaluate a large circuit column by column instead of all at once.'),
     _(`Burada T1 = ${E1}, T2 = ${E2} ve F = T1·T2 = ${F3}. ${three.length} satırın ${onesF.length} tanesinde F = 1.`,`Here T1 = ${E1}, T2 = ${E2} and F = T1·T2 = ${F3}. F = 1 in ${onesF.length} of the ${three.length} rows.`)],
    frames:[F(_('Ara noktaları işaretle: T1, T2, sonra çıkış F.','Mark the intermediate points: T1, T2, then the output F.'),circ(C3,null),tab(0)),
     F(_(`T1 = ${E1}: x ve y’den biri 1 ise 1.`,`T1 = ${E1}: 1 if either x or y is 1.`),circ(C3,null),tab(1,{hc:3}),note(1.8,1.8,-3.8,`T1 = ${E1}`)),
     F(_(`T2 = ${E2}: yalnız y=z=1 iken 0.`,`T2 = ${E2}: 0 only when y=z=1.`),circ(C3,null),tab(2,{hc:4}),note(1.8,1.8,-3.8,`T2 = ${E2}`)),
     F(_('F = T1·T2: iki sütunda da 1 olan satırlar.','F = T1·T2: the rows with 1 in both columns.'),circ(C3,null),tab(3,{hc:5}),note(1.8,1.8,-3.8,`F = ${F3}`)),
     F(_(`F = 1 satırları: ${onesF.join(', ')}.`,`Rows with F = 1: ${onesF.join(', ')}.`),circ(C3,null),tab(3,{hr:three.findIndex(e=>ev(F3,e)),hc:5}),note(1.8,1.8,-3.8,`F = ${F3}`))]},
   {t:_('Bir girişi devrede izle','Trace one input through'),cam:[12,54],key:2,body:[
     _('“x=1, y=0, z=1 için çıkış nedir?” sorusunda tabloya gerek yok: değerleri tellere yaz ve kapı kapı ilerlet.','For “what is the output when x=1, y=0, z=1?” you need no table: write the values on the wires and move forward gate by gate.'),
     _('Bir kapıyı ancak bütün girişleri belli olunca hesapla. Aşağıda turuncu teller 1, gri teller 0 taşır.','Evaluate a gate only once all of its inputs are known. Below, orange wires carry 1 and grey wires carry 0.')],
    frames:[F(_('x=1, y=0, z=1 girişlere konur.','Set x=1, y=0, z=1 on the inputs.'),trace(A,0)),
     F(_(`İlk kapılar: T1 = 1+0 = ${v(A,'t1')}, T2 = (0·1)’ = ${v(A,'t2')}.`,`First gates: T1 = 1+0 = ${v(A,'t1')}, T2 = (0·1)’ = ${v(A,'t2')}.`),trace(A,1)),
     F(_(`Çıkış: F = T1·T2 = ${v(A,'f')}, lamba yanar.`,`Output: F = T1·T2 = ${v(A,'f')}, the lamp lights.`),trace(A,2)),
     F(_(`x=0, y=1, z=1: T1 = 1 ama T2 = 0, F = ${v(Bv,'f')}.`,`x=0, y=1, z=1: T1 = 1 but T2 = 0, so F = ${v(Bv,'f')}.`),trace(Bv,2)),
     F(_(`x=0, y=0, z=0: T2 = 1 ama T1 = 0, F = ${v(Cv,'f')}.`,`x=0, y=0, z=0: T2 = 1 but T1 = 0, so F = ${v(Cv,'f')}.`),trace(Cv,2))]},
   {t:_('Sınav tarzı tam örnek','A full exam-style example'),cam:[8,58],key:3,body:[
     _('Soru: “Devrenin fonksiyonunu yazın ve sadeleştirin.” Önce her kapının çıkışına ifadeyi yaz, sonra yasaları uygula.','Question: “Write the function of the circuit and simplify it.” First write the expression after every gate, then apply the laws.'),
     _(`x’(xy+z) = x’xy + x’z = x’z, çünkü x’x = 0. Sonuç **F = x’z + w**: ${cnt(C5)} kapı ${cnt(S5)} kapıya iner ve y girişi düşer.`,`x’(xy+z) = x’xy + x’z = x’z, because x’x = 0. The result is **F = x’z + w**: ${cnt(C5)} gates drop to ${cnt(S5)} and input y disappears.`)],
    frames:[F(_('Verilen devre: 4 giriş, 5 kapı. F isteniyor.','The given circuit: 4 inputs, 5 gates. F is asked for.'),ex([])),
     F(_('Girişe yakın kapılar: x’ ve xy.','Gates nearest the inputs: x’ and xy.'),ex(['nx','a1'])),
     F(_('OR ile xy+z, ardından AND ile x’(xy+z).','The OR gives xy+z, then the AND gives x’(xy+z).'),ex(['nx','a1','o1','a2'])),
     F(_(`Son OR w’yi ekler: F = ${F5}.`,`The final OR adds w: F = ${F5}.`),ex(['nx','a1','o1','a2','o2'])),
     F(_(`Sadeleştirilmiş devre aynı işi ${cnt(S5)} kapıyla yapar: F = x’z + w.`,`The simplified circuit does the same job with ${cnt(S5)} gates: F = x’z + w.`),ex([],{c:S5}),note(2.5,1.6,3.2,"F = x'z + w")),
     F(_(`Sağlama x=0, y=1, z=1, w=0: iki devrede de F = ${ev(F5,e5)}.`,`Check x=0, y=1, z=1, w=0: both circuits give F = ${ev(F5,e5)}.`),ex([],{c:S5,env:e5}),note(2.5,1.6,3.2,`x'z + w = ${ev(R5,e5)}`))]}],
  quiz:{q:_('a ve b bir NOR kapısına giriyor, çıkışı bir NOT’tan geçiyor. Sonuç nedir?','a and b feed a NOR gate, and its output goes through a NOT. What is the result?'),
   a:["a'b'",'a + b',"(ab)'"],ok:1,
   why:_('NOR çıkışı (a+b)’ olur; NOT bunu bir kez daha tersler: ((a+b)’)’ = a+b.','The NOR gives (a+b)’; the NOT inverts it again: ((a+b)’)’ = a+b.')}};
});
