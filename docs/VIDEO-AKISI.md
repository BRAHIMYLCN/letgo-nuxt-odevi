# 7,5 Dakikalık Demo ve Kod Tanıtım Akışı

Bu kılavuz, hocanın yönergesine uygun biçimde **kod ile arayüzü birlikte** göstererek her store, molecule, layout ve pencereyi **kullanıldığı sayfada açarak** anlatmak için hazırlanmıştır.

> **Kayıt öncesi 3 dakikalık hazırlık:**
> 1. İki terminalde `npm run api` (3001) ve `npm run dev` (3000) çalıştır.
> 2. Canlı Firebase akışını göstermek için kendi Firebase projendeki 6 `NUXT_PUBLIC_FIREBASE_*` değerini yerel `.env` dosyana gir (`.env` repoya/zip'e girmez; kayıtta ekranda anahtarları gösterme!). Firestore kurallarına `firestore.rules` yapıştırılmış ve Authentication → Email/Password açık olsun.
> 3. Tarayıcıda iki sekme açık tut: biri gerçek **letgo.com**, diğeri **http://localhost:3000**; yan pencerede VS Code açık olsun.
> 4. **Video boyutu ipucu (OBS):** 1080p, 30 fps, ~1200–1800 kbps MP4 (H.264) ayarıyla 7,5 dk video yaklaşık **70–100 MB** tutar, hem net okunur hem UBS'ye rahat yüklenir.

---

## Dakika Dakika Sunum Planı (Toplam 7:30)

### 0:00 – 0:45 · Giriş ve Hedef Site Karşılaştırması
- **Ekranda:** Gerçek **letgo** ana sayfası ile bizim `http://localhost:3000` ana sayfası yan yana.
- **Anlat:** Ad, soyad, numara ve hedef site olarak neden letgo'yu seçtiğin. Üst çubuk (`AppHeader`: logo, arama, `Tüm Türkiye` konum, favoriler, sepet, pembe `Giriş`, kamera ikonlu kırmızı `Sat`), `CategoryBar`, `HeroSlider`, `CategoryStrip`, `PlusStrip` ve 5 sütunlu `AppFooter` benzerliğini göster.
- **Kodda 10 sn:** `utils/site.ts` (site adı tek satır), `AGENTS.md` ve `AI-LOG.md` dosyalarını kısaca aç.

### 0:45 – 2:00 · Mimari: Atomic Design, 4 Layout ve `routeRules` (SSR / SSG / CSR)
- **Kodda:** Klasör ağacını aç:
  - `components/atoms` (**17 atom**: `BaseButton`, `BaseInput`, `BaseSelect`, `BaseToggle`, `BaseRadio`, `BaseSpinner`, `PriceTag`, `StarRating` vb. — store/API yok).
  - `components/molecules` (**24 molecule**: `ProductCard`, `SearchBar`, `FilterGroup`, `PriceRange`, `VariantPicker`, `CartItem`, `QuantitySelector`, `FormField`, `SellerCard`, `SideDrawer` vb. — yalnız prop/emit).
  - `components/organisms` (**22 organism**: `AppHeader`, `ProductListing`, `FilterPanel`, `MiniCart`, `QuickViewModal`, `AddressModal`, `LoginModal`, `AccountSidebar` vb.).
  - `layouts/` (**4 layout**: `default`, `checkout`, `auth`, `account`) ve `nuxt.config.ts` → `routeRules` (**7 SSR**, **6 SSG**, **15 CSR sayfa / 9 CSR kural grubu**).
- **Arayüzde:** Her katmanı bir örnekle göster: örneğin `ProductCard` molecule'ünün `ProductImage`, `PriceTag`, `BaseBadge` atomlarından oluşup `ProductGrid` organism'i içinde `/` ve `/kategori/telefon` sayfalarında kullanıldığını işaret et.

### 2:00 – 3:30 · Express API (20 Uç) ve Katalog / Arama / Filtre / Satıcı / `Sat`
- **Kodda:** `server-api/index.ts` (kendi yazdığımız Express 5 sunucusu, `json-server` yok; 100 ilan, 10 kategori, 30 marka, 4 banner, 200 yorum; `/api/products`, `/api/products/facets`, `/api/search/suggestions`, `/api/banners`, `/api/sellers/:id`). `stores/catalog.ts`, `stores/ui.ts` (modal/çekmece ve toast yönetimi) ve `utils/productQuery.ts` (filtreler store'da değil URL'de!).
- **Arayüzde:**
  1. Arama kutusuna `"iPhone"` yaz → `SearchBar` önerilerini (`GET /api/search/suggestions`) göster ve ara (`/ara?q=iPhone`).
  2. `FilterPanel` içinden marka/fiyat/şehir ve `BaseToggle` ("Güvenli Ödeme") seç → URL parametrelerinin ve `FilterChips`'in değiştiğini göster.
  3. Bir ilanda göz simgesiyle **`QuickViewModal`** aç (`stores/ui.ts` → `quickViewProduct`) → varyant seçip kapat.
  4. Bir satıcıya tıkla → **`/satici/[id]`** (SSR satıcı profili + ilanları).
  5. Üst çubuktan kamera ikonlu kırmızı **`Sat`** (`/ilan-ver`) → canlı önizleme kartını 10 sn göster.

### 3:30 – 5:15 · Ana Satın Alma Akışı (Ürün → Sepet → 3 Adımlı Ödeme → Onay)
- **Kodda:** `stores/cart.ts` (ürün bazlı varyant stok kontrolü `quantityOfProduct`), `stores/checkout.ts`, `composables/useFormValidation.ts`, `middleware/cart-not-empty.ts` ve `layouts/checkout.vue`.
- **Arayüzde:**
  1. **`/urun/iphone-16-pro-max-101`** (SSR): `ImageGallery`, `ProductSummary` + `VariantPicker`, sağ sabit `ProductPurchaseBox` (stok/taksit/satıcı). **Sepete ekle**'ye tıkla → `ToastList` bildirimi ve üst çubuk rozeti artsın.
  2. **`MiniCart`** çekmecesini aç (`stores/ui.ts` → `cartOpen`) → `CartItem` + `QuantitySelector` ile adedi değiştir, **"Sepete git"** (`/sepet`, CSR) tıkla.
  3. **"Ödemeye geç"** → `checkout` layout'u görünür:
     - **`/odeme/adres`**: **`AddressModal`** aç, boş gönderip doğrulama hatalarını göster, geçerli adres kaydet.
     - **`/odeme/kargo`**: `BaseRadio` ile kargo seçeneği değiştir (toplam tutarın `CheckoutSummary`'de güncellendiğini göster).
     - **`/odeme/kart`**: Simüle test kartı gir (gerçek kart değil! ör. `4543 1234 5678 9012`, `12/28`, `123`), koşulu onayla ve siparişi tamamla.
     - **`/odeme/onay/[id]`**: Sipariş numarası, özet ve son 4 hane görünümünü göster.

### 5:15 – 6:45 · Firebase Auth + Cloud Firestore, Hesap Sayfaları ve Yorumlar
- **Kodda:** `plugins/firebase.client.ts` (`.env` boşken çökmez, `serverRendered` SSR/CSR ayrımı, sahip bazlı eşitleme), `firestore.rules` (6 koleksiyon: `users`, `carts`, `favorites`, `addresses`, `orders`, `reviews`), `stores/auth.ts`, `stores/favorites.ts`, `stores/reviews.ts`, `middleware/auth.ts`, `middleware/guest.ts`, `layouts/auth.vue` ve `layouts/account.vue`.
- **Arayüzde:**
  1. Çıkışlıyken `/hesabim` açmayı dene → `auth` middleware'in `/giris?yonlendir=/hesabim` yönlendirdiğini göster (`auth` layout).
  2. Üst çubuktan **`LoginModal`** aç (veya `/giris` / `/kayit` üzerinden) → giriş yap (canlı Firebase test kullanıcısıyla; `.env` yoksa demo test kullanıcısıyla).
  3. `account` layout (`AccountSidebar`) içinde sırayla gez:
     - **`/hesabim`** (profil güncelleme),
     - **`/hesabim/siparisler`** + **`/hesabim/siparisler/[id]`**,
     - **`/hesabim/adresler`** (aynı `AddressModal` ortak kullanımı),
     - **`/favoriler`** (`FavoriteButton` ile ekli ilanlar, misafirle de çalışır),
     - Bir ürün detayında (`#yorumlar`) yeni yorum ve yıldız gönder → **`/hesabim/yorumlar`** sayfasında görünüp silindiğini göster.
  4. *(Firebase canlıysa)* Firebase Console → Firestore'da `users`/`orders`/`reviews` belgelerini 10 sn göster.

### 6:45 – 7:30 · SSG Bilgi Sayfaları, Responsive ve Kapanış
- **Arayüzde:**
  1. Footer'dan **`/hakkimizda`** ve **`/sss`** (`FaqItem` akordeon) sayfalarını aç (SSG `prerender: true` olduğunu belirt).
  2. Tarayıcı DevTools'ta **375px (mobil)** ve **900px (tablet)** genişliklerine geç → **`MobileMenu`** çekmecesini ve kategori sayfasında mobil **`FilterPanel`** çekmecesini aç; konsolda **0 hata** olduğunu göster.
  3. **Kapanış:** 7 Pinia store'un özetini (`catalog`, `favorites`, `ui`, `cart`, `checkout`, `auth`, `reviews`) ve `typecheck` / `build` / `generate` (341 rota) çıktısını vurgulayarak bitir.
