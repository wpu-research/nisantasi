"""Ders denetimi.
  python3 ders/test/check.py [ders-id]          kurallar: yapı, NaN, iç içe cisim, küçük yazı, konsol hatası
  python3 ders/test/check.py ders-id --shot     ayrıca bütün kareleri tek görselde toplar ($SHOTS/<id>.png)
  python3 ders/test/check.py ders-id --shot --step=3 [--en] [--dark]   yalnız bir adım, büyük
"""
import sys, os, pathlib, base64
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[1]
arg = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:].split('=') + ['1'])[:2] for a in sys.argv[1:] if a.startswith('--'))
only = arg[0] if arg else None
out = pathlib.Path(os.environ.get('SHOTS') or os.environ.get('TMPDIR', '/tmp')) / 'shots'
err = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 1366, 'height': 800}, reduced_motion='reduce')
    g.on('pageerror', lambda e: err.append(str(e)))
    g.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and err.append(m.text))
    if 'dark' in opt: g.add_init_script("localStorage.setItem('esof301:theme','dark')")
    lang = 'en' if 'en' in opt else 'tr'
    g.goto(f'file://{root}/index.html{"?only=" + only if only else ""}#/{lang}', wait_until='load')
    g.wait_for_selector('.shell')
    if only and not g.evaluate('id=>LESSONS.some(f=>f().id===id)', only): err.append('ders yüklenemedi: ' + only)
    r = g.evaluate('id=>lintLessons(id)', only)
    info = g.evaluate('()=>LESSONS.map(f=>{const l=f();return l.id+":"+l.steps.length+"/"+l.steps.reduce((a,s)=>a+s.frames.length,0)}).join(" ")')
    if only and 'shot' in opt:
        out.mkdir(parents=True, exist_ok=True)
        url = g.evaluate('''([id,st])=>{const l=LESSONS.map(f=>f()).find(l=>l.id===id),w=st?900:560,h=st?520:330,cols=st?2:4,
          all=l.steps.flatMap((s,i)=>st&&i!==st-1?[]:s.frames.map((f,j)=>[s,f,`${i+1}.${j+1} ${f.c}`]));
          const cv=document.createElement('canvas');document.body.append(cv);const S=new Stage(cv,{preserve:true});S.dead=true;S.instant=true;S.fixed=[w,h];S.size();
          const o=document.createElement('canvas');o.width=w*cols;o.height=(h+22)*Math.ceil(all.length/cols);const x=o.getContext('2d');x.fillStyle=cssv('bg');x.fillRect(0,0,o.width,o.height);x.font='13px sans-serif';
          all.forEach(([s,f,c],k)=>{S.fit(s);S.show(f);S.tick(0);S.draw();const X=k%cols*w,Y=Math.floor(k/cols)*(h+22);x.drawImage(cv,X,Y,w,h);x.fillStyle=cssv('ink');x.fillText(c.slice(0,st?130:82),X+6,Y+h+14)});return o.toDataURL('image/png')}''', [only, int(opt.get('step', 0))])
        f = out / f'{only}{"-" + opt["step"] if "step" in opt else ""}.png'
        f.write_bytes(base64.b64decode(url.split(',')[1])); print('görsel:', f)
    b.close()
print('\n'.join(r[:50]))
if err: print('konsol:', err[:10])
print(info)
print('SORUN' if r or err else 'TEMİZ', len(r))
sys.exit(bool(r or err))
