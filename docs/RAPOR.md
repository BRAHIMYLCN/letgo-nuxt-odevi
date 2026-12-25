# Web Programlama Dönem Projesi — Kısa Rapor

**Öğrenci:** İbrahim Halil Yolaçan · **Numara:** 220101095  
**Proje:** letgo İkinci El İlan ve Alışveriş Platformu (Nuxt 3 + Express 5 + Firebase)  
**Tarih:** 25.12.2026

---

## 1. Proje Özeti ve Mimari Yaklaşım

Bu projede **letgo** platformunun ön yüzü ve veri katmanı, **Nuxt 3**, **Vue 3 (`<script setup lang="ts">`)**, **strict TypeScript**, **Pinia 3**, **Express 5** ve **Firebase (Authentication + Cloud Firestore lite)** kullanılarak sıfırdan geliştirilmiştir. Kod tabanı katı bir **Atomic Design** hiyerarşisi izler: **17 atom**, **24 molecule**, **22 organism**, **4 layout** (`default`, `checkout`, `auth`, `account`), **28 sayfa**, **7 Pinia store**, **9 composable** ve **3 route middleware** (`auth`, `guest`, `cart-not-empty`).

Veri sorumlulukları net biçimde ayrılmıştır: herkese açık katalog verisi (100 ilan, 10 kategori, 30 marka, 12 satıcı, 4 banner, 200 yorum) kendi yazdığımız **20 uçlu Express 5 API** üzerinden sunulur; kullanıcıya özel oturum, sepet, favori, adres, sipariş ve yorum verileri **Firebase Auth + 6 Firestore koleksiyonu** ve istemci tarafı Pinia store'larıyla yönetilir. `.env` dosyası boş bırakılsa dahi site çökmeden açılır ve demo test kullanıcısı (`test@letgo-odevi.local` + örnek sipariş `LTG-ORNEK-1001`) ile tüm akışlar incelenebilir. `nuxt.config.ts` içindeki `routeRules` ile **7 SSR** (katalog/ilan/satıcı), **6 SSG** (bilgilendirme sayfaları) ve **15 CSR** sayfa (**9 CSR** kural grubu: sepet, ödeme, kimlik, hesap, ilan ver, favoriler) açıkça tanımlanmıştır.

---

## 2. Karşılaşılan Teknik Zorluklar ve Çözümleri

1. **SSR Hidrasyon Uyuşmazlığı ile CSR Middleware Kilitlenmesi:**  
   Girişli kullanıcı SSR ürün sayfasını (`/urun/[slug]`) doğrudan açtığında sunucu oturumu bilmediği için istemciyle HTML farkı oluştu. Oturum okumasını her sayfada `onNuxtReady` sonrasına alınca bu kez CSR korumalı `/giris` ve `/hesabim` sayfalarında middleware (`auth.waitForReady()`) ile `onNuxtReady` birbirini bekleyerek kilitlendi. Çözüm olarak `plugins/firebase.client.ts` içinde `nuxtApp.payload.serverRendered` ayrımı yapıldı: SSR sayfalarında oturum ilk çizimden sonra, CSR sayfalarında ise anında okunuyor.

2. **Firebase Eşitleme Yarışları, Hesap İzolasyonu ve Sepet Katlanması:**  
   İlk Firebase uygulamasında oturum açılır açılmaz `ready = true` olması nedeniyle `/hesabim` yenilendiğinde kullanıcı `/giris`'e geri atılıyordu; ayrıca yerel sepet ile uzak sepetin her yenilemede toplanması stok sınırına kadar adetleri artırıyor, `register()` sırasında `onAuthStateChanged` dinleyicisi gerçek kullanıcı adını e-posta önekiyle ezebiliyordu. Çözüm için sahip anahtarları (`sepet_sahibi`, `favoriler_sahibi`, `odeme_sahibi`), `sessionEpoch` nesil sayacı, `registering` kilidi, `waitForUserHydration` beklemesi ve sıralı Firestore yazma kuyrukları eklendi; `firestore.rules` alan/tip/değişmez alan denetimleriyle sıkılaştırıldı.

3. **Windows Ortamında Statik Üretim (`nuxt generate`) ve Uzun Yollar:**  
   `nuxt generate` çalıştırılırken `?sayfa=2` gibi sorgulu adreslerin aynı önbellek dosyasına eşzamanlı yazmaya çalışması Windows'ta `EPERM` hatasına yol açtı. `nitro.prerender.ignore` kuralıyla sorgulu yollar statik önbellekten hariç tutulup **341 rotanın** hatasız üretilmesi sağlandı; git için `core.longpaths true` etkinleştirildi.

4. **Varyant Bazlı Stok ve Arayüz Detayları:**  
   Aynı ilanın farklı varyantları sepete eklendiğinde stok sınırının aşılabilmesi `stores/cart.ts` içinde ürün bazlı toplam adet (`quantityOfProduct`) hesabıyla giderildi. Tarayıcı kontrollerinde yakalanan `ProductCard` taksit rozeti sınıf çakışması (`.info` → `.card-body`), Chromium'da `<select>` üzerinde görünen çift ok (`::picker-icon { display: none; }`) ve 375px/600px dar ekran üst çubuk taşmaları giderildi.

---

## 3. Yapay Zekânın Katkısı

Geliştirme sürecinde kodlama ajanları (`AGENTS.md` kural setiyle sınırlı biçimde) şu alanlarda ciddi hız ve düzen sağladı:
- **Katmanlı iskelet ve tip güvenliği:** 17 atom, 24 molecule, 22 organism, 28 sayfa, 7 store ve Express 5 API uçlarının tamamı strict TypeScript altında tutarlı adlandırmayla oluşturuldu; tüm istem ve çıktılar [`AI-LOG.md`](../AI-LOG.md) dosyasına kaydedildi.
- **Zengin örnek veri:** 100 ürün, 200 yorum, filtre facet mantığı ve serbest lisanslı 87 WebP fotoğrafın kaynak tablosu (`docs/FOTOGRAFLAR.md`) hızlıca hazırlandı.
- **Bağımsız çapraz denetim:** Aşama 3 ve Aşama 4 sonrasında proje iki farklı modele (Claude Opus ve Codex) birbirinin cevabını görmeden denetletildi; bu yaklaşım özellikle gerçek Firebase oturum yarışı, sepet katlanması, varyant stok aşımı ve `firestore.rules` açıklarını erken aşamada yakaladı.

---

## 4. Yapay Zekânın Yetersiz Kaldığı Noktalar

- **Görsel doğruluk ve gerçek siteye benzerlik:** İlk arayüz çıktıları teknik olarak çalışsa da letgo'nun güncel ürün sayfası, filtre kutuları ve üst çubuk oranlarından uzak kaldı; ekran görüntüsü incelemesi ve canlı tarayıcı denetimi yapılmadan `.info` CSS çakışması, çift `<select>` oku, 375px şehir seçicisi kırılması ve çıkış sonrası formda kalan eski profil verisi fark edilemedi.
- **Asenkron durum ve kenar senaryolar:** İlk yazılan Firebase eklentisi demo modunda sorunsuz görünmesine rağmen gerçek bulut senaryosundaki `ready` yarışı, A→B kullanıcı geçişinde veri sızıntısı ve başarısız Firestore yazmalarının sessizce yutulması gibi hataları barındırdı; bu açıklar ancak hedefli statik denetim ve kod incelemesiyle çözüldü.
- **Ortam güvenliği ve sözlü hâkimiyet:** `.env` gizli yapılandırması, gerçek Firebase projesinin açılması, görsellerin gözle seçilip lisanslanması ve mimarinin savunulması doğrudan öğrenci denetimi gerektirdi.

---

## 5. Sonuç

Proje tüm asgari gereksinimleri ve hedef site akışlarını karşılayarak `npm run typecheck`, `server-api` TypeScript kontrolü, `npm run build`, `npm run generate` (341 rota) ve temiz klasör kurulum provasından sıfır hatayla geçmiştir.
