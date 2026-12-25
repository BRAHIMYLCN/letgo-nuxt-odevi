# Durum — letgo (son güncelleme: 2026-12-25)
## Neredeyiz
Gezinme, favoriler ve sepet çalışıyor; Masaüstü `ödev` klasöründe git geçmişi tamamlandı ve site açıldı. Üst çubuk 600px altı düzeltildi, mini sepet ve `/sepet` eklendi. Dal `feat/arayuz`; `main` ilk aşamada, push yok. Teslim çok yakın: önce zorunlu eksikler, ince tasarım sona.

| Asgari | Var | Gereken |
| --- | --- | --- |
| Sayfa | 8 | 15 (zorunlu listede 24) |
| Layout | 1 | 4 |
| Atom / molecule / organism | 14 / 23 / 16 | 15 / 12 / 8 |
| Store | 4 | 5 (auth eksik) |
| Composable | 7 | 6 (belgede adı geçen useAuth, useFormValidation eksik) |
| Middleware | 0 | 3 |
| Express ucu | 19 | 12 |
| Firestore koleksiyonu | 0 | 4 |
| SSR / SSG / CSR | 6 / 0 / 2 | 6 / 4 / 2 |
Ayrıntılı liste: `hafiza/KONTROL-LISTESI.md`. Ödev belgesinin tamamı: `hafiza/ODEV-METNI.txt`.
## Son yapılan
- 2026-12-25 Sepet tamamlandı: `stock` alanı ve seed, `stores/cart.ts`, `useCart`, `cart.client.ts`, `QuantitySelector`, `CartItem`, `FormField`, `MiniCart`, `CheckoutSummary`, `/sepet` (CSR), ürün sayfası "Sepete ekle" / ödeme alınmayan ilan bilgisi ve 600px üst çubuk düzeltmesi
- 2026-12-25 Site adı letgo oldu, resim kuralı hocanın mesajına göre düzeltildi (`e5d4216`)
- 2026-12-25 Favoriler, bildirim kutusu, yeni üst çubuk, ilan kartı, kategori şeridi, Plus satırı
- 2026-12-25 Codex ve Antigravity ilk incelemesi; doğrulanan hatalar düzeltildi (AI-LOG 10 ve 11)
## Sıradaki
1. Ödeme adımları (`/odeme/adres`, `/odeme/kargo`, `/odeme/kart`, `/odeme/onay/[id]`, `layouts/checkout.vue`, `cart-not-empty` middleware)
2. Bilgi sayfaları (6 sayfa, SSG), sonra Firebase ile giriş ve hesap
3. Fotoğraflar, filtre paneli, ürün ve satıcı sayfası; en sonda denetim ve belgeler
## Açık sorular
- Yolo: Firebase projesi ve değerleri, `.env.example` onayı, GitHub'a push onayı
- Hocaya: hedef site onayı, Firebase'li projeyi nasıl açacağı, kesin teslim tarihi
