# Hocanın mesajı (ödev belgesiyle çelişirse bu geçerli)
WhatsApp konuşmasından aktarıldı (2026-12-25).

> Pinia yerel. Veriyi firebase client kütüphanesi de yönetmeye çalışıyor. Pinia ile express hiç çakışmaz. Çünkü express sunucuda çalışıyor
>
> 7.5 dklik bir vidyoyla sitenizi anlatmanız gerekcek. greeksinim raporunda ana siteden resim almayın yazılı imiş. onu kastetmemiştim. yani web sitesindeki resimleri veya bnzerlerini almalsınız
>
> vidyo açıklama çekerken, hem kodları hem de arayüzü göstermeniz gerekiyor. pinia storlarım şunlar, moleküler compoenentlerim bunlar, bunları şu sayfa ve templatelerde kullandım. kullandığınız yerleri göstermelisiniz sanki bir mobilya mağzasındaki tezgahtar gibi koltuğu tanıyor, mensala sandığı varsa sandığını da çaıp gösteriyor
>
> sitenin aynısının tıpkısı resimler şart değil. ama araba satan site gösterdi arkadaşınız, araba yerine eşek koysak uymaz di mi. veya sebze meyve koysak. kitap yerine turşu. kitapa kitap
>
> ubsde arayüz açacağım herşey onun içinde olmalı. node_moduls harici diğer klasör ve dosyalarla projeyi bir sıkıştırıp, bununla kardeş dosya olarak vidyo ve github adresini içeren bir txt dosyası koyun bunu da sıkıştırıp yükleyin. biz indirip çıkartınca üç dosya göreceğiz, birinci kaynak, ikinci vidyo, üçüncü txt
>
> dış klasörün ismini isim soyisim ve numaranız yapın isim_soyisim_numara, sonra bunu sıkıştırın. sıkıştırıp isimlendirmeyin. klasöre çıkınca ismi başka çıkmasın
>
> github public olsun. hocalar değerlendirirken sizin videolara bakacak. gerek olursa kaynaklara bakarlar. vidyo kapsayıcı olmalı.

## Nasıl okuduk
- Resimler sitedekine benzemeli ve ürüne uymalı, tıpkısı şart değil. Botla toplu resim çekmek (scraping) belgede yasak, mesaj bunu değiştirmiyor.
- Video 7,5 dakika (belgede 3–5) ve **ana değerlendirme ölçütü** ("hocalar videolara bakacak, gerek olursa kaynaklara bakarlar"): kapsayıcı olmalı; kod ve arayüz birlikte, her store/molecule/layout kullanıldığı sayfada gösterilir, açılan her pencere açılır.
- Pinia istemci durumunu, Express sunucu katalog API'sini, Firebase istemci kullanıcı verisini yönetir; çakışma yok.
- GitHub deposu **public** olacak.
- UBS teslimi: önce `isim_soyisim_numara` klasörü açılır, içine 3 kardeş dosya konur (kaynak zip — `node_modules` hariç, kısa rapor içinde —, video, GitHub adresli `.txt`), sonra bu klasör sıkıştırılır (zip açılınca `isim_soyisim_numara/` klasörü çıkmalı).
