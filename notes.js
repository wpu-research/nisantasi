/* Baskı görünümü: dersleri görselli ders notuna çevirir. tools/pdf.py bu işlevi çağırıp PDF üretir. */
'use strict';
const NOTE={author:['Dr. Öğr. Üyesi Murat Arslan','Asst. Prof. Dr. Murat Arslan'],uni:['Nişantaşı Üniversitesi','Nişantaşı University'],code:'ESOF301'};
function buildNotes(lang,only){
  LANG=lang;const e=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),r=s=>e(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
  const all=new Map(LESSONS.map(f=>{const l=f();return[l.id,l]})),i=lang==='tr'?0:1,ch=COURSE.map((c,n)=>({...c,n})).filter(c=>only==null||c.n===only);
  document.documentElement.lang=lang;document.documentElement.dataset.theme='light';
  const cv=document.createElement('canvas');document.createElement('div').append(cv);const S=new Stage(cv,{preserve:true});S.dead=true;S.instant=true;S.fixed=[1000,560];S.size();S.sc.remove(S.grid);
  const o=document.createElement('canvas');o.width=1000;o.height=560;const g=o.getContext('2d');
  const pic=(s,f)=>{S.fit(s);S.show(f);S.tick(0);S.draw();g.fillStyle='#F3F6F9';g.fillRect(0,0,1000,560);g.drawImage(cv,0,0,1000,560);return o.toDataURL('image/jpeg',.8)};
  let toc='',body='';const miss=[];
  ch.forEach(c=>{
    toc+=`<li class="tc"><b>${c.n}. ${e(c.t[i])}</b></li>`;
    body+=`<section class="chap"><h1><span>${c.n}</span>${e(c.t[i])}</h1><p class="wk">${c.w?_('Hafta','Week')+' '+c.w:_('Derslerden önce','Before the lectures')}</p></section>`;
    c.l.forEach((x,k)=>{const l=all.get(x[0]),no=`${c.n}.${k+1}`;if(!l){miss.push(x[0]);return}
      toc+=`<li><a href="#n-${l.id}">${no} ${e(x[i+1])}</a></li>`;
      body+=`<article id="n-${l.id}"><h2>${no} ${e(x[i+1])}</h2><p class="goal">${r(l.goal)}</p>`+l.steps.map((s,j)=>{const kf=s.key??s.frames.length-1;
        return`<div class="step"><h3>${j+1}. ${e(s.t)}</h3><div class="row"><div>${s.body.map(p=>`<p>${r(p)}</p>`).join('')}</div><figure><img alt="" src="${pic(s,s.frames[kf])}"></figure></div><ol>${s.frames.map((f,q)=>`<li${q===kf?' class="k"':''}>${r(f.c)}</li>`).join('')}</ol></div>`}).join('')+
        `<div class="quiz"><h3>${_('Kendini dene','Check yourself')}</h3><p>${r(l.quiz.q)}</p><ol>${l.quiz.a.map(a=>`<li>${r(a)}</li>`).join('')}</ol><p class="ans"><b>${_('Cevap','Answer')}: ${'ABCD'[l.quiz.ok]}.</b> ${r(l.quiz.why)}</p></div></article>`})});
  document.body.className='notes';
  document.body.innerHTML=`<section class="cover"><p class="u">${NOTE.uni[i]}</p><p class="d">${_('Yazılım Mühendisliği','Software Engineering')}</p><div class="cc">${NOTE.code}</div><h1>${_('İşletim Sistemleri','Operating Systems')}</h1><p class="sub">${_('Final sınavı ders notu','Lecture notes for the final exam')}${only!=null?`<br>${_('Bölüm','Chapter')} ${only}: ${e(ch[0].t[i])}`:''}</p><p class="a">${NOTE.author[i]}</p>
   <p class="h">${_('Şekillerin altındaki numaralı satırlar olayın sırasını anlatır. Koyu satır, şekilde görünen andır.','The numbered lines under each figure tell the sequence of events. The bold line is the moment shown in the figure.')}</p></section>
   <section class="toc"><h1>${_('İçindekiler','Contents')}</h1><ol>${toc}</ol></section>${body}`;
  document.title=`ESOF301 ${_('Final sınavı ders notu','Lecture notes for the final exam')} · ${NOTE.author[i]}`;
  S.r.dispose();return miss;
}
