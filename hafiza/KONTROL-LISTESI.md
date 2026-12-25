# Hocanın istekleri: kontrol listesi
Kaynak: ödev belgesi (PDF) ve hocanın mesajı; çelişirse mesaj geçerli (video 7,5 dk). `[x]` = çalışırken denendi.

## Sayfalar
- [x] Ana sayfa, kategori, arama, ürün (galeri, varyant, yorum, benzer), marka, kampanya
- [x] 404 ve genel hata
- [ ] Sepet, ödeme (adres → kargo → ödeme), sipariş onayı
- [ ] Giriş, kayıt, şifre sıfırlama
- [ ] Profil, siparişler (liste ve detay), adresler, favoriler, yorumlarım
- [ ] Hakkımızda, SSS, iletişim, gizlilik, iade, kullanım koşulları
- [ ] Hedef sitedeki diğer sayfalar: satıcı profili, ilan verme, sohbet

## Pencereler
- [x] Mobil menü, mobil filtre paneli
- [ ] Mini sepet, adres ekle/düzenle, giriş penceresi, hızlı önizleme, toast

## Mimari ve Nuxt
- [x] Molecule 17/12, organism 10/8, Express ucu 17/12, dinamik rota 4/4, bütün tipler `types/` altında
- [x] Sayfa geçişi, `useSeoMeta`, konsol temiz, `build` ve `generate` hatasız
- [x] Mobil, tablet ve masaüstü düzeni (kırılımlar 600 ve 900 px)
- [ ] Atom 14/15 · layout 1/4 (auth, checkout, account eksik)
- [ ] Store 2/5 (auth, cart, favorites eksik)
- [ ] Composable: useAuth, useCart, useFormValidation, useToast
- [ ] Middleware 0/3: auth, guest, cart-not-empty
- [ ] `routeRules`: SSR 6 var, SSG 0/4, CSR 0/2
- [ ] 4 formda doğrulama: giriş, kayıt, adres, ödeme

## Veri
- [x] 100 ilan, 10 kategori, 30 marka; filtre, sıralama, sayfalama, arama önerisi; CORS ve tutarlı hata kodları
- [ ] Banner ucu (şimdi slider kampanya verisini kullanıyor)
- [ ] Firebase Auth ve Firestore: users, carts, favorites, addresses, orders, reviews
- [ ] Firestore güvenlik kuralları, `*.client.ts` eklentisi, `.env.example`
- [ ] Test kullanıcısı ve örnek sipariş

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
