# Durum — elden (son güncelleme: 2026-12-25)
## Neredeyiz
Gezinme tarafı bitti: ana sayfa, arama, kategori, marka, kampanya, ürün ve hata ekranı çalışıyor. Mobil, tablet ve masaüstünde taşma yok; `typecheck`, `build` ve `generate` hatasız. Dal `feat/arayuz`; `main` ilk aşamada duruyor, push yok.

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
Ayrıntılı liste: `hafiza/KONTROL-LISTESI.md`. letgo ile farklar: `hafiza/HEDEF-SITE.md`.
## Son yapılan
- 2026-12-25 Codex ve Antigravity ayrı ayrı inceledi; doğrulanan bütün hatalar düzeltildi (ayrıntı AI-LOG 10 ve 11)
- 2026-12-25 Hata sayfasından dönünce eski başlığın kalması ve sayfanın başa kaymaması düzeltildi
- 2026-12-25 letgo'nun bugünkü sitesine bakıldı; sepeti olduğu görüldü, belgelerdeki yanlış düzeltildi
## Sıradaki
1. Tasarımı bugünkü letgo'ya yaklaştırma: üst çubuk, kategori satırı, ilan kartı, filtre kutuları, ürün sayfası (onay bekliyor). Aynı aşamada: 1200 kırılımı, `BaseToggle` atomu, `CategoryGrid` organism'i, paylaşım görseli
2. Sepet: store, mini sepet, sepet sayfası, "Sepete ekle"
3. Statik bilgi sayfaları (SSG) ve `routeRules`; sonra Firebase ile giriş, hesap, ödeme
## Açık sorular
- `.env.example` oluşturma onayı
- Site adı "elden" geçici
- Hocaya sorulacak: hedef site onayı, Firebase'li projeyi nasıl açacağı
- Ürün fotoğrafları: serbest lisanslı indirme ya da yapay zekâ üretimi (87 ilan şimdi çizimli)
- Teslim tarihi, bireysel mi grup mu
