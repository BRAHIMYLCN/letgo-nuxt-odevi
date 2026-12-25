# Yapay zekâ kullanım kaydı

Her kayıtta araç, istek, çıkan sonucun değerlendirmesi ve düzeltmeler yazılır.
"Öğrencinin düzeltmesi" satırlarını yalnız öğrenci doldurur.

## 1 · 2026-12-25 · Ödevi ve eski projeyi inceleme
- **Araç:** Claude Code (Opus 5.6)
- **İstek:** Hocanın mesajını ve ödev belgesini anla; eski letgo projemi incele, neyi eksik neyi değil söyle.
- **Değerlendirme:** Eski proje derleniyor ama Vue + Options API, veri bileşenlerin içinde, mobil düzen yok. Tasarımı kullanılabilir, kodu taşınamaz.
- **Karar:** Temiz Nuxt 3 projesi açmak (öğrenci seçti).
- **Öğrencinin düzeltmesi:** —

## 2 · 2026-12-25 · Proje iskeleti
- **Araç:** Claude Code (Opus 5.6)
- **İstek:** Yeni Nuxt 3 projesi aç, eski tasarımı taşı, eski repoya dokunma.
- **Değerlendirme:** Pinia ve TypeScript'in en yeni ana sürümleri Nuxt 3 ile uyuşmuyordu; uyumlu sürümler seçildi. Boş iskelet `build` ve `typecheck`'ten geçti.
- **Öğrencinin düzeltmesi:** —

## 3 · 2026-12-25 · Örnek veri ve görseller
- **Araç:** Claude Code (Opus 5.6)
- **İstek:** 100 ilan, 10 kategori, en az 8 marka; görseller ürüne uysun.
- **Değerlendirme:** Fotoğraf az olduğu için kalan ilanlara çizim üretildi. Bütün görsel yolları script ile kontrol edildi, eksik yok.
- **Öğrencinin düzeltmesi:** —

## 4 · 2026-12-25 · Express API
- **Araç:** Claude Code (Opus 5.6)
- **İstek:** Filtre, sıralama ve sayfalama yapan, tutarlı hata dönen Express sunucusu.
- **Değerlendirme:** Denemede "ışık" araması bisiklet ilanlarını getirdi (b-ısık-let). Arama, kelime başından eşleşecek şekilde değiştirildi.
- **Öğrencinin düzeltmesi:** —
