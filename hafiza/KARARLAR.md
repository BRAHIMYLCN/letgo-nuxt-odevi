# Kararlar (yalnız eklenir; en yeni en altta)
Biçim: YYYY-MM-DD · karar · neden · reddedilen alternatif (ve neden)

- 2026-12-25 · Hedef site letgo, temiz Nuxt 3 projesi · commit geçmişi düzgün olur, parça parça öğrenilir · eski Vue projesini dönüştürmek (kalıntı temizliği), başka site seçmek (tasarım sıfırdan)
- 2026-12-25 · Sepet ve ödeme eklenecek · ödev istiyor; gezilen üç letgo sayfasında sepet görülmedi, nedeni README'de yazılır · sepetsiz bırakmak (zorunlu sayfa eksik kalır)
- 2026-12-25 · Eski projedeki sol menü taşınmadı · gerçek sitede yok, mobilde ekranı kaplıyordu · olduğu gibi taşımak
- 2026-12-25 · pinia 3, @pinia/nuxt 0.11, TypeScript 5.9 · Nuxt 3 ile uyumlu sürümler · pinia 4 ve @pinia/nuxt 1 (Nuxt 4 paketleri ister), TypeScript 7
- 2026-12-25 · Slider hazır resim yerine HTML/CSS ile kuruldu · eski slider resimlerinde başka markaların logosu ve yazısı vardı · resimleri kullanmak (ödev logo ve metin kopyalamayı yasaklıyor)
- 2026-12-25 · Fotoğrafı olmayan ilanlara ürün tipine uygun kendi çizimlerimiz (SVG) · siteden toplu görsel çekmek yasak, ürünle ilgisiz resim de olmaz · letgo'dan çekmek
- 2026-12-25 · Ön yüz ve API tek `package.json` · tek `npm install` ile kurulsun · iki ayrı paket
- 2026-12-25 · Filtreler adres çubuğunda · link paylaşılınca ve sayfa yenilenince aynı liste gelir, SSR doğru sayfayı üretir · Pinia'da tutmak
- 2026-12-25 · İlan tarihi "2 saat önce" yerine gün olarak yazılır · örnek veri sabit, göreli tarih zamanla anlamsızlaşır ve sunucu ile tarayıcı farklı yazabilir · göreli tarih
- 2026-12-25 · Arama kelime başından eşleşir · "ışık" araması bisiklet ilanlarını getiriyordu · metnin içinde geçmesi
- 2026-12-25 · Kategori, marka, şehir ve kampanyalar açılışta plugin ile bir kez Pinia'ya yüklenir · header, footer ve filtre aynı listeyi kullanır, hata sayfasında da dolu olur · her bileşenin ayrı istek atması
- 2026-12-25 · Marka listesi Pinia'da değil, filtre seçenekleri ucundan (`/products/facets`) gelir; üstteki "kategori, marka, şehir…" satırını düzeltir · araba sayfasında Apple görünmesin, sayılar doğru olsun · 30 markayı store'da tutmak
- 2026-12-25 · Her filtre alanı kendi seçimi hariç sayılır · birden çok marka seçilebilsin · seçime göre daralan liste (ikinci seçim yapılamaz)
- 2026-12-25 · `/marka` ve `/kampanya` ilk aşamaya alındı · aynı `ProductListing` ile yapılıyor, slider ölü link vermiyor, 6 SSR sayfası tamamlanıyor · sonraya bırakmak
- 2026-12-25 · `/ara` arama sözü olmadan bütün ilanları gösterir; header'daki şehir seçici listede aynı sayfayı süzer, başka yerde `/ara?sehir=` açar · tek liste sayfası yeter · ayrı "tüm ilanlar" sayfası
- 2026-12-25 · Liste verisi sabit anahtar + `watch` ile çekilir · filtre değişince eski ilanlar ekranda kalır, sayfa boşalıp dolmaz · her filtrede değişen anahtar
- 2026-12-25 · Çekmeceler tarayıcının kendi `<dialog>` öğesi · odak ve Esc tuşu hazır gelir · odağı elle yönetmek
- 2026-12-25 · Sayfanın ana verisi gelmezse `error.vue` (404 aynen, gerisi 503); liste gelmezse sayfa içinde "Tekrar dene" · yalnız bozulan yer hata göstersin · her hatada tam ekran
- 2026-12-25 · SEO etiketleri tek composable'da (`usePageSeo`) · dört sayfada aynı kod vardı, paylaşım görseli tam adres ister · her sayfada elle yazmak
- 2026-12-25 · Ana sayfada ilanlar dörtlü sıra · eski tasarım öyle, beşlide son satır yarım kalıyor · beşli sıra
- 2026-12-25 · Sayfa numarası değişince başa dönülür, filtre değişince ekran yerinde kalır · yeni sayfa baştan okunur, filtrede seçim sürer · ikisinde de aynı davranış
- 2026-12-25 · Mobil ürün sayfasında sıra galeri, fiyat ve satıcı, açıklama · alıcı önce fiyatı görsün · açıklama galerinin hemen altında
- 2026-12-25 · Slider renkleri koyulaştırıldı · beyaz yazının karşıtlığı en az 4,5 olsun · ilk açık tonlar
- 2026-12-25 · `generate` sorgulu adresleri üretmez · `?sayfa=2` ayrı dosya olamaz, Windows'ta aynı önbellek dosyasına yazma çakışıyordu · üretim hatalarını toptan yok saymak (gerçek hatayı gizler)
- 2026-12-25 · Render planı: içerik sayfaları SSR, bilgi sayfaları SSG, hesap ve sepet CSR; `routeRules` o sayfalarla gelir · ödev 6 SSR, 4 SSG, 2 CSR istiyor · hepsini SSR yapmak
- 2026-12-25 · Sepet, giriş, ilan verme ve favori düğmeleri kendi sayfalarıyla eklenir · çalışmayan düğme olmasın · şimdiden boş düğme koymak
- 2026-12-25 · Arayüz `feat/arayuz` dalında, `main` olduğu gibi durur · onaydan sonra birleştirilir · doğrudan `main`
