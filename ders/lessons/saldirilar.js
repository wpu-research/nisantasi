lesson(()=>{
  /* 1: kötü amaçlı yazılım türleri. Üç bilgisayarlık küçük ağ */
  const net=(o={})=>[
    [0,1,2].map(i=>{const x=-5+i*5;return[P('p'+i,x,0,3.8,4,_('Bilgisayar ','Computer ')+'ABC'[i],{hot:o.hot===i}),M('screen','sc'+i,x,.45,-1,{s:1.2,hot:o.inf>i,label:o.inf>i?_('bulaştı','infected'):_('temiz','clean')})]}),
    M('doc','d1',-5.9,.45,1.1,{label:o.enc?'?#%':_('belge','file'),hot:o.enc,c:o.enc?'bad':undefined}),
    M('app','ap',-4,.45,1.1,{label:o.troj?_('bedava\noyun','free\ngame'):_('program','program'),hot:o.troj}),
    o.enc&&M('lock','lk',-5.9,1.7,1.1,{}),
    o.bug&&K('vr',o.bug[0],o.bug[1],o.bug[2],'',{c:'bad',rad:.34}),
    o.w&&L('w1',[[-3.6,1,-1],[-1.4,1,-1]],{c:'bad',flow:1,th:.09}),
    o.w>1&&L('w2',[[1.4,1,-1],[3.6,1,-1]],{c:'bad',flow:1,th:.09}),
    o.note&&T('nt',o.nx??0,3.4,0,o.note,{pill:1,c:'bad',fs:.44})];

  /* 2: tampon taşması. Yığın çerçevesi; sayılar hesaplanır */
  const BUF=8,SAVED=4,RET=4;
  const over=n=>({buf:Math.min(n,BUF),saved:Math.max(0,Math.min(n-BUF,SAVED)),ret:Math.max(0,Math.min(n-BUF-SAVED,RET))});
  const stack=(n,o={})=>{
    const v=over(n),Y=.45;
    return[P('ps',0,0,5,3,_('Yığın çerçevesi','Stack frame')),
      B('buf',0,Y,0,4,1.3,2,_('tampon: ','buffer: ')+v.buf+'/'+BUF+_(' bayt',' bytes'),{c:v.buf?'p1':'idle',face:'front',flat:1,hot:o.st==='buf',fs:.42}),
      B('sfp',0,Y+1.35,0,4,.9,2,v.saved?_('eski çerçeve: ezildi','old frame: overwritten'):_('eski çerçeve adresi','saved frame pointer'),{c:v.saved?'bad':'p5',face:'front',flat:1,hot:o.st==='sfp',fs:.36}),
      B('ret',0,Y+2.3,0,4,1,2,v.ret?_('dönüş adresi: ezildi','return address\noverwritten'):_('dönüş adresi','return address'),{c:v.ret?'bad':'gold',face:'front',flat:1,hot:o.st==='ret',fs:.38}),
      T('hi',-3.3,3.6,1,_('yüksek adres','high address'),{c:'muted'}),T('lo',-3.3,.2,2.6,_('düşük adres','low address'),{c:'muted'}),
      P('pin',-6.6,0,3,3,_('Girdi','Input')),B('inp',-6.6,.45,0,2.4,.8,1.4,n+_(' bayt',' bytes'),{c:n>BUF?'bad':'usr',flat:1,mono:1,fs:.44}),
      n>0&&!o.ok&&L('wr',[[-5.2,1,.9],[-2.2,1,.9]],{c:n>BUF?'bad':'accent',flow:1,th:.09}),
      n>BUF&&L('up',[[2.4,1,1.1],[2.4,1+(v.ret?2:1.1),1.1]],{free:1,c:'bad',flow:1,th:.09}),
      P('pc',6.6,0,3.4,3,_('İşlemci','Processor')),M('cpu','cpu',6.6,.45,0,{label:'CPU',hot:o.st==='cpu'}),
      o.go&&L('go',[[2.2,3.3,0],[4.6,3.3,0],[6.2,1.2,0]],{c:o.ok?'ok':'bad',flow:1,th:.09}),
      o.note&&T('nt',4.6,4.4,0,o.note,{pill:1,c:o.ok?'ok':'bad'})];
  };

  /* 3: ayrıcalık yükseltme: basamaklar */
  const levels=(at,o={})=>[
    B('l0',-3,0,0,4.6,.7,3.4,_('normal kullanıcı','normal user'),{c:'usr',face:'front',flat:1,hot:at===0,fs:.44}),
    B('l1',1.7,0,0,4.6,2,3.4,_('yönetici (root)','administrator (root)'),{c:'p4',face:'front',flat:1,hot:at===1,fs:.44}),
    B('l2',6.4,0,0,4.6,3.3,3.4,_('çekirdek','kernel'),{c:'kern',face:'front',flat:1,hot:at===2,fs:.44}),
    B('u2',-3,0,-4.6,4.6,.7,2.6,_('başka kullanıcı','another user'),{c:'usr',face:'front',flat:1,hot:o.side,fs:.4}),
    K('me',[-3,1.7,6.4,-3][o.pos??at],[.7,2,3.3,.7][o.pos??at],o.pos===3?-4.6:0,_('saldırgan','attacker'),{c:'bad',rad:.36}),
    o.flaw&&T('fl',1.7,4.4,-.6,_('hatalı setuid program','buggy setuid program'),{pill:1,c:'bad'}),
    o.kf&&T('kf',6.4,5.6,-.6,_('çekirdek açığı','kernel flaw'),{pill:1,c:'bad'}),
    o.up&&L('up',[[-1.6,1.2,1],[-.2,2.6,1],[.8,2.5,1]],{c:'bad',flow:1,th:.09}),
    o.up2&&L('up2',[[2.8,2.5,1],[4.4,3.9,1],[5.4,3.8,1]],{c:'bad',flow:1,th:.09}),
    o.side&&L('sd',[[-3,1,-1.9],[-3,1,-3.1]],{c:'bad',flow:1,th:.09})];

  /* 4: kimlik avı */
  const phish=(o={})=>[
    P('pu',-5.4,1.6,3.4,3.4,_('Kullanıcı','User')),M('screen','us',-5.4,.45,1.4,{s:1.3,label:o.form?_('giriş\nformu','login\nform'):_('e-posta','e-mail'),hot:o.st===0||o.st===1}),
    P('pf',1,2.6,3.8,3.4,_('Sahte site','Fake site'),{hot:o.st===2}),M('server','fk',1,.45,2.4,{c:'bad',s:.9}),
    P('pr',1,-3.4,3.8,3.4,_('Gerçek hizmet','Real service')),M('server','rl',1,.45,-3.6,{s:.9,hot:o.st===3}),
    P('pa',6.6,0,3.2,3,_('Saldırgan','Attacker')),M('app','at',6.6,.45,0,{s:1.25,c:'bad',hot:o.st===3}),
    o.mail&&L('ml',[[5,.7,.4],[-3.8,.7,.4]],{c:'bad',flow:1,th:.08}),
    o.tok&&K('pw',o.tok[0],o.tok[1],o.tok[2],_('parola','password'),{c:'gold'}),
    o.send&&L('sn',[[-3.6,1,2],[-1,1,2.6]],{c:'accent',flow:1,th:.09}),
    o.steal&&L('st',[[3,1,2.4],[5.4,1,1]],{c:'bad',flow:1,th:.09}),
    o.use&&L('us2',[[5,1,-1],[3,1,-3.2]],{c:'bad',flow:1,th:.09}),
    o.stop&&T('sp',1,3.4,-3.6,_('2. etmen yok: reddet','no 2nd factor: refuse'),{pill:1,c:'ok'}),
    o.addr&&T('ad',1,.9,5.2,_('adres: ör-nek.com','address: examp1e.com'),{pill:1,c:'bad',mono:1})];

  /* 5: hizmet engelleme. Gelen istek hızı ve kapasiteden karşılanamayan pay hesaplanır */
  const CAP=100;
  const lost=(legit,fake)=>{const t=legit+fake;return t<=CAP?0:Math.round((1-CAP/t)*100)};
  const dos=(o)=>{
    const fake=o.fake,full=Math.min(8,Math.round((o.legit+fake)/CAP*4));
    return[P('pc',-6.4,0,3.4,3.4,_('Gerçek kullanıcılar','Real users')),M('screen','u1',-6.4,.45,0,{label:'10/s'}),
      P('pb',-2.4,-5,6,3,_('Ele geçirilmiş cihazlar','Hijacked devices')),[0,1,2].map(i=>M('ssd','bt'+i,-4+i*1.7,.45,-5,{s:.8,hot:fake>0,c:fake?'bad':undefined})),
      P('pq',0,0,7,2.6,_('Bağlantı kuyruğu (8 yer)','Connection queue (8 slots)')),
      [0,1,2,3,4,5,6,7].map(i=>B('q'+i,-2.8+i*.8,.45,0,.65,i<full?.8:.15,1.2,'',{c:i<full?(fake&&i>0?'bad':'ok'):'idle',flat:1})),
      P('ps',6.2,0,3,3,_('Sunucu','Server')),M('server','sv',6.2,.45,0,{hot:full===8}),
      L('in',[[-4.6,.8,0],[-3.6,.8,0]],{c:'ok',flow:1,th:.09}),
      fake>0&&L('atk',[[-2.4,.8,-3.4],[-1.4,.8,-1.4]],{c:'bad',flow:1,th:o.filt?.05:.14}),
      o.filt&&B('flt',-1.6,.45,-2.2,3.4,1,.4,_('süzgeç','filter'),{c:'ok',face:'front',hot:1,flat:1}),
      T('rt',0,.3,4.4,_('gelen ','incoming ')+(o.legit+fake)+'/s · '+_('kapasite ','capacity ')+CAP+'/s',{pill:1,mono:1,c:full===8?'bad':'ok'}),
      T('ls',6.2,3.6,0,_('karşılanmayan ≈%','unserved ≈')+lost(o.legit,fake)+_('','%'),{pill:1,c:lost(o.legit,fake)?'bad':'ok'})];
  };

  return{id:'saldirilar',goal:_('Saldırgan sistemin hangi zayıflığından yararlanır?','Which weakness of a system does an attacker exploit?'),
  steps:[
   {t:_('Kötü amaçlı yazılım','Malware'),cam:[18,34],body:[
     _('**Kötü amaçlı yazılım** (malware) sisteme zarar vermek ya da veri çalmak için yazılır. **Virüs** bir dosyaya ya da programa tutunup onunla yayılır, **solucan** (worm) ağ üzerinden kendi başına çoğalır, **truva atı** yararlı görünüp gizli iş yapar.','**Malware** is written to damage a system or steal data. A **virus** attaches to a file or program and spreads with it, a **worm** replicates over the network on its own, and a **trojan** looks useful while doing something hidden.'),
     _('**Fidye yazılımı** dosyaları şifreleyip para ister; güncel ve ağdan ayrı tutulan bir yedek en etkili hazırlıktır. **Rootkit** kendini ve başka zararlıları gizler.','**Ransomware** encrypts files and demands payment; an up-to-date backup kept off the network is the best preparation. A **rootkit** hides itself and other malware.')],
    frames:[F(_('Üç bilgisayar aynı ağda ve henüz temiz.','Three computers share a network and are still clean.'),net()),
     F(_('Truva atı: kullanıcı bedava oyun sanıp zararlıyı kendisi çalıştırır.','Trojan: the user runs the harmful code, believing it is a free game.'),net({troj:1,inf:1,hot:0,bug:[-4,2.2,1.1],note:_('truva atı','trojan'),nx:-5})),
     F(_('Virüs: başka bir dosyaya tutunur, dosya açıldıkça çalışır.','Virus: it attaches to another file and runs whenever that file is opened.'),net({inf:1,hot:0,bug:[-5.9,2.2,1.1],note:_('virüs','virus'),nx:-5})),
     F(_('Solucan: ağdaki açıktan kimse tıklamadan öbür makinelere geçer.','Worm: through a network flaw it reaches other machines with no click at all.'),net({inf:3,w:2,bug:[5,2.6,-1],note:_('solucan','worm'),nx:0})),
     F(_('Fidye yazılımı: dosyalar şifrelenir, anahtar saldırgandadır.','Ransomware: files are encrypted and the attacker holds the key.'),net({inf:3,enc:1,note:_('fidye yazılımı','ransomware'),nx:-5}))]},
   {t:_('Tampon taşması','Buffer overflow'),cam:[18,24],key:3,body:[
     _('Program sabit boyutlu bir tampona, boyunu denetlemeden veri kopyalarsa fazlası komşu alanların üzerine yazılır. Yığında tamponun yukarısında **dönüş adresi** durur.','If a program copies data into a fixed-size buffer without checking its length, the excess overwrites what lies next to it. On the stack the **return address** sits above the buffer.'),
     _('Dönüş adresi ezilirse işlev bitince işlemci yanlış yere gider: program çöker ya da saldırganın seçtiği koda yönelir. Kökten çözüm her yazmada sınır denetimi yapmaktır.','If the return address is overwritten, the CPU goes to the wrong place when the function returns: the program crashes or follows the attacker’s choice. The real cure is a bounds check on every write.')],
    frames:[F(_('İşlev çağrıldı: 8 baytlık tampon, üstünde kayıtlı adresler.','A function is called: an 8-byte buffer with saved addresses above it.'),stack(0)),
     F(_('5 baytlık girdi tampona sığar. Sorun yok.','A 5-byte input fits in the buffer. No problem.'),stack(5,{st:'buf'})),
     F(_('12 bayt: ilk 8 tampona, kalan 4 eski çerçeve adresinin üzerine yazılır.','12 bytes: 8 fill the buffer, the other 4 overwrite the saved frame pointer.'),stack(12,{st:'sfp'})),
     F(_('16 bayt: taşma dönüş adresine ulaşır.','16 bytes: the overflow reaches the return address.'),stack(16,{st:'ret'})),
     F(_('İşlev dönerken işlemci bozulmuş adrese atlar.','When the function returns, the CPU jumps to the corrupted address.'),stack(16,{st:'cpu',go:1,note:_('çökme ya da ele geçirme','crash or takeover')})),
     F(_('Sınır denetimi varsa yalnız 8 bayt yazılır, adres sağlam kalır.','With a bounds check just 8 bytes are written and the address stays intact.'),stack(8,{st:'buf',ok:1,go:1,note:_('doğru yere dönüş','returns correctly')}))]},
   {t:_('Ayrıcalık yükseltme','Privilege escalation'),cam:[18,30],key:2,body:[
     _('Saldırgan çoğu zaman önce düşük yetkili bir hesapla içeri girer. **Ayrıcalık yükseltme** (privilege escalation), sahip olmaması gereken hakları ele geçirmesidir.','An attacker often gets in first with a low-privilege account. **Privilege escalation** means gaining rights they were never meant to have.'),
     _('Dikey yükseltmede normal kullanıcı root ya da çekirdek düzeyine çıkar; yatay yükseltmede aynı düzeydeki başka bir kullanıcının verisine ulaşır. Yol genellikle yetkili çalışan bir programdaki hata ya da yanlış ayardır.','Vertically, a normal user reaches root or kernel level; horizontally, they reach the data of another user at the same level. The route is usually a bug in a privileged program or a bad setting.')],
    frames:[F(_('Saldırgan sıradan bir kullanıcı hesabıyla içeride.','The attacker is inside with an ordinary user account.'),levels(0)),
     F(_('root olarak çalışan bir programda hata bulur.','They find a bug in a program that runs as root.'),levels(0,{flaw:1})),
     F(_('Hata yüzünden program onun istediğini root yetkisiyle yapar.','Because of the bug, the program does their bidding with root power.'),levels(1,{flaw:1,up:1})),
     F(_('Çekirdekteki bir açık en üst düzeyi verir: her şeye erişim.','A kernel flaw gives the top level: access to everything.'),levels(2,{kf:1,up2:1})),
     F(_('Yatay yükseltme: düzey aynı, ama başkasının alanı.','Horizontal escalation: same level, but someone else’s domain.'),levels(0,{pos:3,side:1}))]},
   {t:_('Kimlik avı','Phishing'),cam:[14,42],key:2,body:[
     _('**Kimlik avı** (phishing) yazılım açığı yerine insanı hedef alır: güvenilen bir kurumdan geliyormuş gibi görünen ileti, kullanıcıyı sahte bir sayfaya götürür.','**Phishing** targets the person, not a software flaw: a message that seems to come from a trusted organisation leads the user to a fake page.'),
     _('Korunmak için adres denetlenir, beklenmedik bağlantıya tıklanmaz ve çok etmenli doğrulama açılır. Parola yöneticisi sahte adreste parolayı doldurmadığı için de işe yarar.','Defend by checking the address, not following unexpected links and turning on multi-factor authentication. A password manager also helps, as it will not fill a password on the wrong address.')],
    frames:[F(_('“Hesabın kapanacak” diyen acil bir e-posta gelir.','An urgent e-mail arrives saying “your account will be closed”.'),phish({st:0,mail:1})),
     F(_('Bağlantı gerçeğe çok benzeyen bir giriş formu açar.','The link opens a login form that looks much like the real one.'),phish({st:1,form:1,addr:1,tok:[-5.4,3,1.4]})),
     F(_('Kullanıcı parolasını yazar; parola sahte siteye gider.','The user types the password, and it goes to the fake site.'),phish({st:2,form:1,addr:1,send:1,tok:[-.6,1.8,2.6]})),
     F(_('Saldırgan parolayı alır ve gerçek hizmette dener.','The attacker takes the password and tries it on the real service.'),phish({st:3,form:1,steal:1,use:1,tok:[6.6,2.3,0]})),
     F(_('İkinci etmen istenirse yalnız parola yetmez.','If a second factor is required, the password alone is not enough.'),phish({st:3,form:1,use:1,stop:1,tok:[3.6,2.6,-3.8]}))]},
   {t:_('Hizmet engelleme ve özet','Denial of service and recap'),cam:[20,40],key:2,body:[
     _('**Hizmet engelleme** (DoS) sistemi çalmaz, kullanılamaz hale getirir: işlemci, bellek, bant genişliği ya da bağlantı kuyruğu tüketilir. Saldırı çok sayıda ele geçirilmiş cihazdan gelirse **DDoS** denir.','**Denial of service** (DoS) does not steal from a system, it makes it unusable by using up CPU, memory, bandwidth or the connection queue. When it comes from many hijacked devices it is called **DDoS**.'),
     _('Güvenliğin üç hedefi: **gizlilik**, **bütünlük**, **erişilebilirlik**. Kimlik avı ve veri hırsızlığı gizliliği, fidye yazılımı bütünlük ve erişilebilirliği, DoS erişilebilirliği bozar.','Security has three goals: **confidentiality**, **integrity** and **availability**. Phishing and data theft break confidentiality, ransomware breaks integrity and availability, DoS breaks availability.')],
    frames:[F(_('Saniyede 10 istek gelir, sunucu 100 isteği kaldırır.','10 requests arrive each second and the server can handle 100.'),dos({legit:10,fake:0})),
     F(_('Ele geçirilmiş cihazlar istek yağdırmaya başlar.','Hijacked devices start pouring in requests.'),dos({legit:10,fake:190})),
     F(_('Yük 1000/s: kuyruk dolu, gerçek isteklerin çoğu yanıtsız kalır.','At 1000/s the queue is full and most real requests go unanswered.'),dos({legit:10,fake:990})),
     F(_('Süzme ve hız sınırlama sahte trafiğin çoğunu sunucudan önce keser.','Filtering and rate limiting cut most fake traffic before the server.'),dos({legit:10,fake:40,filt:1}))]}],
  quiz:{q:_('Kullanıcı hiçbir şeye tıklamadan ağ üzerinden kendiliğinden yayılan zararlı yazılım hangisidir?','Which malware spreads over the network by itself, without the user clicking anything?'),
   a:[_('Truva atı','A trojan'),_('Solucan','A worm'),_('Kimlik avı iletisi','A phishing message')],ok:1,
   why:_('Solucan bir ağ açığından kendini kopyalar. Truva atını kullanıcı kendisi çalıştırır, kimlik avı ise insanı kandırır.','A worm copies itself through a network flaw. A trojan is run by the user, and phishing fools a person.')}};
});
