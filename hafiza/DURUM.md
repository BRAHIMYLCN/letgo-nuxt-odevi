# Durum — letgo (son güncelleme: 2026-12-25)
## Neredeyiz
5 aşamalı melez planın **1., 2. ve 3. aşaması tamamlandı**: gezinme (7 SSR), 6 SSG bilgi sayfası, 4 CSR sayfa (favoriler, sepet, ödeme, ilan ver), **100/100 gerçek serbest lisanslı WebP ürün ve 10/10 kategori fotoğrafı**, `QuickViewModal`, `/satici/[id]`, kırmızı `+ Sat` (`/ilan-ver`), letgo düzeninde ürün sayfası, ayrı kutulu `BaseToggle` filtre paneli ve 5 sütunlu footer hazır. Dal `feat/arayuz`; `main` ilk aşamada, push yok.

| Asgari | Var | Gereken |
| --- | --- | --- |
| Sayfa | 20 | 15 (zorunlu listede 24) |
| Layout | 2 | 4 (`auth`, `account` eksik) |
| Atom / molecule / organism | 17 / 24 / 20 | 15 / 12 / 8 |
| Store | 5 | 5 (`auth` eklenecek) |
| Composable | 8 | 6 (`useAuth` eklenecek) |
| Middleware | 1 | 3 (`auth`, `guest` eksik) |
| Express ucu | 20 | 12 |
| Firestore koleksiyonu | 0 | 4 |
| SSR / SSG / CSR | 7 / 6 / 4 | 6 / 4 / 2 |
Ayrıntılı liste: `hafiza/KONTROL-LISTESI.md`. Ödev belgesinin tamamı: `hafiza/ODEV-METNI.txt`.
## Son yapılan
- 2026-12-25 Aşama 3 tamamlandı: 87 ilan + 4 kategori fotoğrafı Wikimedia/Openverse'ten gözle seçilip WebP yapıldı (`docs/FOTOGRAFLAR.md`, 100/100 gerçek fotoğraf); `QuickViewModal`, `/satici/[id]`, `+ Sat` (`/ilan-ver` canlı kart önizlemeli), letgo ürün sayfası (`ProductSummary` + `ProductPurchaseBox`), ayrı kutulu `BaseToggle` filtre paneli + `ProductListing` düzeltmeleri, `ProductCard` taksit rozeti düzeltmesi; `typecheck`, `build`, `generate` (336 rota) ve 4 ekran genişliği 0 hatayla geçti
- 2026-12-25 Aşama 2 tamamlandı: 6 SSG bilgi sayfası, `FaqItem`, 5 sütunlu `AppFooter` ve `MobileMenu` kurumsal linkleri
- 2026-12-25 Aşama 1 tamamlandı: `GET /api/banners`, 3 yeni atom (`BaseToggle`, `BaseSpinner`, `BaseRadio` → 17/15), tam `routeRules`, `useFormValidation`, `stores/checkout.ts`, `layouts/checkout.vue`, `cart-not-empty`, ortak `AddressModal`, 4 ödeme sayfası
## Sıradaki
1. Aşama 4: Firebase (`firebase/auth` + `firebase/firestore/lite`), `.env` boşken çökmeyen `plugins/firebase.client.ts`, `stores/auth.ts`, `useAuth`, `auth`/`guest` middleware, `layouts/auth.vue`, `layouts/account.vue`, `/giris`, `/kayit`, `/sifre-sifirla`, **Giriş modalı** + üst çubuk `Giriş` düğmesi, `/hesabim` + alt sayfalar (`siparisler`, `siparisler/[id]`, `adresler`, `yorumlar`), `/favoriler` (`account` layout), ürün detayında yorum yazma + Firestore yorumlarını gösterme, `firestore.rules`, test kullanıcısı ve örnek sipariş
2. Aşama 5: Bağımsız denetim (Claude + Codex), README, rapor, 7,5 dk video akış metni, `main` birleştirmesi ve 3 dosyalı UBS paketi
## Açık sorular
- Yolo: Firebase projesi + Auth/Firestore + `.env` değerleri, `.env.example` onayı, GitHub public depo ve push onayı
- Hocaya: hedef site onayı, Firebase'li projeyi nasıl açacağı, kesin teslim tarihi
