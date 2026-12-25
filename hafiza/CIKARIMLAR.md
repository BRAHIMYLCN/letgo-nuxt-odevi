# Çıkarımlar ve tuzaklar
Biçim: - <konu>: <ne oldu> → <ne yapmalı>

- Uzun yol: Windows'ta `git clone` "Filename too long" verdi → `git config core.longpaths true`.
- Boş arama: "-" gibi harfsiz arama bütün ilanları getiriyordu → kelime kalmadıysa eşleşme yok sayılır.
- Atom stili ezme: üst bileşendeki tek sınıflı kural bazen çalışmadı (sıraya bağlı) → iki sınıflı seçici yaz (`nav .heading`).
- Resim kutusu: `aspect-ratio` verilen kutu içindeki resimle uzadı → resme `min-height: 0`.
- Mobil taşma: grid ve flex çocuğu içeriğinden küçülemedi → `min-width: 0`.
- `route.params.slug` tipi `string | string[]` → `String(...)` ile al.
- API veriyi açılışta okur → `npm run seed` sonrası API'yi yeniden başlat.
- `nuxt generate` EPERM verdi: sorgulu adresler aynı önbellek dosyasına aynı anda yazıyordu → `nitro.prerender.ignore`.
- Sıralama değerleri `yeni`, `fiyat-artan`, `fiyat-azalan`, `indirim` → başka değerde API 400 döner, adres çubuğunda ise yok sayılıp `yeni` kullanılır.
- `npm run dev` açılırken site tarayıcıda zaten açıksa terminalde `#app-manifest` hatası görünür (Nuxt 3.21 dosyayı biraz geç yazıyor), sayfa yine çalışır → açılış bitince sayfaya gir.
- `NuxtLink` etkin linki bulurken `?` sonrasına bakmaz, aynı sayfaya giden her linke `aria-current="page"` koyar → sayfa numarası gibi linklerde `:aria-current` elle verilir.
- Fiyat gibi elle yazılan sayıda noktalama silinince kuruş da sayıya katılır (`999,99` → 99999) → önce kuruş kısmı atılır (`PriceRange.vue`).
- Tarayıcı sekmesi gizliyken `requestAnimationFrame` durur, sayfa geçişi takılmış gibi görünür → geçişi görünür sekmede dene.
- Tekrarlanan sorgu parametresi (`?marka=a&marka=b`) dizi olarak gelir → `productQuery.ts` hepsini birleştirir, tek değer varsayma.
- `if (value)` ile yazılan filtre 0'ı da atar (`max=0`) → boşluğu `undefined` ile denetle.
- Geç gelen eski istek yeni sonucu ezebilir; hata dalında da olur → `catch` içinde de isteğin güncel olduğuna bak (`AppHeader.vue`).
- `Promise.all` içinde bir istek hata verirse öteki sonuçlar da gider → ayrı ayrı yakala (`stores/catalog.ts`).
- API'de sabit uç ile `:slug` yan yanaysa (`/products/featured`) o kelime ilan adresi gibi açılabilir → sayfada `validate` ile adres biçimini denetle.
- `pageTransition` açıkken sayfa açılırken hata çıkarsa Nuxt başlattığı geçişi bitirmez; eski başlık, `noindex` ve kaydırma askıda kalır → `error.vue` kapanırken geçiş bitirilir (`~transitionFinish`). Nuxt sürümü yükselince hata sayfasından dönüşü yeniden dene.
- Açık çekmece geri tuşuyla kapanmaz → `route.fullPath` izlenip kapatılır (`MobileMenu.vue`); mini sepet ve filtre panelinde de aynısı gerekir.
- `npm run dev` açılırken terminalde kırmızı `Failed to resolve import "#app-manifest"` satırı çıkabilir (üç açılıştan birinde görüldü; nedeni kesin değil, büyük olasılıkla açık kalan eski sekmenin erken isteği). Sayfa çalışır, `build` temizdir → sekmeyi kapatıp yeniden başlat; `appManifest` ayarını kapatma, `routeRules` tarayıcıda onu kullanır.
- Yeni bileşen dosyası ile onu kullanan dosya birlikte yazılınca geliştirme sunucusu "Hydration node mismatch" ya da `_resolveComponent` hatası verebilir → sunucuyu yeniden başlat, sürerse gerçek hatadır.
- Wikimedia Commons araması art arda istekte 429 veriyor → kategori listesi (`generator=categorymembers`) kullan, `retry-after` kadar bekle, aynı anda iki betik çalıştırma.
