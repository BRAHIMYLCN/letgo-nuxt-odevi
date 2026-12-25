# Durum — letgo (son güncelleme: 2026-12-25)
## Neredeyiz
5 aşamalı melez planın **1. ve 2. aşaması tamamlandı**: gezinme (6 SSR), favoriler, sepet, 4 adımlı ödeme akışı (`adres → kargo → kart → onay`), `GET /api/banners`, `useFormValidation`, ortak `AddressModal`, **6 SSG bilgi sayfası** (`/hakkimizda`, `/sss`, `/iletisim`, `/gizlilik`, `/iade`, `/kullanim-kosullari`) ve 5 sütunlu yeni letgo footer hazır. Dal `feat/arayuz`; `main` ilk aşamada, push yok.

| Asgari | Var | Gereken |
| --- | --- | --- |
| Sayfa | 18 | 15 (zorunlu listede 24) |
| Layout | 2 | 4 (`auth`, `account` eksik) |
| Atom / molecule / organism | 17 / 24 / 18 | 15 / 12 / 8 |
| Store | 5 | 5 (`auth` eklenecek) |
| Composable | 8 | 6 (`useAuth` eklenecek) |
| Middleware | 1 | 3 (`auth`, `guest` eksik) |
| Express ucu | 20 | 12 |
| Firestore koleksiyonu | 0 | 4 |
| SSR / SSG / CSR | 6 / 6 / 3 | 6 / 4 / 2 |
Ayrıntılı liste: `hafiza/KONTROL-LISTESI.md`. Ödev belgesinin tamamı: `hafiza/ODEV-METNI.txt`.
## Son yapılan
- 2026-12-25 Aşama 2 tamamlandı: 6 SSG bilgi sayfası (`prerender: true` + `FaqItem` molecule + iletişim form doğrulaması), 5 sütunlu yeni `AppFooter` ve `MobileMenu` kurumsal linkleri; `build` + `preview` + `generate` (311 rota) 0 hatayla geçti
- 2026-12-25 Aşama 1 tamamlandı: `GET /api/banners`, 3 yeni atom (`BaseToggle`, `BaseSpinner`, `BaseRadio` → 17/15), tam `routeRules`, `useFormValidation`, `stores/checkout.ts`, `layouts/checkout.vue`, `cart-not-empty` middleware, ortak `AddressModal`, 4 ödeme sayfası
- 2026-12-25 Sepet tamamlandı (`stores/cart.ts`, `useCart`, `MiniCart`, `CheckoutSummary`, `/sepet`, 600px üst çubuk düzeltmesi)
## Sıradaki
1. Aşama 3: Güncel letgo görünüm paketi (üst çubuk Giriş/Sat, `/ilan-ver`, ürün sayfası letgo düzeni, `/satici/[id]`, hızlı önizleme modalı, ayrı kutulu toggle'lı filtre paneli + `ProductListing` düzeltmeleri, gerçek fotoğraflar + `docs/FOTOGRAFLAR.md`)
2. Aşama 4: Firebase Auth/Firestore, `layouts/auth.vue`, `layouts/account.vue`, giriş/kayıt/şifre + giriş modalı, hesap sayfaları, ürün yorumu yazma, `firestore.rules`, test kullanıcısı ve örnek sipariş
3. Aşama 5: Bağımsız denetim, belgeler, `main` birleştirmesi ve 3 dosyalı UBS paketi
## Açık sorular
- Yolo: Firebase projesi + Auth/Firestore + `.env` değerleri, `.env.example` onayı, GitHub public depo ve push onayı
- Hocaya: hedef site onayı, Firebase'li projeyi nasıl açacağı, kesin teslim tarihi
