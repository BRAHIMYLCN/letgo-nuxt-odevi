# letgo — Nuxt 3 ile yeniden yapım

letgo'nun (ikinci el ilan sitesi) ön yüzünün Nuxt 3 ile yeniden yapımı. Web Programlama dönem ödevi.

**Neden letgo?** Kategori, arama, filtre, ürün ve satıcı sayfaları ödevin istediği yapıya uyuyor. Daha önce aynı sitenin tasarımı üzerinde çalışılmıştı; o tasarım temel alındı, kod baştan yazıldı. Bu bir ders ödevidir, letgo ile bağı yoktur: logo dosyası, metinler ve kod siteden alınmadı. Site adı `utils/site.ts` içinde tek satırdır; internette yayınlanırsa değiştirilir.

**Sepet:** letgo'da kurumsal satıcıların ilanlarında "Hemen Al" düğmesi, mobil üst çubukta da sepet simgesi var. Bizim sepet ve ödeme akışımız bunu örnek alacak (henüz yok).

## Kurulum
Node.js 22.12 ya da üstü gerekir.

```
npm install
npm run api
```

Ayrı bir terminalde:

```
npm run dev
```

Site http://localhost:3000, API http://localhost:3001/api adresinde açılır. İkisi birlikte çalışmalıdır.

| Komut | İş |
| --- | --- |
| `npm run typecheck` | Tip denetimi |
| `npm run build` | Üretim sürümü |
| `npm run generate` | Statik üretim (API açık olmalı) |
| `npm run seed` | Örnek veriyi yeniden üretir; ardından API yeniden başlatılır |

API adresi `NUXT_PUBLIC_API_BASE`, API portu `API_PORT` ortam değişkeniyle değişir.

## Klasör yapısı
| Klasör | İçinde ne var |
| --- | --- |
| `components/atoms` | En küçük parçalar: düğme, girdi, fiyat, simge. Store ve API bilmez |
| `components/molecules` | Atomlardan oluşan parçalar: ilan kartı, arama kutusu. Yalnız prop alır, emit eder |
| `components/organisms` | Sayfa bölümleri: header, filtre paneli, liste. Store ve composable kullanabilir |
| `layouts` | Sayfa yerleşimi, veri içermez |
| `pages` | Veriyi `useAsyncData` ile çeker, organism'lere dağıtır |
| `stores` | Pinia: `catalog` (kategori, kampanya, şehir), `favorites` (beğenilenler), `ui` (açık pencereler ve bildirimler) |
| `composables` | `useApi`, `useProducts`, `useDebounce`, `usePageSeo`, `useFavorites`, `useToast` |
| `types` | Bütün TypeScript tipleri |
| `utils` | Fiyat ve tarih yazımı, etiketler, adres çubuğu sorgusu |
| `server-api` | Express sunucusu ve JSON verisi |

Bağımlılık tek yönlüdür: atom → molecule → organism → page.

## Sayfalar ve render yöntemi
| Sayfa | Adres | Yöntem | Neden |
| --- | --- | --- | --- |
| Ana sayfa | `/` | SSR | Öne çıkan ilanlar değişir, arama motoru görmeli |
| Arama | `/ara` | SSR | Sonuç adresteki filtreye göre her istekte değişir |
| Kategori | `/kategori/[slug]` | SSR | Arama motorundan en çok girilen sayfa türü |
| Marka | `/marka/[slug]` | SSR | Kategori ile aynı |
| Kampanya | `/kampanya/[slug]` | SSR | Kampanya ilanları değişir |
| Ürün | `/urun/[slug]` | SSR | Paylaşım başlığı ve görseli sunucudan gelmeli |
| Favorilerim | `/favoriler` | CSR | Liste tarayıcıda durur, sunucu bilmez |

404 ve genel hata ekranı `error.vue` dosyasındadır. Bilgi sayfaları SSG, hesap ve sepet sayfaları CSR olacak.

## API
Başarılı yanıt `data` alanında, hata tek biçimde döner: 400 geçersiz istek, 404 bulunamadı, 500 sunucu hatası.

| Uç | İş |
| --- | --- |
| `GET /api/health` | Sunucu ayakta mı |
| `GET /api/products` | Filtre, sıralama, sayfalama |
| `GET /api/products/facets` | Filtre seçenekleri ve ilan sayıları |
| `GET /api/products/featured` | Öne çıkanlar |
| `GET /api/products/:slug` | Ürün ve satıcısı |
| `GET /api/products/:slug/similar` | Benzer ilanlar |
| `GET /api/products/:slug/reviews` | Yorumlar |
| `GET /api/search` | Arama; filtre, sıralama ve sayfalama da çalışır |
| `GET /api/search/suggestions` | Arama önerileri |
| `GET /api/categories`, `/:slug` | Kategoriler |
| `GET /api/brands`, `/:slug` | Markalar |
| `GET /api/campaigns`, `/:slug` | Kampanyalar |
| `GET /api/sellers/:id` | Satıcı |
| `GET /api/cities` | Şehirler |

Veri: 100 ilan, 10 kategori, 30 marka, 12 satıcı, 200 yorum. Hepsi örnektir, siteden bot ile çekilmemiştir.

## Bilinen eksikler
- Sepet, ödeme, sipariş, giriş, hesap ve bilgi sayfaları henüz yok. Çalışmayan düğme koymamak için "Sepete ekle" ve "Giriş yap" da eklenmedi.
- Firebase bağlı değil.
- İlanların çoğunda (100'ün 87'si) fotoğraf yerine ürün tipine uygun çizim var.
- Otomatik test yok.
