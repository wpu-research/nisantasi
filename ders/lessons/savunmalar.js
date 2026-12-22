lesson(()=>{
  /* 1: tuzlu parola özeti. Gösterim amaçlı küçük özet işlevi; değerler hesaplanır */
  const toy=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return('0000'+(h&0xffff).toString(16)).slice(-4)};
  const PW=_('kedi42','tiger42'),S1='x7',S2='q9',H1=toy(S1+PW),H2=toy(S2+PW),HW=toy(S1+'kedi43');
  const hash=(o={})=>[
    P('pin',-6,0,3.4,3.4,_('Girilen','Entered')),
    B('pw',-6,.45,-.6,2.6,.6,1,o.pw||PW,{c:'usr',mono:1,flat:1,hot:o.st===0,fs:.46}),
    B('salt',o.mix?-1.9:-6,o.mix?1.5:.45,o.mix?0:.8,1.4,.6,1,_('tuz ','salt ')+(o.salt||S1),{c:'gold',mono:1,flat:1,hot:o.st===1,in:o.mix?1:undefined,fs:.36}),
    P('ph',-.6,0,3.6,3.4,_('Özet işlevi','Hash function')),M('gear','gr',-.6,.45,0,{s:1.6,hot:o.st===2}),
    P('pt',6,0,4.6,5,_('Parola tablosu','Password table')),
    B('u1',6,.45,-1.3,4,.5,1,'ayse  '+S1+'  '+H1,{c:'p3',mono:1,flat:1,ghost:!o.r1,hot:o.st===3,fs:.4}),
    B('u2',6,.45,0,4,.5,1,o.r2?'can   '+S2+'  '+H2:'',{c:'p5',mono:1,flat:1,ghost:!o.r2,hot:o.st===4,fs:.4}),
    o.in&&L('a',[[-4.6,1,0],[-2.3,1,0]],{c:'accent',flow:1,th:.09}),
    o.out&&L('b',[[1.1,1,0],[3.6,1,-1]],{c:'accent',flow:1,th:.09}),
    o.res&&T('res',-.6,3.9,0,o.res,{pill:1,mono:1,c:o.bad?'bad':'ok',fs:.44})];

  /* 2: çok etmenli doğrulama: iki kapı */
  const mfa=(x,o={})=>[
    P('pa',-6.6,0,3.2,4,_('Giriş yapan','Signing in')),P('pz',6.4,0,3.4,4,_('Hesap','Account')),M('server','sv',6.4,.45,0,{hot:o.in}),
    [['g1',-2.6,_('bildiğin:\nparola','know:\npassword'),o.g1],['g2',1.6,_('sahip olduğun:\ntelefon','have:\nphone'),o.g2]].map(([id,gx,s,st])=>[
      B(id+'a',gx,0,-1.9,.7,2.2,1.4,'',{c:'hw'}),B(id+'b',gx,0,1.9,.7,2.2,1.4,'',{c:'hw'}),
      B(id,gx,st==='ok'?2.3:0,0,.5,st==='ok'?.35:2,2.4,'',{c:st==='ok'?'ok':st==='no'?'bad':'gold',hot:!!st,flat:1}),
      T(id+'t',gx,3.6,-.6,s,{pill:1,fs:.4})]),
    M('app','who',x,o.y??.45,0,{c:o.att?'bad':'usr',hot:1,s:1.2}),T('whot',x,2.5,0,o.att?_('saldırgan','attacker'):'ayse',{pill:1,c:o.att?'bad':'ink',fs:.44}),
    o.note&&T('nt',o.nx??0,.6,4,o.note,{pill:1,c:o.att?'bad':'ok'})];

  /* 3: bellek korumaları. Kule: yığın çerçevesi; ASLR adresleri üç çalıştırmada farklı */
  const BASE=[0x7ffd1000,0x7ffa6000,0x7ffe3000],hx=v=>'0x'+v.toString(16);
  const mem=(o={})=>{
    const run=o.run??0,dy=o.aslr?[0,.9,.45][run]:0,Y=.45+dy;
    return[P('pm',0,0,5.4,3.2,_('Sürecin yığını','Process stack')),
      o.aslr&&B('gap',0,.45,0,4.2,Math.max(.05,dy),2,'',{ghost:1}),
      B('buf',0,Y,0,4.2,1.1,2,o.nx?_('tampon: veri (çalışmaz)','buffer: data (no exec)'):_('tampon','buffer'),{c:o.bad?'bad':'p1',face:'front',flat:1,hot:o.st==='buf',fs:.4}),
      B('can',0,Y+1.15,0,4.2,o.can?.7:.08,2,o.can?(o.bad?_('kanarya: bozuk!','canary: broken!'):_('kanarya: 9f3a','canary: 9f3a')):'',{c:o.bad?'bad':'gold',face:'front',flat:1,ghost:!o.can,hot:o.st==='can',fs:.4}),
      B('ret',0,Y+(o.can?1.9:1.28),0,4.2,.9,2,_('dönüş adresi','return address'),{c:'p5',face:'front',flat:1,hot:o.st==='ret',fs:.4}),
      o.aslr&&T('ad',-4.6,Y+.5,1,hx(BASE[run]),{mono:1,pill:1,c:'accent',fs:.44}),
      o.aslr&&T('rn',-4.6,Y+1.6,1,_('çalıştırma ','run ')+(run+1),{c:'muted'}),
      P('pc',6.4,0,3.4,3.2,_('İşlemci','Processor')),M('cpu','cpu',6.4,.45,0,{label:'CPU',hot:o.st==='cpu'}),
      o.nx&&[L('x',[[4.8,1.2,.6],[2.5,1,.8]],{c:'bad',flow:1,th:.09}),T('nxn',4,2.6,0,_('NX: çalıştırma yasak','NX: execution denied'),{pill:1,c:'bad'})],
      o.note&&T('nt',4.4,3.8,0,o.note,{pill:1,c:o.bad?'bad':'ok'})];
  };

  /* 4: simetrik ve açık anahtarlı şifreleme. Kaydırma şifresi yalnız gösterim */
  const enc=s=>s.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-65+3)%26+65)),MSG=_('NOT 90','MARK 90'),CT=enc(MSG);
  const crypt=(o)=>[
    P('pa',-5.4,0,4,4.4,_('Ayşe (gönderen)','Ayşe (sender)')),P('pb',5.4,0,4,4.4,_('Bora (alıcı)','Bora (receiver)')),
    M('screen','sa',-5.4,.45,-1,{s:1.1,hot:o.st===0}),M('screen','sb',5.4,.45,-1,{s:1.1,hot:o.st===3}),
    B('msg',o.mx,.45,1,2.4,.7,1.2,o.locked?CT:MSG,{c:o.locked?'p4':'ok',mono:1,flat:1,hot:1,in:1,fs:.46}),
    K('ka',o.ka[0],o.ka[1],o.ka[2],o.ka[3],{c:o.sym?'gold':o.ka[4]||'ok',rad:.34}),
    K('kb',o.kb[0],o.kb[1],o.kb[2],o.kb[3],{c:o.sym?'gold':o.kb[4]||'bad',rad:.34}),
    L('net',[[-3.2,.2,1],[3.2,.2,1]],{plain:1,c:'line',th:.09}),
    o.eve&&[M('app','ev',0,.45,3.4,{c:'bad'}),T('evt',0,.3,5.2,_('dinleyen: yalnız ','eavesdropper sees ')+CT,{pill:1,c:'bad'})],
    T('md',0,3.4,-1,o.sym?_('simetrik: tek anahtar','symmetric: one key'):_('açık anahtarlı: anahtar çifti','public key: a key pair'),{pill:1,c:'accent',fs:.46})];
  const shared=_('ortak','shared'),pub=_('B açık','B public'),prv=_('B özel','B private');

  /* 5: katmanlı savunma: art arda duvarlar */
  const layers=(o={})=>{
    const W=[[-4,_('güvenlik\nduvarı','firewall')],[-.6,_('kimlik\ndoğrulama','authenti-\ncation')],[2.8,_('erişim\ndenetimi','access\ncontrol')]];
    return[W.map(([x,s],i)=>[B('wa'+i,x,0,-2,.6,1.8,2.4,'',{c:'hw'}),B('wb'+i,x,0,2,.6,1.8,2.4,'',{c:'hw'}),
        B('gt'+i,x,0,0,.45,i===0&&o.hole?.25:1.6,1.5,'',{c:i===0&&o.hole?'bad':o.stop===i?'ok':'gold',hot:o.stop===i||(i===0&&o.hole),flat:1}),
        T('wt'+i,x,2.9,-2,s,{pill:1,fs:.4})]),
      P('pd',6.2,0,3,3,_('Veri','Data')),M('disk','dsk',6.2,.45,0),
      o.sand!==undefined&&[B('sbx',-2.3,0,4.6,2.8,.15,2.6,'',{c:'accent'}),B('gl1',-2.3,.15,3.35,2.8,1.4,.1,'',{ghost:1,c:'usr'}),B('gl2',-3.65,.15,4.6,.1,1.4,2.4,'',{ghost:1,c:'usr'}),
        M('app','br',-2.3,.15,4.6,{label:_('tarayıcı\nsekmesi','browser\ntab'),hot:o.sand===1}),T('sbt',.9,.8,5,_('korumalı alan','sandbox'),{pill:1,c:'accent'})],
      o.at&&K('atk',o.at[0],o.at[1]??.6,o.at[2]??0,'',{c:'bad',rad:.4}),
      o.patch&&[B('pt',-3.9,0,0,.55,1.6,1.5,'',{c:'ok',hot:1,in:1,flat:1}),T('ptt',-4,.8,2,_('yama','patch'),{pill:1,c:'ok'})],
      o.note&&T('nt',o.nx??0,o.ny??.4,o.nz??4.6,o.note,{pill:1,c:o.nc||'ok'})];
  };

  return{id:'savunmalar',goal:_('Saldırıları hangi mekanizmalar zorlaştırır ya da durdurur?','Which mechanisms make attacks harder or stop them?'),
  steps:[
   {t:_('Kimlik doğrulama ve tuzlu özet','Authentication and salted hashes'),cam:[14,42],key:4,body:[
     _('**Kimlik doğrulama** (authentication) kullanıcının kim olduğunu sınar. Sistem parolayı düz metin saklamaz; geri döndürülmesi çok zor olan **özet** (hash) değerini saklar ve girişte yeniden hesaplayıp karşılaştırır.','**Authentication** checks who the user is. The system does not store the password as plain text; it stores a **hash**, which is very hard to reverse, then recomputes and compares it at login.'),
     _('**Tuz** (salt), her kullanıcı için rastgele bir değerdir ve parolayla birlikte özetlenir. Aynı parolalar farklı özet verir, hazır tablolar işe yaramaz; gerçek sistemler bcrypt, scrypt ya da Argon2 gibi bilerek yavaş işlevler kullanır.','A **salt** is a random value per user, hashed together with the password. Equal passwords give different hashes and precomputed tables stop working; real systems use deliberately slow functions such as bcrypt, scrypt or Argon2.')],
    frames:[F(_('ayse parolasını belirliyor. Sistem ona rastgele bir tuz seçer.','ayse sets a password. The system picks a random salt for her.'),hash({st:1})),
     F(_('Tuz ve parola birlikte özet işlevine girer.','Salt and password go into the hash function together.'),hash({st:2,mix:1,in:1})),
     F(_('Tabloya parola değil, tuz ile özet yazılır (değerler örnektir).','The table gets the salt and the hash, not the password (values are illustrative).'),hash({st:3,r1:1,out:1,res:H1})),
     F(_('Girişte aynı hesap yapılır: yanlış parola farklı özet verir.','Login repeats the sum: a wrong password gives a different hash.'),hash({st:2,mix:1,in:1,r1:1,pw:'kedi43',res:HW+' ≠ '+H1,bad:1})),
     F(_('can aynı parolayı seçse de tuzu başka olduğundan özeti farklıdır.','can picks the same password, but another salt gives another hash.'),hash({st:4,mix:1,in:1,out:1,r1:1,r2:1,salt:S2,res:H2+' ≠ '+H1}))]},
   {t:_('Çok etmenli doğrulama','Multi-factor authentication'),cam:[18,34],key:3,body:[
     _('Etmenler üç sınıftır: **bildiğin** (parola, PIN), **sahip olduğun** (telefon, güvenlik anahtarı) ve **olduğun** (parmak izi, yüz). Çok etmenli doğrulama en az iki farklı sınıf ister.','Factors come in three classes: something you **know** (password, PIN), something you **have** (phone, security key) and something you **are** (fingerprint, face). Multi-factor authentication requires two different classes.'),
     _('İki parola iki etmen sayılmaz. Kimlik avına karşı en güçlü seçenek, adrese bağlı çalışan donanım anahtarları ve geçiş anahtarlarıdır (passkey); SMS kodu daha zayıftır.','Two passwords are not two factors. Against phishing the strongest choices are hardware keys and passkeys, which are bound to the site address; SMS codes are weaker.')],
    frames:[F(_('Hesaba giden yolda iki kapı var.','Two doors stand on the way to the account.'),mfa(-6.6)),
     F(_('Doğru parola birinci kapıyı açar.','The correct password opens the first door.'),mfa(-.5,{g1:'ok'})),
     F(_('Telefondaki onay ikinci kapıyı açar ve oturum başlar.','Approval on the phone opens the second door and the session starts.'),mfa(4,{g1:'ok',g2:'ok',in:1,note:_('giriş başarılı','signed in'),nx:4})),
     F(_('Saldırgan parolayı çalmış olsa da telefon onda değil.','An attacker may have stolen the password, but does not have the phone.'),mfa(-.5,{att:1,g1:'ok',g2:'no',note:_('ikinci etmen yok','no second factor')}))]},
   {t:_('Bellek korumaları','Memory protections'),cam:[18,26],key:2,body:[
     _('**Yığın kanaryası** dönüş adresinin önüne konan gizli bir değerdir; işlev dönmeden denetlenir. **NX** (çalıştırılamaz) biti veri sayfalarındaki baytların komut olarak çalıştırılmasını donanım düzeyinde engeller.','A **stack canary** is a secret value placed before the return address and checked before the function returns. The **NX** (no-execute) bit makes the hardware refuse to run bytes on data pages as instructions.'),
     _('**ASLR**, yığın, öbek ve kitaplıkların adreslerini her çalıştırmada rastgele seçer. Bu önlemler hatayı düzeltmez, istismarı zorlaştırır.','**ASLR** picks the addresses of the stack, heap and libraries at random on each run. These measures do not fix the bug; they make exploiting it harder.')],
    frames:[F(_('Derleyici tampon ile dönüş adresi arasına bir kanarya koyar.','The compiler places a canary between the buffer and the return address.'),mem({can:1,st:'can'})),
     F(_('Taşma önce kanaryayı bozar; denetim bunu görür ve programı durdurur.','An overflow breaks the canary first; the check sees it and stops the program.'),mem({can:1,bad:1,st:'can',note:_('program sonlandırıldı','program aborted')})),
     F(_('NX: işlemci yığındaki veriyi komut diye çalıştırmayı reddeder.','NX: the processor refuses to execute data on the stack as code.'),mem({can:1,nx:1,st:'cpu'})),
     F(_('ASLR: ilk çalıştırmada yığın bu adreste.','ASLR: on the first run the stack sits at this address.'),mem({can:1,aslr:1,run:0})),
     F(_('İkinci çalıştırmada yer değişir.','On the second run it has moved.'),mem({can:1,aslr:1,run:1})),
     F(_('Üçüncüde yine başka: saldırgan adresi önceden bilemez.','A third place on the third run: the attacker cannot know it in advance.'),mem({can:1,aslr:1,run:2}))]},
   {t:_('Simetrik ve açık anahtarlı şifreleme','Symmetric and public-key encryption'),cam:[14,38],key:4,body:[
     _('**Simetrik şifrelemede** (örneğin AES) şifreleyen ve çözen aynı anahtarı kullanır. Hızlıdır, ama anahtarın karşı tarafa güvenle ulaştırılması gerekir.','In **symmetric encryption** (AES, for example) the same key encrypts and decrypts. It is fast, but the key must somehow reach the other side safely.'),
     _('**Açık anahtarlı şifrelemede** açık anahtarla şifrelenen yalnız özel anahtarla çözülür; özel anahtarla atılan **imza** açık anahtarla doğrulanır. TLS gibi protokoller açık anahtarı kimlik ve anahtar anlaşması için, simetriği veri için kullanır.','In **public-key encryption**, what the public key encrypts only the private key can open; a **signature** made with the private key is checked with the public one. Protocols such as TLS use public keys for identity and key agreement, and symmetric keys for data.')],
    frames:[F(_('Simetrik: iki tarafta aynı anahtar. Mesaj düz metin.','Symmetric: both sides hold the same key. The message is plain text.'),crypt({sym:1,st:0,mx:-5.4,ka:[-3.9,.45,-.4,shared],kb:[6.8,.45,.1,shared]})),
     F(_('Ayşe şifreler; yolda dinleyen anlamsız metin görür (gösterim şifresi).','Ayşe encrypts; a listener sees nonsense on the way (toy cipher).'),crypt({sym:1,mx:0,locked:1,eve:1,ka:[-3.9,.45,-.4,shared],kb:[6.8,.45,.1,shared]})),
     F(_('Açık anahtarlı: Bora açık anahtarını herkese verebilir.','Public key: Bora can hand his public key to anyone.'),crypt({st:0,mx:-5.4,ka:[-3.9,.45,-.4,pub,'ok'],kb:[6.8,.45,.1,prv,'bad']})),
     F(_('Ayşe mesajı Bora’nın açık anahtarıyla şifreler.','Ayşe encrypts the message with Bora’s public key.'),crypt({mx:0,locked:1,eve:1,ka:[-3.9,.45,-.4,pub,'ok'],kb:[6.8,.45,.1,prv,'bad']})),
     F(_('Yalnız Bora’nın özel anahtarı açar; özel anahtar hiç yola çıkmadı.','Only Bora’s private key opens it, and that key never travelled.'),crypt({st:3,mx:5.4,ka:[-3.9,.45,-.4,pub,'ok'],kb:[6.8,.45,.1,prv,'bad']}))]},
   {t:_('Katmanlı savunma','Defense in depth'),cam:[14,40],key:3,body:[
     _('Hiçbir önlem tek başına yetmez. **Katmanlı savunma** (defense in depth), biri aşılınca sıradakinin durdurması için üst üste önlem kurar; en az ayrıcalık, kayıt tutma ve yedek de bu katmanlardandır.','No single measure is enough. **Defense in depth** stacks measures so that when one fails the next one stops the attack; least privilege, logging and backups are layers too.'),
     _('**Korumalı alan** (sandbox) güvenilmeyen kodu sınırlı sistem çağrıları ve dosyalarla çalıştırır. **Güncelleme** bilinen açıkları kapatır; geciken yama en sık görülen ihmallerdendir.','A **sandbox** runs untrusted code with a limited set of system calls and files. **Updates** close known holes; late patching is one of the most common lapses.')],
    frames:[F(_('Veriye ulaşmak için art arda üç engel geçilmeli.','Three barriers must be passed to reach the data.'),layers({at:[-6.2]})),
     F(_('Güncellenmemiş bir açık ilk duvarda gedik bırakır.','An unpatched flaw leaves a gap in the first wall.'),layers({hole:1,at:[-2.6],note:_('yama eksik','missing patch'),nx:-4,nc:'bad'})),
     F(_('Sonraki katman, kimlik doğrulama, saldırganı yine durdurur.','The next layer, authentication, still stops the attacker.'),layers({hole:1,at:[-1.3],stop:1,note:_('durduruldu','stopped'),nx:-.6})),
     F(_('Güncelleme gediği kapatır.','The update closes the gap.'),layers({patch:1,at:[-5.4],stop:0,note:_('açık kapandı','hole closed'),nx:-4})),
     F(_('Korumalı alandaki sekme ele geçse bile dışarıya erişemez.','Even a hijacked tab in a sandbox cannot reach outside it.'),layers({patch:1,sand:1,at:[-1.3,.5,4.6],note:_('içeride kaldı','contained'),nx:-2.3,ny:2.4,nz:4.6}))]}],
  quiz:{q:_('Parolalara tuz eklemenin temel amacı nedir?','What is the main purpose of salting passwords?'),
   a:[_('Parolayı sonradan geri okuyabilmek','To read the password back later'),_('Aynı parolaların farklı özet vermesi ve hazır tabloların boşa çıkması','So equal passwords hash differently and precomputed tables fail'),_('Girişi hızlandırmak','To speed up login')],ok:1,
   why:_('Tuz kullanıcıya özgüdür, bu yüzden saldırgan her hesabı ayrı ayrı denemek zorunda kalır. Özet yine geri döndürülmez.','The salt is unique per user, so an attacker must attack each account separately. The hash still cannot be reversed.')}};
});
