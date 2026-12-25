# Hocanın istekleri: kontrol listesi
Kaynak: ödev belgesi (PDF) ve hocanın mesajı; çelişirse mesaj geçerli (video 7,5 dk). `[x]` = çalışırken denendi.

## Sayfalar
- [x] Ana sayfa, kategori, arama, ürün (galeri, varyant, yorum, benzer), marka, kampanya
- [x] 404 ve genel hata
- [x] Sepet (`/sepet`, mini sepet, stok kontrolü)
- [x] Ödeme (adres → kargo → ödeme), sipariş onayı (`/odeme/adres`, `/odeme/kargo`, `/odeme/kart`, `/odeme/onay/[id]`)
- [x] Giriş, kayıt, şifre sıfırlama (`/giris`, `/kayit`, `/sifre-sifirla`)
- [x] Favoriler (`account` layout, misafir uyumlu)
- [x] Profil, siparişler (liste ve detay), adresler, yorumlarım (`/hesabim/**`)
- [x] Hakkımızda, SSS, iletişim, gizlilik, iade, kullanım koşulları (6 SSG)
- [x] Hedef sitedeki diğer sayfalar: satıcı profili (`/satici/[id]`), ilan verme (`/ilan-ver`, simüle)
- [ ] İsteğe bağlı: sohbet

## Pencereler
- [x] Mobil menü, mobil filtre paneli, mini sepet, adres ekle/düzenle modalı, hızlı ürün önizleme modalı, giriş penceresi, bildirim (toast)

## Mimari ve Nuxt
- [x] Atom 17/15, molecule 24/12, organism 22/8, Express ucu 20/12, dinamik rota 7/4, bütün tipler `types/` altında
- [x] Sayfa geçişi, `useSeoMeta`, konsol temiz, `build`, `preview` ve `generate` hatasız
- [x] Mobil, tablet ve masaüstü düzeni (kırılımlar 600, 900 ve 1200 px)
- [x] `routeRules`: SSR 7/6, SSG 6/4, CSR 9/2 (hepsi açık tanımlı)
- [x] Layout 4/4 (`default`, `checkout`, `auth`, `account`)
- [x] Store 7/5 (`catalog`, `favorites`, `ui`, `cart`, `checkout`, `auth`, `reviews`)
- [x] Composable 9/6 (`useAuth`, `useCart`, `useFormValidation` dahil)
- [x] Middleware 3/3 (`auth`, `guest`, `cart-not-empty`)
- [x] 4 formda doğrulama: giriş, kayıt, adres, ödeme

## Veri
- [x] 100 ilan, 10 kategori, 30 marka, 4 banner (`GET /api/banners`); filtre, sıralama, sayfalama, arama önerisi; CORS ve tutarlı hata kodları
- [x] Firebase Auth ve Firestore: users, carts, favorites, addresses, orders, reviews (`.env` boşken demo modu)
- [x] Firestore güvenlik kuralları (`firestore.rules`), `*.client.ts` eklentisi, `.env.example`
- [x] Test kullanıcısı ve örnek sipariş (`test@letgo-odevi.local` + `LTG-ORNEK-1001`)

## Belge ve teslim
- [x] README, AGENTS.md, AI-LOG (en az 10 kayıt), 50+ anlamlı commit
- [ ] AI-LOG'da "Öğrencinin düzeltmesi" satırları (öğrenci yazar)
- [ ] En çok 2 sayfalık rapor
- [ ] 7,5 dk video: store ve molecule'leri kullanıldıkları sayfada tanıtma, letgo ile yan yana, arama → ürün → sepet → ödeme → sipariş
- [ ] GitHub adresi (push)
- [ ] Teslim: kaynak zip (`node_modules` hariç) + video + txt, dış klasör `isim_soyisim_numara`
- [ ] Temiz klasörde `npm install` sonrası çalıştığını deneme (çalışmazsa not en fazla 50)
- [ ] Hedef site ve Firebase'in nasıl açılacağı için hocanın onayı

## Bonus (en çok +10)
- [ ] Vitest · Lighthouse 80+ · erişilebilirlik · yayına alma · çoklu dil · karanlık tema
