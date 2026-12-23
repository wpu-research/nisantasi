# Nisantasi

Nişantaşı Üniversitesi ESOF301 İşletim Sistemleri dersinin etkileşimli sitesi. Türkçe ve İngilizce; dersler, simülatörler ve Raspberry Pi labları tek sitede, `ders/` altında.

## İçerik

- **59 ders, 11 bölüm (0–10):** adım adım ilerleyen 3B sahneler, her dersin sonunda bir soru.
- **9 simülatör:** süreç yaşam döngüsü, Amdahl yasası, CPU zamanlayıcı, sınırlı tampon, yemek yiyen filozoflar, adres çevirme, sayfa değiştirme, disk zamanlama, dosya blokları.
- **10 Raspberry Pi labı (10. bölümde):** tarayıcıda çalışan simüle edilmiş Raspberry Pi 4 terminali. Komutların işletim sisteminin içinde yaptıkları 3B sahnede canlanır; tamamlanan lab kendiliğinden işaretlenir.
- **Final ders notu:** iki dilde, tamamı ya da bölüm bölüm, görselli PDF.
- **Rehberli tur (Pi labında):** sağ üstteki kutu 22 adımda komutları tek tek yazdırır (komutlar tıklamayla gelmez, elle yazılır); masaüstünde küçük bir proje kurulur (dizin, dosya, betik, izin, süreç, bellek, disk, boru) ve her komuttan sonra çıktı açıklanır. Tur bitince tarayıcıda `esof301:tour-done` anahtarı yazılır. Terminal çubuğundaki "Sesli anlat" düğmesi komut açıklamalarını sesli okur.
- **Proje yolu:** kenar çubuğundaki kart. Zorunlu dersler (Pi lablarının bağlı olduğu 10 ders) sesli anlatımla sonuna kadar dinlenir, "İleri" o zamana kadar kilitlidir; sonra Pi turu açılır. Durum tarayıcıda `esof301:gate` anahtarına yazılır, ders portalı (Lovable) proje seçimini buna göre açar.
- **Sesli anlatım:** üst çubuktaki hoparlör düğmesi. Tarayıcının kendi sesiyle (Web Speech) sayfa dilinde okur, kareleri altyazıyla birlikte ilerletir; ses dosyası yoktur, ses kalitesi tarayıcıya bağlıdır.
- Arama, açık/koyu tema, sunum modu. İlerleme yalnız tarayıcıda (localStorage) saklanır, hiçbir veri dışarı gitmez.

## Çalıştırma

Derleme ya da kurulum yok:

```bash
xdg-open ders/index.html
```

Adresler: `#/tr/<ders>/<adım>`, `#/tr/sim/<simülatör>`, `#/tr/lab/<1-10>` (İngilizce için `en`). Kökteki `esof301-operating-systems.html` ve `raspberry-pi-lab.html` eski bağlantılar içindir, siteye yönlendirir.

## Dosyalar

| Dosya | Görev |
|---|---|
| `ders/catalog.js`, `ders/lessons/` | Ders sırası ve dersler (yazım kuralları: `ders/SOZLESME.md`) |
| `ders/labs.js` | Simülatör ve lab listesi, hangi derse bağlı oldukları |
| `ders/app.js`, `ders/engine.js`, `ders/style.css` | Site kabuğu, 3B motor, ortak stil |
| `ders/sim.*`, `ders/pi.html` | Simülatörler ve Pi labı (kabuğun içinde iframe olarak açılır) |
| `ders/notes.js`, `ders/tools/pdf.py` | PDF ders notu |

```bash
python3 ders/test/check.py [ders-id]     # içerik ve sahne denetimi
python3 ders/tools/pdf.py [tr|en] [N]    # PDF'leri ders/pdf/ içine üretir
```

Bu iki betik Python Playwright ve `/usr/bin/google-chrome` ister. Dersler değişince PDF'leri yeniden üret.

## Teknoloji

Saf HTML, CSS, JavaScript; three.js r128 `ders/vendor/` içinde. Yazı tipleri Google Fonts'tan gelir, internet yoksa sistem yazı tipi kullanılır.

## Ortam değişkenleri

Yok.

## Lisans

Lisans belirtilmemiş.
