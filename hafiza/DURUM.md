# Durum — elden (son güncelleme: 2026-12-25)
## Neredeyiz
Gezinme tarafı bitti: ana sayfa, arama, kategori, marka, kampanya, ürün ve hata ekranı çalışıyor. `typecheck`, `build` ve `generate` hatasız. Dal `feat/arayuz`; `main` ilk aşamada duruyor, push yok.

| Asgari | Var | Gereken |
| --- | --- | --- |
| Sayfa | 6 | 15 (zorunlu listede 24) |
| Layout | 1 | 4 |
| Atom / molecule / organism | 14 / 17 / 10 | 15 / 12 / 8 |
| Store | 2 | 5 |
| Composable | 4 | 6 (useAuth, useCart, useFormValidation, useToast eksik) |
| Middleware | 0 | 3 |
| Express ucu | 17 | 12 |
| Firestore koleksiyonu | 0 | 4 |
| SSR / SSG / CSR | 6 / 0 / 0 | 6 / 4 / 2 |
## Son yapılan
- 2026-12-25 bileşenler, 6 sayfa, filtreli liste, README, üretim denemesi
- 2026-12-25 bağımsız denetim: bulunan dört hata ve sayfa oklarındaki erişilebilirlik hatası düzeltildi, kontroller tekrarlandı
## Sıradaki
1. Sepet: store, mini sepet, sepet sayfası, "Sepete ekle"
2. Statik bilgi sayfaları (SSG) ve `routeRules`
3. Firebase ile giriş, kayıt ve hesap sayfaları; sonra ödeme
## Açık sorular
- `.env.example` oluşturma onayı
- Site adı "elden" geçici
- Hedef sitede sepet olmaması hocaya sorulacak; Firebase'i hocanın nasıl açacağı da
- Teslim tarihi, bireysel mi grup mu
