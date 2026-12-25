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
