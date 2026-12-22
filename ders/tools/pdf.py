"""PDF ders notlarını üretir: ders/pdf/ESOF301-final-notu-<dil>[-bolum-N].pdf
   python3 ders/tools/pdf.py [tr|en] [bölüm no]    (parametresiz: hepsi)"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[1]; out = root / 'pdf'; out.mkdir(exist_ok=True)
langs = [a for a in sys.argv[1:] if a in ('tr', 'en')] or ['tr', 'en']
nums = [int(a) for a in sys.argv[1:] if a.isdigit()]
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for lang in langs:
        for n in nums or [None, *range(11)]:
            g = b.new_page(reduced_motion='reduce'); g.goto(f'file://{root}/index.html#/{lang}'); g.wait_for_selector('.shell')
            miss = g.evaluate('([l,n])=>buildNotes(l,n)', [lang, n])
            if miss: print('EKSİK:', miss); bad = 1
            course = 'ESOF301 İşletim Sistemleri' if lang == 'tr' else 'ESOF301 Operating Systems'
            uni = 'Nişantaşı Üniversitesi' if lang == 'tr' else 'Nişantaşı University'
            who = 'Dr. Öğr. Üyesi Murat Arslan' if lang == 'tr' else 'Asst. Prof. Dr. Murat Arslan'
            st = 'font:8px sans-serif;color:#536174;width:100%;padding:0 14mm;display:flex;justify-content:space-between'
            f = out / f'ESOF301-final-notu-{lang}{"" if n is None else f"-bolum-{n}"}.pdf'
            g.pdf(path=str(f), format='A4', print_background=True, display_header_footer=True, outline=True, tagged=True,
                  margin=dict(top='17mm', bottom='16mm', left='14mm', right='14mm'),
                  header_template=f'<div style="{st}"><span>{uni}</span><span>{course}</span></div>',
                  footer_template=f'<div style="{st}"><span>{who}</span><span class="pageNumber"></span></div>')
            print(f.name, round(f.stat().st_size / 1e6, 2), 'MB'); g.close()
    b.close()
sys.exit(bad)
