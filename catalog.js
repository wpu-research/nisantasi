/* Ders kataloğu: bölüm ve ders sırasının tek kaynağı. İlk bölüm 0 numaradır. Her dersin dosyası: lessons/<id>.js */
'use strict';
const COURSE=[
 {w:'',t:['Ön hazırlık: ikilik sistem ve mantık','Warm-up: binary and logic'],l:[
  ['ikilik-donusum','İkilik sayı dönüşümü','Binary conversion'],['dogruluk-tablosu','Mantık kapıları ve doğruluk tablosu','Logic gates and truth tables'],
  ['fonksiyondan-devreye','Boole fonksiyonundan kapılara','From Boolean function to logic gates'],['devreden-fonksiyona','Kapılardan Boole fonksiyonuna','From logic gates to Boolean function']]},
 {w:'1–2',t:['Temeller','Foundations'],l:[
  ['os-nedir','İşletim sistemi nedir?','What is an operating system?'],['bilgisayarin-ici','Bilgisayarın içi','Inside the computer'],['kesmeler','Kesmeler','Interrupts'],['acilis','Güç düğmesinden oturuma','From power button to login'],
  ['modlar','Kullanıcı modu ve çekirdek modu','User mode and kernel mode'],['sistem-cagrilari','Sistem çağrıları','System calls'],['os-hizmetleri','İşletim sistemi hizmetleri','Operating system services'],['cekirdek-tasarimlari','Çekirdek tasarımları','Kernel designs']]},
 {w:'3–4',t:['Süreçler ve iş parçacıkları','Processes and threads'],l:[
  ['surec-nedir','Süreç nedir?','What is a process?'],['surec-durumlari','Süreç durumları ve PCB','Process states and the PCB'],['baglam-degistirme','Bağlam değiştirme','Context switching'],['surec-yasami','Süreç oluşturma ve sonlandırma','Creating and ending processes'],
  ['ipc','Süreçler arası iletişim','Inter-process communication'],['is-parcaciklari','İş parçacıkları ve süreçler','Threads and processes'],['thread-modelleri','Kullanıcı ve çekirdek iş parçacıkları','User and kernel threads'],['cok-cekirdek','Çok çekirdek ve iş parçacığı havuzu','Multicore and thread pools']]},
 {w:'5',t:['CPU zamanlama','CPU scheduling'],l:[
  ['zamanlama-temelleri','Zamanlamanın temelleri','Scheduling basics'],['fcfs-sjf','FCFS, SJF ve SRTF','FCFS, SJF and SRTF'],['round-robin','Round Robin ve öncelik','Round Robin and priority'],['mlfq','Çok düzeyli geri beslemeli kuyruk','Multilevel feedback queue'],['gercek-zaman','Çok çekirdekli ve gerçek zamanlı zamanlama','Multicore and real-time scheduling']]},
 {w:'6–7',t:['Eşzamanlılık ve kilitlenme','Concurrency and deadlock'],l:[
  ['yaris-durumu','Yarış durumu','Race conditions'],['kilitler','Kilitler ve atomik komutlar','Locks and atomic instructions'],['semaforlar','Semaforlar','Semaphores'],['monitorler','Monitörler ve koşul değişkenleri','Monitors and condition variables'],
  ['klasik-problemler','Klasik eşzamanlama problemleri','Classic synchronization problems'],['kilitlenme','Kilitlenme nasıl oluşur?','How deadlock happens'],['kilitlenme-onleme','Önleme ve kaçınma','Prevention and avoidance'],['kilitlenme-tespit','Tespit ve kurtarma','Detection and recovery']]},
 {w:'9–10',t:['Bellek','Memory'],l:[
  ['adres-uzayi','Adres uzayları','Address spaces'],['bitisik-yerlestirme','Bitişik yerleştirme ve parçalanma','Contiguous allocation and fragmentation'],['sayfalama','Sayfalama','Paging'],['tlb','TLB','The TLB'],['sayfa-tablolari','Sayfa tablosu yapıları','Page table structures'],
  ['sayfa-hatasi','İstek üzerine sayfalama','Demand paging'],['sayfa-degistirme','Sayfa değiştirme','Page replacement'],['thrashing','Thrashing ve çalışma kümesi','Thrashing and the working set'],['cow-mmap','Yazınca kopyala ve bellek eşlemeli dosyalar','Copy-on-write and memory-mapped files']]},
 {w:'11, 13',t:['G/Ç ve depolama','I/O and storage'],l:[
  ['aygitlarla-konusmak','Aygıtlarla konuşmak','Talking to devices'],['io-altsistemi','Sürücüler ve G/Ç alt sistemi','Drivers and the I/O subsystem'],['io-istegi','Bir G/Ç isteğinin yolculuğu','The journey of an I/O request'],['hdd-ssd','Sabit diskler ve SSD’ler','Hard disks and SSDs'],['disk-zamanlama','Disk zamanlama','Disk scheduling'],['raid','RAID','RAID']]},
 {w:'12',t:['Dosya sistemleri','File systems'],l:[
  ['dosya-dizin','Dosyalar ve dizinler','Files and directories'],['dosya-sistemi-ici','Dosya sisteminin içi','Inside a file system'],['blok-ayirma','Blok ayırma','Block allocation'],['gunlukleme','Çökme tutarlılığı ve günlükleme','Crash consistency and journaling']]},
 {w:'14',t:['Koruma ve güvenlik','Protection and security'],l:[
  ['erisim-denetimi','Koruma ve erişim denetimi','Protection and access control'],['saldirilar','Sisteme yönelik saldırılar','Attacks on the system'],['savunmalar','Savunmalar','Defenses']]},
 {w:'14',t:['Sanallaştırma','Virtualization'],l:[
  ['sanal-makineler','Sanal makineler ve hipervizörler','Virtual machines and hypervisors'],['konteynerler','Konteynerler','Containers']]},
 {w:'14',t:['Hepsi bir arada','Putting it all together'],l:[
  ['bir-programin-hayati','Bir programın hayatı','The life of a program'],['bir-tusa-basinca','Bir tuşa basınca ne olur?','What happens when you press a key']]}
];
const COURSE_IDS=COURSE.flatMap(c=>c.l.map(x=>x[0]));
/* ?only=id : denetim sırasında yalnız o dersi yükler */
{const o=new URLSearchParams(location.search).get('only');
 (o?[o]:COURSE_IDS).forEach(i=>document.write(`<script src="lessons/${encodeURIComponent(i)}.js"><\/script>`))}
