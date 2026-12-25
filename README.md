# letgo — Nuxt 3 İkinci El İlan ve Alışveriş Platformu

Web Programlama dönem ödevi kapsamında **letgo** (ikinci el ilan sitesi) ön yüzünün **Nuxt 3, Vue 3 (`<script setup lang="ts">`), strict TypeScript, Pinia 3, Express 5 ve Firebase (Auth + Cloud Firestore)** kullanılarak Atomic Design mimarisiyle yeniden yapımıdır.

> **Not:** Bu proje eğitim amaçlı bir ders ödevidir; letgo ile resmî bir bağı yoktur. Orijinal logo dosyası, metinler veya kaynak kodlar kopyalanmamıştır; ürün/kategori verileri örnektir. 87 ilanın fotoğrafı serbest lisanslı kaynaklardan derlenmiş, 12 vitrin/kategori görseli özgün üretilmiş, ilk kurulumdaki 13 ilanın görselleri ise eğitim amaçlı devralınarak ayrı işaretlenmiştir ([docs/FOTOGRAFLAR.md](docs/FOTOGRAFLAR.md)). Site adı `utils/site.ts` içinde tek satırda tutulur.

**Neden letgo?**
Kategori ağacı, konum bazlı arama, çok ölçütlü filtreleme, ürün detay/varyant/yorum ekranları, satıcı profili, güvenli ödeme ve hesap yönetimi ödevdeki tüm e-ticaret ve ilan platformu gereksinimlerini doğal biçimde kapsar. Ödeme akışı letgo'daki güvenli ödeme / "Hemen Al" deneyimini temel alır.

---

## 1. Hızlı Kurulum ve Çalıştırma

Node.js **22.12+** gerekir.

```bash
npm install
npm run api
```

İkinci bir terminalde ön yüzü başlatın:

```bash
npm run dev
```

- Ön yüz: `http://localhost:3000`
- Katalog API: `http://localhost:3001/api`

### Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run api` | Express 5 katalog API sunucusunu başlatır (port `3001`, `API_PORT` ile değişebilir) |
| `npm run dev` | Nuxt 3 geliştirme sunucusunu başlatır (port `3000`) |
| `npm run typecheck` | Nuxt + Vue strict TypeScript tip denetimi |
| `npx tsc --noEmit -p server-api/tsconfig.json` | Express API strict TypeScript tip denetimi |
| `npm run build` | Üretim derlemesi (SSR + SSG + CSR) |
| `npm run preview` | Üretim çıktısını yerel önizleme |
| `npm run generate` | Statik üretim (çalıştırılırken `npm run api` açık olmalıdır) |
| `npm run seed` | 100 ilan, 10 kategori, 30 marka, 12 satıcı, 4 banner ve 200 yorumu yeniden üretir |

---

## 2. Firebase Kurulumu ve Demo Test Modu

Proje **`.env` dosyası olmadan da çökmeden açılır.** `.env` boş bırakıldığında üst çubuktaki **Giriş** penceresinde ve `/giris` sayfasında **Demo test kullanıcısı** (`test@letgo-odevi.local` — Deniz Demir, 1 örnek adres `ADR-ORNEK-1` ve 1 örnek sipariş `LTG-ORNEK-1001`) ile tüm hesap, sipariş, adres, favori ve yorum akışları yerel olarak denenebilir.

Gerçek Firebase Auth + Firestore bağlantısı için:
1. [Firebase Console](https://console.firebase.google.com/) üzerinde ücretsiz (Spark) bir proje oluşturun ve bir **Web Uygulaması** ekleyin.
2. **Authentication → Sign-in method** bölümünden **Email/Password** sağlayıcısını etkinleştirin.
3. **Firestore Database** oluşturun ve proje kökündeki [`firestore.rules`](firestore.rules) dosyasını **Rules** sekmesine yapıştırıp yayınlayın.
4. `.env.example` dosyasını `.env` olarak kopyalayın ve kendi Firebase Web yapılandırma değerlerinizi doldurun (`.env` dosyası `.gitignore` içindedir, repoya gönderilmez):

```env
NUXT_PUBLIC_API_BASE=http://localhost:3001/api
NUXT_PUBLIC_FIREBASE_API_KEY=...
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NUXT_PUBLIC_FIREBASE_PROJECT_ID=...
NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NUXT_PUBLIC_FIREBASE_APP_ID=...
```

5. `npm run dev` komutunu yeniden başlatın. Kayıt, giriş, şifre sıfırlama ve 6 Firestore koleksiyonunun (`users`, `carts`, `favorites`, `addresses`, `orders`, `reviews`) bulut eşitlemesi devreye girer.

---

## 3. Mimari ve Klasör Yapısı

Bağımlılık yönü katı biçimde yukarı doğrudur: **Atom → Molecule → Organism → Template (Layout) → Page**.

| Klasör | Adet | Sorumluluk |
| --- | --- | --- |
| `components/atoms` | 17 | `AppLogo`, `BaseBadge`, `BaseButton`, `BaseCheckbox`, `BaseIcon`, `BaseInput`, `BaseRadio`, `BaseSelect`, `BaseSpinner`, `BaseToggle`, `IconButton`, `PriceTag`, `ProductImage`, `SectionTitle`, `SkeletonBox`, `StarRating`, `UserAvatar` (store/API yok) |
| `components/molecules` | 24 | `BreadcrumbNav`, `CampaignSlide`, `CartItem`, `CategoryTile`, `FaqItem`, `FavoriteButton`, `FilterChips`, `FilterGroup`, `FooterColumn`, `FormField`, `ImageGallery`, `PaginationNav`, `PlusCard`, `PriceRange`, `ProductCard`, `ProductCardSkeleton`, `QuantitySelector`, `ReviewItem`, `ScrollRow`, `SearchBar`, `SellerCard`, `SideDrawer`, `StatusMessage`, `VariantPicker` (yalnız prop/emit) |
| `components/organisms` | 22 | `AccountSidebar`, `AddressModal`, `AppFooter`, `AppHeader`, `CategoryBar`, `CategoryStrip`, `CheckoutHeader`, `CheckoutSummary`, `FilterPanel`, `HeroSlider`, `LoginModal`, `MiniCart`, `MobileMenu`, `PlusStrip`, `ProductGrid`, `ProductListing`, `ProductPurchaseBox`, `ProductSlider`, `ProductSummary`, `QuickViewModal`, `ReviewList`, `ToastList` |
| `layouts` | 4 | `default` (mağaza), `checkout` (sade ödeme adımları), `auth` (giriş/kayıt/sıfırlama), `account` (sol yan menülü hesap) |
| `pages` | 28 | Veriyi `useAsyncData` / store üzerinden bağlayan sayfalar + kök `error.vue` (404 ve genel hata) |
| `stores` | 7 | Pinia 3: `catalog`, `favorites`, `ui`, `cart`, `checkout`, `auth`, `reviews` |
| `composables` | 9 | `useApi`, `useAuth`, `useCart`, `useDebounce`, `useFavorites`, `useFormValidation`, `usePageSeo`, `useProducts`, `useToast` |
| `middleware` | 3 | `auth` (korumalı hesap rotaları), `guest` (girişli kullanıcıyı `/hesabim`'a yönlendirir), `cart-not-empty` (boş sepetle ödeme adımını engeller) |
| `plugins` | 5 | `catalog.ts`, `cart.client.ts`, `favorites.client.ts`, `checkout.client.ts`, `firebase.client.ts` |
| `types` | — | Tüm TypeScript arayüz ve tipleri (`strict: true`, açık `any` yok) |
| `utils` | — | `brand.ts`, `cart.ts`, `firebaseDb.ts`, `format.ts`, `labels.ts`, `pageError.ts`, `productQuery.ts`, `site.ts`, `validation.ts` |
| `server-api` | 20 uç | Kendi yazdığımız Express 5 + JSON sunucusu ve veri üreticisi (`seed.ts`) |
| `docs` | 3 belge | [`RAPOR.md`](docs/RAPOR.md) (kısa rapor), [`VIDEO-AKISI.md`](docs/VIDEO-AKISI.md) (7,5 dk sunum akışı), [`FOTOGRAFLAR.md`](docs/FOTOGRAFLAR.md) (görsel lisansları) |

**Responsive kırılımlar:** `600px` (mobil), `900px` (tablet), `1200px` (geniş tablet / dar masaüstü).

**Etkileşimli pencere ve çekmeceler (7/7):**
- `MiniCart` (mini sepet çekmecesi)
- `MobileMenu` (mobil navigasyon çekmecesi)
- `FilterPanel` (mobil filtre çekmecesi / masaüstü yan panel)
- `AddressModal` (`/odeme/adres` ve `/hesabim/adresler` ortak adres ekle/düzenle modalı)
- `LoginModal` (giriş modalı)
- `QuickViewModal` (hızlı ürün önizleme + varyant/sepet modalı)
- `ToastList` (ekran bildirimleri)

---

## 4. Sayfalar ve Render Modları (`nuxt.config.ts` → `routeRules`)

Toplam **28 sayfa**: **7 SSR**, **6 SSG** ve **15 CSR** (`nuxt.config.ts` içinde 9 CSR kural grubuyla tanımlıdır) + kök `error.vue`.

| Grup | Sayfa / Rota | Layout | Render Modu | Seçim Gerekçesi |
| --- | --- | --- | --- | --- |
| Alışveriş | Ana sayfa (`/`) | `default` | **SSR** (`ssr: true`) | Vitrin, banner ve öne çıkan ilanlar arama motoruna tam HTML ile gider |
| Alışveriş | Arama (`/ara`) | `default` | **SSR** (`ssr: true`) | Sonuçlar URL sorgusuna göre dinamik hesaplanır |
| Alışveriş | Kategori (`/kategori/[slug]`) | `default` | **SSR** (`ssr: true`) | SEO trafiği ve filtreli ilan listesi sunucudan çizilir |
| Alışveriş | Marka (`/marka/[slug]`) | `default` | **SSR** (`ssr: true`) | Marka bazlı ilan listesi ve SEO başlıkları sunucuda üretilir |
| Alışveriş | Kampanya (`/kampanya/[slug]`) | `default` | **SSR** (`ssr: true`) | Kampanya vitrini ve güncel indirimli ilanlar |
| Alışveriş | Ürün detay (`/urun/[slug]`) | `default` | **SSR** (`ssr: true`) | Paylaşım meta etiketleri, fiyat ve galeri sunucudan gelir |
| Hedef site | Satıcı profili (`/satici/[id]`) | `default` | **SSR** (`ssr: true`) | Satıcı bilgileri ve aktif ilanları doğrudan indekslenir |
| Hedef site | İlan ver — Sat (`/ilan-ver`) | `default` | **CSR** (`ssr: false`) | Tarayıcıda canlı önizlemeli simüle ilan formu |
| Satın alma | Sepet (`/sepet`) | `default` | **CSR** (`ssr: false`) | Kullanıcıya özel sepet verisi tarayıcı/Firestore'da tutulur |
| Satın alma | Ödeme — Adres (`/odeme/adres`) | `checkout` | **CSR** (`ssr: false`) | `cart-not-empty` middleware + kullanıcı adres seçimi |
| Satın alma | Ödeme — Kargo (`/odeme/kargo`) | `checkout` | **CSR** (`ssr: false`) | `cart-not-empty` middleware + kargo seçimi |
| Satın alma | Ödeme — Kart (`/odeme/kart`) | `checkout` | **CSR** (`ssr: false`) | `cart-not-empty` middleware + simüle kart doğrulaması |
| Satın alma | Sipariş onayı (`/odeme/onay/[id]`) | `checkout` | **CSR** (`ssr: false`) | Oluşturulan siparişin özet ekranı |
| Kimlik | Giriş (`/giris`) | `auth` | **CSR** (`ssr: false`) | `guest` middleware + istemci Firebase Auth akışı |
| Kimlik | Kayıt (`/kayit`) | `auth` | **CSR** (`ssr: false`) | `guest` middleware + yeni hesap doğrulama formu |
| Kimlik | Şifre sıfırlama (`/sifre-sifirla`) | `auth` | **CSR** (`ssr: false`) | `guest` middleware + e-posta sıfırlama akışı |
| Hesap | Profilim (`/hesabim`) | `account` | **CSR** (`ssr: false`) | `auth` middleware + kullanıcı profili ve özet sayaçları |
| Hesap | Siparişlerim (`/hesabim/siparisler`) | `account` | **CSR** (`ssr: false`) | `auth` middleware + sipariş geçmişi listesi |
| Hesap | Sipariş detayı (`/hesabim/siparisler/[id]`) | `account` | **CSR** (`ssr: false`) | `auth` middleware + tekil sipariş detayı |
| Hesap | Adreslerim (`/hesabim/adresler`) | `account` | **CSR** (`ssr: false`) | `auth` middleware + ortak `AddressModal` ile adres yönetimi |
| Hesap | Yorumlarım (`/hesabim/yorumlar`) | `account` | **CSR** (`ssr: false`) | `auth` middleware + kullanıcının yazdığı yorumlar ve silme |
| Hesap | Favorilerim (`/favoriler`) | `account` | **CSR** (`ssr: false`) | Misafir ve girişli kullanıcıyla uyumlu favori listesi |
| Bilgilendirme | Hakkımızda (`/hakkimizda`) | `default` | **SSG** (`prerender: true`) | Seyrek değişen statik içerik, derleme anında HTML üretilir |
| Bilgilendirme | SSS / Yardım (`/sss`) | `default` | **SSG** (`prerender: true`) | Statik soru-cevap akordeon sayfası |
| Bilgilendirme | İletişim (`/iletisim`) | `default` | **SSG** (`prerender: true`) | Statik iletişim bilgileri ve doğrulamalı iletişim formu |
| Bilgilendirme | Gizlilik Politikası (`/gizlilik`) | `default` | **SSG** (`prerender: true`) | Statik KVKK ve gizlilik metni |
| Bilgilendirme | İade ve Değişim (`/iade`) | `default` | **SSG** (`prerender: true`) | Statik güvenli ödeme ve iade koşulları |
| Bilgilendirme | Kullanım Koşulları (`/kullanim-kosullari`) | `default` | **SSG** (`prerender: true`) | Statik platform kullanım kuralları |
| Sistem | 404 ve Genel Hata (`error.vue`) | — | Hata ekranı | Bulunamayan adresler ve sunucu hataları |

---

## 5. Veri Katmanı

### Express 5 Katalog API (20 uç)

Tüm başarılı yanıtlar `{ data, ... }` biçiminde, hatalar tutarlı HTTP kodları (`400`, `404`, `500`) ve JSON hata gövdesiyle döner; CORS açıktır.

| Uç | İşlev |
| --- | --- |
| `GET /api/health` | Sunucu sağlık kontrolü |
| `GET /api/products` | Çok ölçütlü filtreleme, sıralama ve sayfalama |
| `GET /api/products/featured` | Ana sayfa öne çıkan ilanları |
| `GET /api/products/facets` | Aktif sorguya göre filtre seçenekleri ve sayıları |
| `GET /api/products/by-ids` | Favoriler ve sepet stok/fiyat tazeleme sorgusu |
| `GET /api/products/:slug` | İlan detayı, kategori, marka, satıcı ve puan özeti |
| `GET /api/products/:slug/similar` | Aynı kategoride en yakın fiyatlı benzer ilanlar |
| `GET /api/products/:slug/reviews` | İlana ait örnek yorumlar |
| `GET /api/search` | Anahtar kelime + filtre + sıralama + sayfalama |
| `GET /api/search/suggestions` | En çok 6 benzersiz arama önerisi |
| `GET /api/categories` · `GET /api/categories/:slug` | Kategori listesi ve tekil kategori |
| `GET /api/brands` · `GET /api/brands/:slug` | Marka listesi ve tekil marka |
| `GET /api/campaigns` · `GET /api/campaigns/:slug` | Kampanya listesi ve tekil kampanya |
| `GET /api/banners` | Ana sayfa vitrin banner slaytları |
| `GET /api/sellers/:id` · `GET /api/sellers/:id/products` | Satıcı profili ve satıcının ilanları |
| `GET /api/cities` | Türkiye şehir listesi |

Örnek katalog verisi: **100 ilan**, **10 kategori**, **30 marka**, **12 satıcı**, **4 banner**, **200 yorum**.

### Cloud Firestore Koleksiyonları (6 koleksiyon)

- `users/{uid}` — kullanıcı profili (sahibi okuyup güncelleyebilir; `uid` ve `createdAt` değişmez)
- `carts/{uid}` — kullanıcı sepeti (misafir sepeti girişte bir kez birleştirilir, ürün bazlı stok aşılmaz)
- `favorites/{uid}` — favori ilan kimlikleri
- `addresses/{addressId}` — kayıtlı teslimat adresleri (`userId == request.auth.uid`)
- `orders/{orderId}` — tamamlanan siparişler (yalnız sahibi oluşturup okuyabilir, sonradan değiştirilemez/silinemez)
- `reviews/{reviewId}` — ürün değerlendirmeleri (herkes okuyabilir; yalnız sahibi 1–5 tam sayı puan ve en az 10 karakter metinle oluşturur/siler)

---

## 6. Proje Belgeleri

- [`AGENTS.md`](AGENTS.md) — Yapay zekâ kodlama ajanları için mimari ve stil kuralları
- [`AI-LOG.md`](AI-LOG.md) — Aşama aşama yapay zekâ kullanım ve doğrulama günlüğü
- [`docs/RAPOR.md`](docs/RAPOR.md) — En çok 2 sayfalık proje değerlendirme raporu
- [`docs/VIDEO-AKISI.md`](docs/VIDEO-AKISI.md) — 7,5 dakikalık demo ve kod tanıtım akışı
- [`docs/FOTOGRAFLAR.md`](docs/FOTOGRAFLAR.md) — Ürün ve kategori görsellerinin lisans/kaynak tablosu

---

## 7. Bilinen Eksikler ve Sınırlar

- Ödeme ekranı (`/odeme/kart`) eğitim amaçlı simülasyondur; gerçek ödeme kuruluşuna istek atılmaz ve tam kart numarası saklanmaz (yalnız son 4 hane siparişe yazılır).
- İlan verme sayfası (`/ilan-ver`) tarayıcı belleğinde/yerel depolamada çalışan simülasyondur; Express katalog JSON dosyalarına kalıcı kayıt yazmaz.
- İsteğe bağlı satıcı sohbet (`/sohbet`) ekranı kapsam dışında bırakılmıştır.
- Otomatik birim/U2U test paketi (Vitest/Playwright) eklenmemiştir; doğrulama `typecheck`, `build`, `generate` ve tarayıcı kontrolleriyle yapılmıştır.
- İlk kurulumda eklenen 13 ilanın (19 `.webp` dosyası) kaynak/lisans bilgileri [`docs/FOTOGRAFLAR.md`](docs/FOTOGRAFLAR.md) içinde şeffaf biçimde ayrı işaretlenmiştir.
