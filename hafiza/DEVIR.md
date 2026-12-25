# Devir notu (2026-12-25)
İş Yolo'nun isteğiyle durduruldu, başka bir ajan devralacak. Bu dosya kaldığı yeri ve yazılmamış planı anlatır.
Okuma sırası: `AGENTS.md` → `hafiza/DURUM.md` → bu dosya → `hafiza/KONTROL-LISTESI.md` → gerekince `hafiza/ODEV-METNI.txt` (ödev belgesinin tamamı), `hafiza/HOCANIN-MESAJI.md` (çelişirse bu geçerli), `KARARLAR.md`, `CIKARIMLAR.md`, `HEDEF-SITE.md`.

"Öneri" yazan yerler ajanın tasarımıdır, Yolo onaylamadı ama itiraz da etmedi; daha iyisi varsa değiştirilebilir. "Yolo" yazan yerler onun kararıdır.

## Tam olarak nerede durdu
- Dal `feat/arayuz`. Çalışan kod commit'li, yarım kalmış dosya yok. `main` ilk aşamada. Uzak depo (remote) tanımlı değil, hiç push yapılmadı.
- Son iş: site adı "letgo" yapıldı, eskiyen resim kuralı ve kararlar güncellendi (`e5d4216`).
- Tam sepete başlanacaktı. Üst çubuk, menü, ürün özeti, store'lar ve ürün tipi okundu; **sepet için tek satır kod yazılmadı**.
- Fotoğraf toplama yarıda durduruldu: 18 ürün için bilgi toplandı, **hiç fotoğraf inmedi**.
- API ve geliştirme sunucusu kapatıldı.
- Durdurulurken `npx nuxt typecheck` hatasız bitti (çıkış kodu 0).

## Yolo'nun istekleri (sıra ona ait)
1. "şu anki haline dönüştürelim her şey tam olsun": bugünkü letgo'ya benzesin, hocanın her isteği eksiksiz olsun ("4 4 lük").
2. Bitince Codex ve Antigravity'ye denetlet, gerçek bulguları düzelt.
3. Teslim: "çok az kaldı direkt en yakın zamanda olmalı". Kesin tarih yok.
4. Ödevi tek başına yapıyor.

## Sıradaki işler
### 1. Sepet (başlanacak yer)
Öneri:
- `Product` tipine `stock` ekle (`types/catalog.ts`), `server-api/seed.ts` içinde üret: `sifir` durumda 5, ötekilerde 1. Sonra `npm run seed` ve API'yi yeniden başlat.
- Sepete yalnız `product.payment !== null` olan ilan eklenir. Araç gibi `payment: null` ilanlarda "ödeme siteden alınmıyor" bilgisi ve satıcı linki görünür.
- `types/cart.ts`: `CartItem { id, slug, title, image, price, extra, variants, quantity, stock }`.
- `stores/cart.ts` + `composables/useCart.ts` (ekle, çıkar, adet, bildirim). Kayıt `localStorage`'da; `plugins/favorites.client.ts` ile aynı kalıp: `onNuxtReady` sonrası okunur, `watch` ile yazılır, `storage` olayı dinlenir.
- Kayıt okununca fiyat ve stok `GET /api/products/by-ids?ids=1,2` ile tazelenir (en çok 100 numara).
- Molecule: `CartItem`, `QuantitySelector`, `FormField`. Organism: `MiniCart` (`SideDrawer side="right"`), `CheckoutSummary`. `stores/ui.ts`'e `cartOpen`, `loginOpen`.
- `ProductSummary.vue`'ye "Sepete ekle"; üst çubuğa sepet düğmesi; `/sepet` sayfası (`ssr: false`).
- Mini sepet geri tuşunda kapanmalı (`route.fullPath` izlenir, `MobileMenu.vue`'deki gibi).
- `BaseIcon`'a yeni simgeler: cart, user, plus, minus, trash, check, box, edit, eye, logout (`types/ui.ts` → `IconName`).

**Bilinen hata, aynı işte düzelt:** 600px altında favori düğmesi üst çubukta alt satıra düşüyor. Çözüm: 600 altında favori ve hesap mobil menüye taşınır; üstte menü, logo, konum ve sepet kalır (`AppHeader.vue`, `MobileMenu.vue`).

### 2. Ödeme
`/odeme/adres`, `/odeme/kargo`, `/odeme/kart`, `/odeme/onay/[id]`; `layouts/checkout.vue` (adım göstergeli); `cart-not-empty` middleware'i. Ödeme simülasyondur. Kart bilgisi saklanmaz ve hiçbir yere gönderilmez, yalnız son 4 hane siparişe yazılır.

### 3. Bilgi sayfaları (SSG)
`/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik`, `/iade`, `/kullanim-kosullari`; `routeRules` içinde `prerender: true`. Metinler kendi sözlerimizle. Footer'a "letgo" sütunu, menüye linkler.

### 4. Firebase: giriş ve hesap
- Sayfalar: `/giris`, `/kayit`, `/sifre-sifirla` (`layouts/auth.vue`) · `/hesabim`, `/hesabim/siparisler`, `/hesabim/siparisler/[id]`, `/hesabim/adresler`, `/hesabim/yorumlar`, `/favoriler` (`layouts/account.vue`).
- `plugins/firebase.client.ts` ayarı `runtimeConfig.public`'ten okur. **Ayar boşsa site yine açılmalı**, giriş ekranı eksik ayarı söylemeli: temiz kurulumda çalışmayan proje en fazla 50 alır.
- `stores/auth.ts`, `useAuth`, `useFormValidation` (giriş, kayıt, adres, ödeme formları), `auth` ve `guest` middleware'leri. Middleware sunucuda çalışmaz, Firebase hazır olmadan yönlendirmez.
- Koleksiyonlar: `users/{uid}`, `carts/{uid}`, `favorites/{uid}`, `addresses/{id}`, `orders/{id}`, `reviews/{id}`; belgede `userId`. `firestore.rules`: herkes yalnız kendi verisine erişir, yorumları herkes okur.
- Girişte misafir sepeti ve favorileri hesaptakiyle birleşir, çıkışta yerel liste temizlenir.
- `firebase` paketi henüz kurulu değil. `firebase/firestore/lite` yeterli (canlı dinleme gerekmiyor).
- Deneme için Firebase emülatörü düşünüldü (`demo-` ile başlayan proje kimliği, gizli değer gerekmez). Makinede Node 24.11.1 ve Java 17 var; emülatörün istediği Java sürümüne bakılmadı.
- Gerçek Firebase değerlerini Yolo kendisi girer; ajana verilmez, koda ve repoya yazılmaz.

### 5. Fotoğraflar (Yolo indirmeyi onayladı)
- 100 ilanın 87'si çizimli (81 ayrı `.svg`), 13'ü `.webp`. Yer: `public/images/urunler/`. Dört kategori görseli de çizim: motosiklet, giyim, antika, pet-shop.
- Kaynak Wikimedia Commons kategori listeleri. Commons araması hız sınırına takılıyor (429), kategori listesi takılmadı.
- `hafiza/devir/topla.py` ürün başına en çok 12 küçük fotoğraf ve lisans bilgisini toplar, 429'da bekler, kaldığı yerden sürer. Boş bir klasörde çalıştır: `python -I -X utf8 <proje>/hafiza/devir/topla.py <proje>/hafiza/devir <boş klasör>`. Çıktı `meta.json` ve `k/<ad>-<0..11>.jpg`.
- Sonra: gözle seç (ürüne uysun; yüz ve plaka olmasın), ~1000px hâlini indir, WebP yap, `server-api/seed.ts`'deki adları değiştir, `npm run seed`.
- Kaynak, yazar ve lisans `docs/FOTOGRAFLAR.md`'ye yazılır (`AGENTS.md` bu dosyayı anıyor ama **dosya henüz yok**).
- Aynı çizimi paylaşan ilanlar ayrı fotoğraf almalı: iPhone 13 / Xiaomi 14T Pro, iPhone 11 / Redmi Note 14, Galaxy A55 / Z Flip, Canon 250D / körüklü makine, motosiklet montu / deri ceket, LEGO araba / kumandalı araba.
- Az sonuç beklenen: tv, kılıf, LEGO araba, kumandalı araba, mont, elbise, WR250F, mama kabı, AF1. Yedek kaynak Openverse.

### 6. Tasarımda kalanlar
- `FilterPanel`: ayrı kutular, `BaseToggle` (15. atom), radyo grupları, altta "Temizle"; `sehir`, `durum`, `min`, `max` kilitliyse gizlensin. Panel 300px, 1200 altında 240px.
- `ProductListing.vue`: `query.sirala ?? 'yeni'` yerine `DEFAULT_SORT`; `CLEARED` listesine `altKategori`, `ilce`, `satici`, `odeme`, `gun`, `puan`; seçili filtre etiketleri bu alanları da göstersin; şehir değişince `ilce`, kategori değişince `altKategori` temizlensin.
- Ürün sayfası bugünkü letgo düzenine: ayrıntı `HEDEF-SITE.md`. Paylaş düğmesi, `ogImage`, `#yorumlar` için `scroll-margin-top: 72px`.
- `/satici/[id]` sayfası (API ucu hazır, `SellerCard` oraya link vermiyor), hızlı önizleme, giriş penceresi, adres penceresi. Süre kalırsa `/ilan-ver` ve sohbet.

### 7. Bitirme
- 375, 768, 1200, 1440 genişlikte tarayıcı kontrolü; `typecheck`, `build`, `generate`; temiz klasörde `npm install` denemesi.
- Codex ve Antigravity denetimi (birer tur).
- README, AI-LOG (yeni kayıtlar), en çok 2 sayfa rapor (kaynağın içine), 7,5 dk video metni, teslim paketi.

## Denendi / denenmedi
- Denendi: ana sayfa 1440px, favori akışı, 375px'te taşma yok, yeni üst çubuk ve kart.
- Denenmedi: 768 ve 1200px; kategori menüsünün Esc, dış tıklama ve sayfa değişiminde kapanması; tasarım değişikliğinden sonra `build` ve `generate` (öncesinde hatasızdı).
- Üst üste yeni bileşen eklenince geliştirme sunucusu yanlış hidrasyon uyarısı verebiliyor; hata saymadan önce sunucuyu yeniden başlat.

## İzinler
| İş | Durum |
| --- | --- |
| Serbest lisanslı fotoğraf indirme | Yolo onayladı |
| Site adı "letgo" | Yolo onayladı |
| Bitince Codex ve Antigravity denetimi | Yolo istedi, birer tur |
| GitHub'a push, depo açma | Onay yok; teslimde adres gerekiyor |
| `.env.example` oluşturma | Yolo'ya soruldu, cevap yok; komutu `guvenlik_kanca.py` da engelliyor |
| Kullanılmayan çizimleri silme | Sorulmadı |
| İnternette yayınlama | Onay yok; yayınlanırsa önce site adı değişir |

## Yolo'dan beklenenler
- Firebase projesini açıp değerleri kendisinin girmesi (giriş ve hesap aşaması buna bağlı).
- Hocaya sormak: letgo onayı, Firebase'li projeyi nasıl açacağı, kesin teslim tarihi.
- Hocanın mesajı "isim_soy" diye kesik; devamı varsa göndermesi.
- `AI-LOG.md`'deki "Öğrencinin düzeltmesi" satırları. Bunları ajan doldurmaz.
