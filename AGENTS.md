# elden — ikinci el ilan sitesi (Web Programlama dönem ödevi)

letgo'nun ön yüzünün Nuxt 3 ile yeniden yapımı. Logo, metin ve slider görselleri kopyalanmaz; marka adı bizimdir (`utils/site.ts`).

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
- Options API ve açık `any` yasak. Ortak tipler `types/` içinde.
- Dosya adı = bileşen adı. Bileşen ve değişken adları İngilizce; rotalar, filtre adları ve yorumlar Türkçe.
- Filtre, sıralama ve sayfa numarası adres çubuğunda durur (`utils/productQuery.ts`), store'da değil.
- Her liste yükleniyor, hata ve boş durumunu gösterir. Çalışmayan link ya da düğme konmaz.
- Renk ve ölçü için `main.css` değişkenleri. Kırılımlar: 600px, 900px.
- Tarih ve fiyat `utils/format.ts` ile yazılır (saat dilimi sabit, hidrasyon farkı olmaz).
- Siteden bot ya da scraping ile veri çekilmez. `json-server` gibi hazır araç kullanılmaz.
- Gizli anahtar koda, repoya ve yapay zekâ ajanına verilmez.
- Küçük ve anlamlı commit; push onay ister. Yapay zekâ kullanımı `AI-LOG.md`'ye yazılır.
- `git config core.longpaths true` (Windows'ta uzun yol için).

Kararlar `hafiza/KARARLAR.md`, tuzaklar `hafiza/CIKARIMLAR.md`; gerekince aranır.
