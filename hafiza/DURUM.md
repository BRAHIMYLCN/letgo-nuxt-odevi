# Durum — letgo (son güncelleme: 2026-12-25)
## Neredeyiz
**İş durduruldu, başka bir ajan devralacak. Önce `hafiza/DEVIR.md`'yi oku.**
Gezinme tarafı ve favoriler çalışıyor; üst çubuk, kategori satırı, ilan kartı ve ana sayfa bugünkü letgo'ya yaklaştırıldı. Dal `feat/arayuz`; `main` ilk aşamada, push yok. Teslim çok yakın: önce zorunlu eksikler, ince tasarım sona.

| Asgari | Var | Gereken |
| --- | --- | --- |
| Sayfa | 7 | 15 (zorunlu listede 24) |
| Layout | 1 | 4 |
| Atom / molecule / organism | 14 / 20 / 14 | 15 / 12 / 8 |
| Store | 3 | 5 (cart, auth eksik) |
| Composable | 6 | 6 (belgede adı geçen useAuth, useCart, useFormValidation eksik) |
| Middleware | 0 | 3 |
| Express ucu | 19 | 12 |
| Firestore koleksiyonu | 0 | 4 |
| SSR / SSG / CSR | 6 / 0 / 1 | 6 / 4 / 2 |
Ayrıntılı liste: `hafiza/KONTROL-LISTESI.md`. Ödev belgesinin tamamı: `hafiza/ODEV-METNI.txt`.
## Son yapılan
- 2026-12-25 Site adı letgo oldu, resim kuralı hocanın mesajına göre düzeltildi (`e5d4216`)
- 2026-12-25 Favoriler, bildirim kutusu, yeni üst çubuk, ilan kartı, kategori şeridi, Plus satırı
- 2026-12-25 Codex ve Antigravity ilk incelemesi; doğrulanan hatalar düzeltildi (AI-LOG 10 ve 11)
## Sıradaki
1. Sepet: `stock` alanı, store, mini sepet, `/sepet`, "Sepete ekle"; aynı işte mobil üst çubuktaki kalp kayması
2. Ödeme adımları, bilgi sayfaları (SSG), sonra Firebase ile giriş ve hesap
3. Fotoğraflar, filtre paneli, ürün ve satıcı sayfası; en sonda denetim ve belgeler
## Açık sorular
- Yolo: Firebase projesi ve değerleri, `.env.example` onayı, GitHub'a push onayı
- Hocaya: hedef site onayı, Firebase'li projeyi nasıl açacağı, kesin teslim tarihi
