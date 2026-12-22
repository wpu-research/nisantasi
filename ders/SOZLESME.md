# Ders yazım sözleşmesi

Her ders tek dosya: `ders/lessons/<id>.js`. Id ve başlıklar `catalog.js` içinde. Biçim örneği: `lessons/_ornek.js` (5 sahne ailesi; önce onu ve `engine.js`'in ilk 35 satırını oku).

```js
lesson(()=>{
  const sahne=(durum)=>[ P(...), B(...), M(...) ];      // durumdan düğüm listesi üreten işlev
  return{id:'<id>',goal:_('tr','en'),steps:[
    {t:_('kısa başlık','short title'),body:[_('…','…'),_('…','…')],frames:[F(_('altyazı','caption'),sahne(…)),…],cam:[36,36]/*isteğe bağlı*/,key:2/*PDF'te basılacak kare, 0'dan; varsayılan son*/}],
  quiz:{q:_(),a:[_(),_(),_()],ok:1,why:_()}};
});
```

## İçerik
- **4–5 adım**, her adımda **3–6 kare**, 2 paragraf (paragraf başına 1–3 cümle). Son adım çoğu derste özet, karşılaştırma ya da sayısal örnek olsun. Final sınavına hazırlayacak kadar somut: tanım, neden, sayısal örnek, sık yapılan hata.
- Kaynak düzeyi: Silberschatz *Operating System Concepts* 10. baskı. Metinler **özgün** yazılır; kitaptan, os-visualized sitesinden ya da başka kaynaktan cümle, örnek dizisi veya çizim düzeni kopyalanmaz. `/tmp` altındaki indirilmiş site dosyalarına bakma.
- Algoritma sonuçları (Gantt, sayfa hatası, disk kafa hareketi, banker) elle yazılmaz: ders dosyasında küçük bir işlevle **hesaplanır**, altyazıdaki sayılar da o hesaptan gelir.
- Emin olmadığın tarih, sürüm, ölçüm yazma. Süreler büyüklük mertebesi olarak verilir (`~100 ns`).
- Türkçe önce düşünülür, İngilizce doğal karşılığıdır (kelime kelime çeviri değil). İngilizce terim Türkçe metinde ilk geçişte parantez içinde verilebilir: "ortak bellek (shared memory)". Terimler: süreç, iş parçacığı, çekirdek, kesme, sistem çağrısı, bağlam değiştirme, zamanlayıcı (scheduler), zaman dilimi, yazmaç, önbellek, yığın (stack), öbek (heap), sayfa, çerçeve, sayfa hatası, kilitlenme, açlık, eşzamanlama, sürücü, denetleyici, tampon.
- Uzun tire (—), emoji, "sadece X değil, Y", "adeta", "tıpkı…gibi" kalıpları yok. Altyazı tek kısa cümle ya da iki kısa cümle, en çok ~110 karakter.
- `**kalın**` yalnız tanımlanan terimde, body içinde.

## Sahne
- Eksenler: +x sağ-aşağı, +z sol-aşağı (kameraya), +y yukarı. `x,z` merkez, `y` taban. Platform (P) yüksekliği .45: üstündeki nesnenin `y`'si .45.
- Sahne genişliği ~10–16 birim, derinliği ~8–12. Çok yayma: yazılar küçülür (denetim 10 px altını reddeder). Boru/yazı dahil 45 düğümü geçme.
- **Aynı nesne bütün karelerde aynı id'yi taşısın**: hareket böyle oluşur. Kare arasında en az bir şey görünür biçimde değişsin (konum, hot, akış, sayı). Yalnız vurgu değiştirmek yetmez; mümkünse jeton (K) ya da blok yer değiştirsin.
- Renkler: `usr` uygulama, `kern` çekirdek, `accent` şu an olan şey, `bad` hata, `ok` başarı, `p1..p6` süreçler (P1=p1, P2=p2…), `idle/hw/muted` nötr.
- Kısa etiket: blok üstünde 1–2 sözcük, gerekirse `\n`. Uzun açıklama altyazıya. Etiket öndeki (büyük z) nesnenin arkasında kalmasın; arkadaki yüksek cisimler öndekileri örtmez, öndeki yüksek cisimler arkadakini örter.
- Bir nesne başka bir nesnenin içindeyse (kap içi) `in:1` ver, denetim iç içe uyarısı vermesin.
- Zaman çizelgesi (Gantt): x boyunca dizilen B blokları, genişlik=süre. Kuyruk: x boyunca jeton/blok. Tablo: x-z ızgarasında alçak B'ler. Bellek: y boyunca kule ya da x boyunca şerit.
- Her adım farklı bir sahne kurabilir; aynı sahneyi ilerletmek de iyidir. Ders içinde en az 2 farklı sahne kur. Ders konusunu anlatan **3B** nesneler kullan (M modelleri, kuleler, kapılar, duvarlar), düz kutu listesi yapma.

## Denetim (her ders için zorunlu)
```bash
cd /home/wpu/Desktop/Urunler/Nisantasi && SHOTS=<scratchpad> timeout 100 python3 ders/test/check.py <id> --shot
```
`TEMİZ 0` çıkana kadar düzelt. Sonra üretilen PNG'yi Read ile **aç ve bak**: örtülen etiket, üst üste binen yazı, boşlukta kalan nesne, yanlış ok, kareler arasında anlaşılmayan değişim. Düzelt, yeniden üret. Tek adıma yakından bakmak için `--step=N`, İngilizce için `--en`.

## Yasak
`engine.js`, `app.js`, `style.css`, `catalog.js`, `notes.js`, `tools/`, `test/`, `_ornek.js` ve başkasının ders dosyası değiştirilmez (motor hatası bulursan raporla). Commit, push, silme, paket kurma yok.
