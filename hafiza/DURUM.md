# Durum — letgo (son güncelleme: 2026-12-25)
## Neredeyiz
Gezinme, favoriler, sepet ve **ödeme akışı** (`adres → kargo → kart → onay`), `GET /api/banners`, `useFormValidation`, ortak `AddressModal`, `layouts/checkout.vue` ve `cart-not-empty` middleware çalışıyor. 5 aşamalı melez planın **1. aşaması tamamlandı**; Wikimedia fotoğraf taraması arka planda sürüyor. Dal `feat/arayuz`; `main` ilk aşamada, push yok.

| Asgari | Var | Gereken |
| --- | --- | --- |
| Sayfa | 12 | 15 (zorunlu listede 24) |
| Layout | 2 | 4 (`auth`, `account` eksik) |
| Atom / molecule / organism | 17 / 23 / 18 | 15 / 12 / 8 |
| Store | 5 | 5 (`auth` eklenecek) |
| Composable | 8 | 6 (`useAuth` eklenecek) |
| Middleware | 1 | 3 (`auth`, `guest` eksik) |
| Express ucu | 20 | 12 |
| Firestore koleksiyonu | 0 | 4 |
| SSR / SSG / CSR | 6 / 0 / 3 | 6 / 4 / 2 |
Ayrıntılı liste: `hafiza/KONTROL-LISTESI.md`. Ödev belgesinin tamamı: `hafiza/ODEV-METNI.txt`.
## Son yapılan
- 2026-12-25 Aşama 1 tamamlandı: `GET /api/banners` + `HeroSlider`, 3 yeni atom (`BaseToggle`, `BaseSpinner`, `BaseRadio` → 17/15), tam `routeRules` (6 SSR + CSR), `useFormValidation`, `stores/checkout.ts`, `layouts/checkout.vue`, `cart-not-empty` middleware, ortak `AddressModal`, 4 ödeme sayfası (`/odeme/adres`, `/odeme/kargo`, `/odeme/kart`, `/odeme/onay/[id]`)
- 2026-12-25 Sepet tamamlandı: `stock` alanı ve seed, `stores/cart.ts`, `useCart`, `cart.client.ts`, `QuantitySelector`, `CartItem`, `FormField`, `MiniCart`, `CheckoutSummary`, `/sepet` (CSR), ürün sayfası "Sepete ekle" ve 600px üst çubuk düzeltmesi
- 2026-12-25 Site adı letgo oldu, resim kuralı hocanın mesajına göre düzeltildi (`e5d4216`)
## Sıradaki
1. Aşama 2: 6 SSG bilgi sayfası (`/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik`, `/iade`, `/kullanim-kosullari`) ve dolu letgo footer
2. Aşama 3: Güncel letgo görünüm paketi (üst çubuk Giriş/Sat, `/ilan-ver`, ürün sayfası düzeni, `/satici/[id]`, hızlı önizleme, toggle'lı filtre paneli, gerçek fotoğraflar)
3. Aşama 4: Firebase Auth/Firestore, hesap sayfaları, giriş modalı, yorum yazma, `firestore.rules`, test kullanıcısı ve örnek sipariş
4. Aşama 5: Bağımsız denetim, belgeler, `main` birleştirmesi ve 3 dosyalı UBS paketi
## Açık sorular
- Yolo: Firebase projesi + Auth/Firestore + `.env` değerleri, `.env.example` onayı, GitHub public depo ve push onayı
- Hocaya: hedef site onayı, Firebase'li projeyi nasıl açacağı, kesin teslim tarihi
