/* Raspberry Pi labları: kurs sitesi ile ../raspberry-pi-lab.html arasındaki ortak liste. Sıra, lab sayfasındaki LABS ile aynıdır.
   l: bağlı olduğu ders · t: [tr,en] · p, q: Türkçe föy metni (İngilizcesi lab sayfasında) */
'use strict';
const PILABS=[
 {l:'bilgisayarin-ici',t:['Pi’ni tanı','Meet your Pi'],p:'Hangi çekirdek ve hangi donanım üzerinde çalışıyoruz? <b>/proc</b> dizini SD kartta durmaz; çekirdek onu o anda üretir.',
  q:'Pi’nin kaç CPU çekirdeği var? Mimarisi ne (<code>uname -m</code> çıktısına bak)?'},
 {l:'dosya-dizin',t:['Dosya sistemi ağacı','The file system tree'],p:'Her şey bir dosyadır. Kendi dizinini oluştur ve içine bir dosya koy.',
  q:'Mutlak yol (<code>/home/pi</code>) ile göreli yol (<code>lab1</code>) arasındaki fark nedir?'},
 {l:'erisim-denetimi',t:['Kullanıcılar ve izinler','Users & permissions'],p:'Çekirdek her erişimde <b>sahip / grup / diğerleri</b> bitlerini denetler. <code>root</code> bu denetimi aşar.',
  q:'<code>hello.sh</code> ilk denemede neden çalışmadı? <code>-rwxr-xr--</code> sayıyla nasıl yazılır?'},
 {l:'surec-nedir',t:['Süreçler ve PID’ler','Processes & PIDs'],p:'Süreç, çalışmakta olan programdır. Her sürecin bir PID’si ve bir ebeveyni (PPID) vardır.',
  q:'<code>sleep</code> sürecinin ebeveyni kim? PID 1 kim ve onun ebeveyni kim?'},
 {l:'surec-durumlari',t:['Sinyaller ve iş denetimi','Signals & job control'],p:'Ctrl+C SIGINT, Ctrl+Z SIGTSTP gönderir. Durdurulmuş süreç <b>T</b> durumundadır.',
  q:'SIGTERM (15) ile SIGKILL (9) arasındaki fark nedir? Program hangisini yakalayabilir?'},
 {l:'round-robin',t:['CPU zamanlama ve nice','CPU scheduling & nice'],p:'<code>yes &gt; /dev/null</code> hiç beklemez, yani CPU’yu hep ister. Çekirdek sayısından çok süreç başlat ve zamanlayıcının süreyi nasıl paylaştırdığını izle.',
  q:'4 çekirdekte 6 süreç varken her biri ne kadar CPU alır? renice 19’dan sonra ne oldu? Yük ortalaması neden 4’ten büyük?'},
 {l:'surec-yasami',t:['fork(), wait() ve zombiler','fork(), wait() and zombies'],p:'Önce C kaynağını oku. Biten ama ebeveyni <code>wait()</code> çağırmayan çocuk <b>zombi</b> olur.',
  q:'<code>kill -9</code> zombiyi neden kaldırmaz? Ebeveyni öldürdükten sonra onu kim toplar?'},
 {l:'thrashing',t:['Bellek','Memory'],p:'Pi’nin 4 GB RAM’i ve küçük bir takas dosyası var. Bellek bitince çekirdeğin <b>OOM killer</b> parçası bir kurban seçer.',
  q:'<i>free</i> ile <i>available</i> arasındaki farkı açıkla. İkinci memhog neden öldürüldü?'},
 {l:'ipc',t:['Borular ve yönlendirme','Pipes & redirection'],p:'Kabuk, süreçleri boruyla (<code>|</code>) bağlar: birinin stdout’u ötekinin stdin’i olur.',
  q:'Üç aşamalı bir boru hattında kaç süreç vardır? <code>&gt;</code>, 1 numaralı dosya tanıtıcısına ne yapar?'},
 {l:'aygitlarla-konusmak',t:['GPIO: işletim sistemi donanımla konuşur','GPIO: the OS talks to hardware'],p:'Kullanıcı programları donanıma yalnız çekirdek üzerinden ulaşır (sürücüler, <code>/dev/gpiomem</code>). LED’leri yak, düğmeyi oku, sonra bir süreçle LED’i yakıp söndür.',
  q:'Düğme basılı DEĞİLKEN <code>hi</code> okunuyor. Neden? (ipucu: pull-up) blink sürecini öldürünce LED’e ne oldu?'}
];
/* Simülatörler (sim.html?k=…): k anahtar · l: bağlı olduğu ders · t başlık · g hedef cümlesi */
const SIMS=[
 {k:'proc',l:'surec-durumlari',t:['Süreç yaşam döngüsü','Process life cycle'],g:['Süreçleri beş durumlu modelde yürüt. Her düğme gerçek bir çekirdek olayıdır; PCB tablosunu ve bağlam değiştirme sayısını izle.','Drive processes through the five-state model. Every button is a real kernel event. Watch the PCB table and the context-switch count change.']},
 {k:'amdahl',l:'cok-cekirdek',t:['Amdahl yasası','Amdahl’s law'],g:['Bir program N çekirdekte ne kadar hızlanır? Kaç çekirdek eklersen ekle, sıralı kısım aşılmaz bir tavan koyar.','How much faster does a program get on N cores? The serial part sets a hard ceiling, however many cores you add.']},
 {k:'sched',l:'fcfs-sjf',t:['CPU zamanlayıcı','CPU scheduler'],g:['İş yükünü düzenle, algoritmayı seç; bekleme, dönüş ve yanıt sürelerini karşılaştır. Varsayılan iş yükü ders kitabındaki SRTF örneğidir.','Edit the workload, pick an algorithm and compare waiting, turnaround and response times. The default workload is the SRTF example from the textbook.']},
 {k:'pc',l:'klasik-problemler',t:['Sınırlı tampon','Bounded buffer'],g:['Üretici ve tüketici, üç semaforla korunan 5 yuvalı bir tamponu paylaşır. Eşzamanlamayı kapat ve öğelerin nasıl kaybolduğunu gör.','A producer and a consumer share a 5-slot buffer guarded by three semaphores. Switch synchronization off to watch items get lost.']},
 {k:'dine',l:'kilitlenme',t:['Yemek yiyen filozoflar','Dining philosophers'],g:['Beş filozof, beş çatal. Hepsini aynı anda acıktırıp döngüsel bekleme oluştur, sonra bir Coffman koşulunu bozan bir strateji seç.','Five philosophers, five forks. Make everyone hungry at once to form a circular wait, then choose a strategy that breaks one Coffman condition.']},
 {k:'paging',l:'tlb',t:['Adres çevirme','Address translation'],g:['Mantıksal adresi sayfa numarası ve ofsete böl, TLB’ye bak, sayfa tablosundan geç ve fiziksel çerçeveye ulaş.','Split a logical address into page number and offset, check the TLB, walk the page table, and land in a physical frame.']},
 {k:'repl',l:'sayfa-degistirme',t:['Sayfa değiştirme','Page replacement'],g:['Bir başvuru dizisini FIFO, LRU ve OPT ile çalıştır. Sayfa hatalarını adım adım say ve Belady aykırılığını bul.','Run a reference string through FIFO, LRU and OPT. Count page faults step by step, and find Belady’s anomaly.']},
 {k:'disk',l:'disk-zamanlama',t:['Disk zamanlama','Disk scheduling'],g:['Okuma/yazma kafası silindir isteklerinden oluşan bir kuyruğa hizmet eder. Algoritmaların toplam kafa hareketini karşılaştır. Varsayılan kuyruk ders kitabındaki örnektir, kafa 53’tedir.','A read/write head serves a queue of cylinder requests. Compare total head movement across algorithms. The default queue is the textbook example, head at 53.']},
 {k:'fs',l:'blok-ayirma',t:['Dosya blokları','File allocation'],g:['48 bloklu bir diske dosyaları bitişik, bağlı ya da dizinli ayırmayla yerleştir. Bir dosya seç ve son bloğunu okumanın bedelini gör.','Store files on a 48-block disk with contiguous, linked or indexed allocation. Select a file to see what reading its last block costs.']}
];
