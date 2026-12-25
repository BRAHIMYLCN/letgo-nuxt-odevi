# letgo — ikinci el ilan sitesi (Web Programlama dönem ödevi)

letgo'nun ön yüzünün Nuxt 3 ile yeniden yapımı. Logo dosyası ve metinler kopyalanmaz; site adı `utils/site.ts` içindedir ve yayınlanırsa değiştirilir. Fotoğraflar serbest lisanslıdır, kaynakları `docs/FOTOGRAFLAR.md`.

## Komutlar
- `npm install` → `npm run api` (3001) ve ayrı terminalde `npm run dev` (3000)
- `npm run seed` örnek veriyi yeniden üretir · `npm run typecheck` · `npm run build`
- `npm run generate` sırasında API açık olmalı

## Yığın
Nuxt 3, Vue 3 `<script setup lang="ts">`, strict TypeScript, Pinia 3, Express 5 + JSON dosyaları, Firebase (sonraki aşama), düz CSS (scoped + `assets/css/main.css` değişkenleri).

## Katman kuralları (bağımlılık yalnız yukarı doğru)
| Katman | Yer | Kural |
| --- | --- | --- |
| Atom | `components/atoms` | Store ve API yok, başka bileşenimizi kullanmaz (`NuxtLink` hariç) |
| Molecule | `components/molecules` | Atomlardan oluşur, yalnız prop alır ve emit eder |
| Organism | `components/organisms` | Store ve composable kullanabilir |
| Template | `layouts` | Yalnız yerleşim, veri yok |
| Page | `pages` | Veriyi `useAsyncData` ile çeker, organism'lere dağıtır |

## Kurallar
- Bütün tipler `types/` içinde.
- Dosya adı = bileşen adı. Bileşen ve değişken adları İngilizce; rotalar, filtre adları ve yorumlar Türkçe.
- Filtre, sıralama ve sayfa numarası adres çubuğunda durur (`utils/productQuery.ts`), store'da değil.
- Her liste yükleniyor, hata ve boş durumunu gösterir. Ek veri (yorum, benzer ilan) gelmezse sayfanın gerisi açık kalır.
- Renk ve ölçü için `main.css` değişkenleri. Kırılımlar: 600px, 900px, 1200px.
- Tarih ve fiyat `utils/format.ts` ile yazılır (saat dilimi sabit, hidrasyon farkı olmaz).
- Küçük ve anlamlı commit; push onay ister. Yapay zekâ kullanımı `AI-LOG.md`'ye yazılır.
- `git config core.longpaths true` (Windows'ta uzun yol için).

## Yapılmaması gerekenler
- Options API, açık `any`, `json-server` gibi hazır API aracı.
- Atomda store ya da API; molecule'de store; layout'ta veri; alt katmandan üst katmanı çağırmak.
- Siteden bot ya da scraping ile veri çekmek; logo, metin ve kod kopyalamak.
- Gizli anahtarı koda, repoya ya da yapay zekâ ajanına vermek.
- Filtreyi store'da tutmak, çalışmayan link ya da düğme koymak.
- `AI-LOG.md`'deki "Öğrencinin düzeltmesi" satırını öğrenci yerine doldurmak.

Hocanın istekleri `hafiza/KONTROL-LISTESI.md`, letgo'nun bugünkü görünümü `hafiza/HEDEF-SITE.md`.
Kararlar `hafiza/KARARLAR.md`, tuzaklar `hafiza/CIKARIMLAR.md`; gerekince aranır.
Aşama 1–4 (28 sayfa, 4 layout, 3 middleware, 7 store, 17 atom, 24 molecule, 22 organism, 20 API ucu, 6 Firestore koleksiyonu, `.env.example`, `firestore.rules`, 100/100 WebP fotoğraf) tamamlandı; sırada Aşama 5 (son denetim, rapor, video metni, temizlik, `main` birleştirmesi ve UBS paketi) var (2026-12-25). Güncel durum beyinde: `beyin_not.py oku web-odevi Durum`.
