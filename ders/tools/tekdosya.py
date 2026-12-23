"""Bütün siteyi tek HTML'de toplar (Lovable'a yüklemek, e-posta ya da USB ile paylaşmak için).
   python3 ders/tools/tekdosya.py <çıktı.html> [pdf-adresi]      pdf-adresi: PDF'lerin durduğu klasörün tam adresi"""
import sys, re, json, pathlib
R = pathlib.Path(__file__).resolve().parents[1]; rd = lambda p: (R / p).read_text(encoding='utf-8')
out, pdf = pathlib.Path(sys.argv[1]), (sys.argv[2].rstrip('/') + '/' if len(sys.argv) > 2 else 'pdf/')
js = lambda s: s.replace('</script', '<\\/script')
def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a); return s.replace(a, b)
def tag(s, pat, new):
    s, n = re.subn(pat, lambda m: new, s); assert n == 1, (n, pat); return s
# iframe sayfaları: three.js ve ortak stil bir kez gömülür, açılırken yerine konur; adres parametreleri __Q ile gelir
Q = '<script>window.__Q="@@Q@@"</script>'
def page(s):
    s = tag(s, r'<link rel="stylesheet" href="style\.css">', Q + '<style>@@STYLE@@</style>')
    s = tag(s, r'<script src="vendor/three\.min\.js"></script>', '<script>@@THREE@@</script>')
    return s.replace('location.search', '(window.__Q||location.search)')
sim = page(rd('sim.html'))
sim = tag(sim, r'<link rel="stylesheet" href="sim\.css">', '<style>' + rd('sim.css') + '</style>')
sim = tag(sim, r'<script src="sim\.js"></script>', '<script>' + js(rd('sim.js')).replace('location.search', '(window.__Q||location.search)') + '</script>')
pi = tag(page(rd('pi.html')), r'<script src="labs\.js"></script>', '<script>' + js(rd('labs.js')) + '</script>')
for n, p in (('sim', sim), ('pi', pi)):
    assert not re.search(r'(?:src|href)="(?!https?:|data:|#|\$|index)[\w./-]+"', p), n
cat = rd('catalog.js'); cat = cat[:cat.index('/* ?only=')]
ids = re.findall(r"\['([a-z0-9-]+)','[^']*','[^']*'\]", cat); assert len(ids) == len(list((R / 'lessons').glob('[!_]*.js'))), len(ids)
les = '\n'.join(rd(f'lessons/{i}.js') for i in ids)
app = once(rd('app.js'), '<iframe title="${esc(t)}" src="${x.src()}"></iframe>`;', '<iframe title="${esc(t)}"></iframe>`;$(\'.ext iframe\').srcdoc=EMBED(x.src());')
app = once(app, '`pdf/ESOF301', '`' + pdf + 'ESOF301')
if pdf.startswith('http'): app = app.replace('<a download href="${f(', '<a target="_blank" rel="noopener" href="${f(')
embed = '''const PAGES=JSON.parse(document.getElementById('pages').textContent);
const EMBED=u=>{const[p,q]=u.split('?'),t=id=>document.getElementById(id).textContent;return PAGES[p].replace('@@Q@@',()=>'?'+q).replace('@@STYLE@@',()=>t('css')).replace('@@THREE@@',()=>t('three'))};'''
h = rd('index.html')
h = tag(h, r'<link rel="stylesheet" href="style\.css">', '<style id="css">' + rd('style.css') + '</style>')
h = tag(h, r'<script src="vendor/three\.min\.js"></script>', '<script id="three">' + js(rd('vendor/three.min.js')) + '</script>')
h = tag(h, r'<script src="engine\.js"></script>', '<script>' + js(rd('engine.js')) + '</script>')
h = tag(h, r'<script src="catalog\.js"></script>', '<script>' + js(cat) + '</script>\n<script>' + js(les) + '</script>')
h = tag(h, r'<script src="labs\.js"></script>', '<script>' + js(rd('labs.js')) + '</script>')
h = tag(h, r'<script src="notes\.js"></script>\n?', '')
h = tag(h, r'<script src="app\.js"></script>', '<script type="application/json" id="pages">' + json.dumps({'sim.html': sim, 'pi.html': pi}, ensure_ascii=False).replace('<', '\\u003c') + '</script>\n<script>' + embed + '\n' + js(app) + '</script>')
out.parent.mkdir(parents=True, exist_ok=True); out.write_text(h, encoding='utf-8'); print(out, round(out.stat().st_size / 1e6, 2), 'MB')
