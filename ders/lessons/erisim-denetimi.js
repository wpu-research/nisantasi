lesson(()=>{
  /* 1: içeriden hata (koruma) ve dışarıdan saldırgan (güvenlik) */
  const house=(o={})=>[
    P('in',1,0,9.4,7.2,_('Sistem','System')),
    B('wb',1,.45,-3.4,9,1.3,.3,'',{c:'hw'}),B('wl',-3.5,.45,-1.8,.3,1.3,2.9,'',{c:'hw'}),B('wl2',-3.5,.45,2.2,.3,1.3,2,'',{c:'hw'}),
    B('gate',-3.5,.45,.45,.3,o.open?.12:1.3,1.45,'',{c:o.open?'bad':'gold',hot:o.gate}),T('gl',-3.6,2.5,.4,_('kapı: kimlik doğrulama','door: authentication'),{fs:.34,pill:1}),
    M('app','edit',-1.2,.45,1.9,{label:_('Editör','Editor'),hot:o.who==='e'}),M('app','bkp',2.2,.45,1.9,{label:_('Yedekleme','Backup'),hot:o.who==='b'}),
    M('doc','d1',-1.2,.45,-1.8,{label:_('rapor','report'),s:1.2,hot:o.obj===1}),M('doc','d2',1.4,.45,-1.8,{label:_('notlar','grades'),s:1.2,hot:o.obj===2}),M('doc','d3',4,.45,-1.8,{label:_('parola\nkaydı','logins'),s:1.2,hot:o.obj===3}),
    M('lock','lk',4,.45,-.6,{open:o.lockOpen}),
    o.path&&L('pt',o.path,{c:o.bad?'bad':'accent',flow:1,th:.09}),
    o.out&&M('app','att',-6.2,0,o.att??.5,{label:_('Saldırgan','Attacker'),c:'bad',hot:1}),
    o.note&&T('nt',o.nx??1,o.ny??2.6,o.nz??.3,o.note,{pill:1,c:o.nc||'accent'}),
    o.keys&&T('ky',o.kx,2.1,1.9,o.keys,{pill:1,mono:1,c:o.kc||'ok'})];

  /* 2: koruma alanları */
  const DOM=[['D1',_('öğrenci','student'),-5],['D2',_('asistan','assistant'),0],['D3',_('hoca','lecturer'),5]];
  const SET=[[_('ödev: rw','homework: rw'),_('not: –','grades: –')],[_('ödev: r','homework: r'),_('not: r','grades: r')],[_('ödev: r','homework: r'),_('not: rw','grades: rw')]];
  const domains=(at,o={})=>[
    DOM.map((d,i)=>[P('dm'+i,d[2],0,4.2,4.4,d[0]+': '+d[1],{hot:i===at}),
      B('r0'+i,d[2],.45,-1.5,3.4,.5,1,SET[i][0],{c:'p3',hot:i===at&&o.obj===0,fs:.36}),
      B('r1'+i,d[2],.45,-.25,3.4,.5,1,SET[i][1],{c:'p5',hot:i===at&&o.obj===1,fs:.36})]),
    M('app','pr',DOM[at][2],.45,1.75,{label:_('süreç','process'),hot:1}),
    o.from!==undefined&&L('sw',[[DOM[o.from][2]+1,.7,2.7],[DOM[at][2]-1,.7,2.7]],{c:'accent',flow:1,th:.08}),
    o.note&&T('nt',DOM[at][2],2.6,3,o.note,{pill:1,c:o.bad?'bad':'ok'})];

  /* 3: erişim matrisi. Aynı hücreler ACL ve yetenek görünümünde ayrışır */
  const DN=['D1','D2','D3'],OB=[_('Dosya F1','File F1'),_('Dosya F2','File F2'),_('Dosya F3','File F3'),_('Yazıcı','Printer')];
  const MX=[['r','–','r','–'],['–','rw','–','print'],['rw','r','x','print']];
  const matrix=(o={})=>{
    const X=j=>-3+j*2.5+(o.acl?(j-1.5)*.8:0),Z=i=>-1.6+i*1.7+(o.cap?(i-1)*.8:0);
    return[DN.map((d,i)=>B('rh'+i,-5.6-(o.acl?1.2:0),0,Z(i),2,.6,1.3,d,{c:'usr',hot:o.row===i,fs:.5,flat:1})),
      OB.map((s,j)=>B('ch'+j,X(j),0,-3.6-(o.cap?.8:0),2.1,.6,1.2,s,{c:'p5',hot:o.col===j,fs:.36,flat:1})),
      MX.map((r,i)=>r.map((v,j)=>{const on=(o.row===i&&o.col===j)||(o.col===j&&o.row===undefined)||(o.row===i&&o.col===undefined);
        return B('c'+i+j,X(j),0,Z(i),2.1,on?.55:.25,1.3,v,{c:v==='–'?'idle':'ok',hot:on,mono:1,fs:.52,flat:1})})),
      o.tok&&K('tk',o.tok[1]===null?-5.6:X(o.tok[1]),1,o.tok[0]===null?-3.6:Z(o.tok[0])),
      o.note&&T('nt',o.nx??.8,o.ny??1,o.nz??4.6,o.note,{pill:1,c:o.nc||'accent'})];
  };

  /* 4: Unix izin bitleri; sekizli değerler hesaplanır */
  const sum=b=>b.reduce((a,v,i)=>a+v*[4,2,1][i],0),str=b=>b.map((v,i)=>v?'rwx'[i]:'-').join('');
  const bits=m=>String(m).split('').map(d=>[4,2,1].map(w=>(+d&w)?1:0));
  const unix=(mode,o={})=>{
    const g=bits(mode),W=[_('sahip','owner'),_('grup','group'),_('diğer','others')];
    return[g.map((b,i)=>{const x=-4.6+i*4.6;return[P('g'+i,x,0,4,3,W[i],{hot:o.g===i}),
      b.map((v,k)=>[B('b'+i+k,x-1.15+k*1.15,.45,-.2,1,v?1.1:.3,1.3,v?'rwx'[k]:'-',{c:v?'ok':'idle',mono:1,hot:o.g===i&&!!v,fs:.62,flat:1}),
        T('w'+i+k,x-1.15+k*1.15,2,-1.2,String([4,2,1][k]),{mono:1,c:v?'ink':'muted',fs:.4})]),
      o.sum>i&&B('s'+i,x,0,3,2.4,.5,1.3,String(sum(b)),{c:'accent',mono:1,hot:1,fs:.66,flat:1})]}),
      T('md',0,4.2,-1,(o.cmd?'chmod '+mode+' '+_('rapor.txt','report.txt'):g.map(str).join('')),{mono:1,pill:1,c:'accent',fs:.55})];
  };

  /* 5: setuid */
  const suid=(o)=>[
    P('pu',-5,0,4,3.4,_('Kullanıcı: ayse','User: ayse')),M('app','sh',-5,.45,0,{label:_('kabuk','shell'),hot:o.st===0}),
    P('pp',0,0,4.6,3.4,_('passwd programı','the passwd program')),M('gear','gr',0,.45,.2,{s:1.5,hot:o.st===1||o.st===2}),
    B('bit',1.6,.45,-.9,1,1,1,'s',{c:o.bit===0?'idle':'gold',mono:1,hot:o.st===1,fs:.7,flat:1}),
    P('pf',5.4,0,3.8,3.4,_('Parola kaydı (root)','Password file (root)')),M('doc','sf',5.1,.45,0,{s:1.5,hot:o.st===2}),M('lock','lk',6.5,.45,.9,{open:o.st===2}),
    B('ru',-1.5,0,3.4,3,.5,1.2,_('gerçek: ayse','real: ayse'),{c:'usr',flat:1,fs:.4}),
    B('eu',1.9,0,3.4,3,.5,1.2,_('etkin: ','effective: ')+(o.eff||'ayse'),{c:o.eff?'bad':'usr',hot:!!o.eff,flat:1,fs:.4}),
    o.st===1&&L('a',[[-3.9,.9,0],[-1.1,.9,0]],{c:'accent',flow:1,th:.09}),
    o.st===2&&L('b',[[1.1,.9,.2],[4.2,.9,.2]],{c:'accent',flow:1,th:.09}),
    o.no&&[L('x',[[-4.2,1.5,-1],[-1,3,-2],[4.4,1.5,-.6]],{c:'bad',flow:1,th:.08}),T('nx',0,3.6,-2,_('doğrudan yazma: reddedildi','direct write: denied'),{pill:1,c:'bad'})]];

  return{id:'erisim-denetimi',goal:_('Hangi süreç hangi kaynağa ne yapabilir ve bunu kim denetler?','Which process may do what to which resource, and who enforces it?'),
  steps:[
   {t:_('Koruma ve güvenlik','Protection and security'),body:[
     _('**Koruma** (protection), sistemin içindeki süreç ve kullanıcıların kaynaklara erişimini denetleyen mekanizmadır. **Güvenlik** (security) daha geniştir: sistemi dışarıdan gelen saldırılara ve kimlik sahteciliğine karşı da savunur.','**Protection** is the mechanism that controls how processes and users inside the system access resources. **Security** is wider: it also defends the system against outside attacks and stolen identities.'),
     _('**En az ayrıcalık ilkesi**: her programa işini yapmaya yetecek kadar hak verilir, fazlası verilmez. Böylece bir hata ya da ele geçirilme sınırlı zarar verir.','The **principle of least privilege**: each program gets just the rights its job needs and no more. A bug or a takeover then does limited damage.')],
    frames:[F(_('İçeride programlar ve dosyalar var. Dışarıyla aradaki sınır bir kapı.','Programs and files live inside. A door marks the boundary with the outside world.'),house()),
     F(_('Koruma sorusu: içerideki editör parola kaydını okuyabilir mi? Hayır.','A protection question: may the editor inside read the password file? No.'),house({who:'e',obj:3,bad:1,path:[[-1.2,1.2,1.2],[-.4,1.9,.2],[3.6,1.2,-1.5]],note:_('erişim reddedildi','access denied'),nc:'bad',nx:3.6,ny:3.4,nz:-2.6})),
     F(_('Güvenlik sorusu: kapıdaki kişi gerçekten söylediği kişi mi?','A security question: is the person at the door really who they claim to be?'),house({out:1,gate:1,bad:1,path:[[-5.5,1,.5],[-3.9,1,.5]]})),
     F(_('Parola çalınırsa saldırgan içeri girer. İç koruma onu yine sınırlar.','With a stolen password the attacker gets in. Internal protection still limits them.'),house({out:1,open:1,att:.4,path:[[-5.5,1,.5],[-2.4,1,.5]]})),
     F(_('En az ayrıcalık: yedekleme programı yalnız okur, silemez.','Least privilege: the backup program may read, but it cannot delete.'),house({who:'b',obj:2,path:[[2.2,1.2,1.2],[1.4,1.2,-1.3]],keys:_('hak: oku','right: read'),kx:4.3}))]},
   {t:_('Koruma alanları','Protection domains'),cam:[24,38],body:[
     _('**Koruma alanı** (protection domain), (nesne, haklar) çiftlerinden oluşan bir kümedir. Süreç bir alanın içinde çalışır ve yalnız o alanın haklarını kullanır.','A **protection domain** is a set of (object, rights) pairs. A process runs inside a domain and can use only the rights of that domain.'),
     _('Alan kullanıcıya, sürece ya da yordama bağlanabilir. Süreç alan değiştirince elindeki haklar da değişir; kullanıcı modundan çekirdek moduna geçiş bunun bir örneğidir.','A domain may belong to a user, a process or a procedure. When a process switches domain its rights change; moving from user mode to kernel mode is one example.')],
    frames:[F(_('Üç alan: her birinde ödev ve not dosyası için farklı haklar var.','Three domains, each with different rights on the homework and grade files.'),domains(0)),
     F(_('D1 içindeki süreç ödevi yazabilir.','A process in D1 may write the homework.'),domains(0,{obj:0,note:_('yaz: izinli','write: allowed')})),
     F(_('Aynı süreç not dosyasını açamaz: D1 alanında bu hak yok.','The same process cannot open the grade file: D1 has no such right.'),domains(0,{obj:1,note:_('reddedildi','denied'),bad:1})),
     F(_('Kural izin veriyorsa süreç D2 alanına geçer ve notları okur.','If the rules allow it, the process switches to D2 and reads the grades.'),domains(1,{obj:1,from:0,note:_('oku: izinli','read: allowed')})),
     F(_('D3 alanında not dosyasını değiştirme hakkı da vardır.','Domain D3 also holds the right to change the grade file.'),domains(2,{obj:1,from:1,note:_('yaz: izinli','write: allowed')}))]},
   {t:_('Erişim matrisi, ACL, yetenek','Access matrix, ACL, capability'),cam:[14,48],key:4,body:[
     _('**Erişim matrisi** satırlarda alanları, sütunlarda nesneleri tutar; hücre o alanın o nesne üzerindeki haklarıdır. Tablo büyük ve çoğu boş olduğu için olduğu gibi saklanmaz.','The **access matrix** has domains as rows and objects as columns; a cell holds that domain’s rights on that object. It is large and mostly empty, so it is not stored as is.'),
     _('**Erişim denetim listesi** (ACL) matrisin bir sütunudur ve nesnenin yanında durur. **Yetenek listesi** (capability list) bir satırdır ve alanın elindedir; hakkı geri almak ACL ile kolay, yeteneklerle daha zordur.','An **access control list** (ACL) is one column of the matrix, kept with the object. A **capability list** is one row, held by the domain; revoking a right is easy with ACLs and harder with capabilities.')],
    frames:[F(_('Satırlar alan, sütunlar nesne. Boş hücre (–) hak yok demektir.','Rows are domains, columns are objects. An empty cell (–) means no right.'),matrix()),
     F(_('D2, F2’ye yazmak istiyor: satır ve sütunun kesiştiği hücreye bakılır.','D2 wants to write F2: the system checks the cell where the row and column meet.'),matrix({row:1,col:1,tok:[1,1],note:_('rw var: izin ver','has rw: allow')})),
     F(_('D1 aynı dosyayı isterse hücre boş, istek reddedilir.','If D1 asks for the same file the cell is empty, so the request is refused.'),matrix({row:0,col:1,tok:[0,1],note:_('hak yok: reddet','no right: deny'),nc:'bad'})),
     F(_('ACL: sütunlar ayrılır. F1 kendi listesini taşır: D1 r, D3 rw.','ACL: the columns split apart. F1 carries its own list: D1 r, D3 rw.'),matrix({acl:1,col:0,note:_('ACL = bir sütun','ACL = one column')})),
     F(_('Yetenek listesi: satırlar ayrılır. D3 elindeki hakları taşır.','Capability list: the rows split apart. D3 carries the rights it holds.'),matrix({cap:1,row:2,note:_('yetenek listesi = bir satır','capability list = one row'),nz:5.2}))]},
   {t:_('Unix izinleri ve sekizli sayı','Unix permissions in octal'),cam:[12,34],body:[
     _('Unix her dosya için üç sınıf tutar: sahip, grup, diğerleri. Her sınıfta okuma (r=4), yazma (w=2) ve çalıştırma (x=1) biti vardır; sınıfın rakamı açık bitlerin toplamıdır.','Unix keeps three classes per file: owner, group and others. Each has a read (r=4), write (w=2) and execute (x=1) bit; the class digit is the sum of the bits that are set.'),
     _('`rwxr-x---` için hesap: 4+2+1=7, 4+0+1=5, 0, yani 750. Sık yapılan hata: dizinde x bitinin “çalıştırma” değil, içinden geçme izni olduğunu unutmaktır.','For `rwxr-x---`: 4+2+1=7, 4+0+1=5, 0, which gives 750. A common mistake is forgetting that on a directory the x bit means permission to pass through it.')],
    frames:[F(_('Sahip: r, w, x açık. Toplam 4+2+1.','Owner: r, w and x are set. The total is 4+2+1.'),unix('750',{g:0,sum:1})),
     F(_('Grup: r ve x açık, w kapalı. Toplam 4+1.','Group: r and x are set, w is off. The total is 4+1.'),unix('750',{g:1,sum:2})),
     F(_('Diğerleri: hiçbir bit açık değil. Sonuç 750.','Others: no bit is set. The result is 750.'),unix('750',{g:2,sum:3})),
     F(_('chmod 644: sahip okur ve yazar, grup ile diğerleri yalnız okur.','chmod 644: the owner reads and writes, group and others only read.'),unix('644',{sum:3,cmd:1}))]},
   {t:_('setuid: ödünç kimlik','setuid: a borrowed identity'),cam:[20,36],key:2,body:[
     _('Parola değiştirmek için yalnız root’un yazabildiği bir kayıt güncellenmelidir. **setuid** biti açık bir program, onu kim çalıştırırsa çalıştırsın dosya sahibinin etkin kimliğiyle çalışır.','Changing a password means updating a record only root may write. A program with the **setuid** bit runs with the effective identity of the file’s owner, whoever starts it.'),
     _('Bu kontrollü bir alan değişimidir: kullanıcı yalnız o programın yaptığı işi yapabilir. Ama setuid programdaki bir hata root yetkisi sızdırabilir, bu yüzden sayıları az tutulur.','It is a controlled domain switch: the user can do just what that program does. But a bug in a setuid program can leak root power, so such programs are kept few.')],
    frames:[F(_('ayse parolasını değiştirmek istiyor ama kayda doğrudan yazamaz.','ayse wants to change her password but cannot write the record directly.'),suid({st:0,no:1})),
     F(_('passwd çalışır. setuid biti açık, etkin kimlik root olur.','passwd starts. Its setuid bit is set, so the effective identity becomes root.'),suid({st:1,eff:'root'})),
     F(_('Program yalnız ayse’nin satırını denetleyip günceller.','The program checks and updates just ayse’s own line.'),suid({st:2,eff:'root'})),
     F(_('Program bitince yetki de biter. ayse yine sıradan kullanıcıdır.','When the program ends the power ends too. ayse is an ordinary user again.'),suid({st:0}))]}],
  quiz:{q:_('Bir dosyanın izni 640 ise aynı gruptaki bir kullanıcı ne yapabilir?','A file has mode 640. What can a user in the same group do?'),
   a:[_('Okuyabilir ve yazabilir','Read and write'),_('Yalnız okuyabilir','Only read'),_('Hiçbir şey yapamaz','Nothing')],ok:1,
   why:_('İkinci rakam grubundur: 4 yalnız okuma bitidir. 6 olan sahip hem okur hem yazar, diğerleri 0.','The second digit is for the group: 4 is the read bit alone. The owner has 6 (read and write), others have 0.')}};
});
