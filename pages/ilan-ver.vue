<script setup lang="ts">
import type { Product, ProductCondition } from '~/types'

const DRAFT_KEY = 'taslak_ilanlar'

usePageSeo({
  title: 'İlan Ver (Sat)',
  description: 'Kullanmadığın eşyaları birkaç adımda ilana çıkar (simülasyon).',
})
useSeoMeta({ robots: 'noindex' })

const catalog = useCatalogStore()
const toast = useToast()

const FALLBACK_CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Eskişehir', 'Konya']

const categoryOptions = computed(() => [
  { value: '', label: 'Kategori seçin' },
  ...catalog.categories.map((c) => ({ value: c.slug, label: c.name })),
])

const cityOptions = computed(() => {
  const list = catalog.cities.length ? catalog.cities : FALLBACK_CITIES
  return [{ value: '', label: 'Şehir seçin' }, ...list.map((c) => ({ value: c, label: c }))]
})

const CONDITION_OPTIONS = [
  { value: 'sifir', label: 'Sıfır (kapalı kutu)' },
  { value: 'yeni-gibi', label: 'Yeni gibi' },
  { value: 'iyi', label: 'İyi durumda' },
  { value: 'orta', label: 'Orta (kullanım izli)' },
]

// PriceRange.vue ile aynı Türkçe fiyat kalıbı: düz sayı ya da üçerli grup, sonda kuruş olabilir
const PRICE_PATTERN = /^(\d+|\d{1,3}([.,]\d{3})+)([.,]\d{1,2})?$/

function parsePriceInput(text: string): number {
  const plain = text.replace(/\s|TL|₺/gi, '')
  if (!plain || !PRICE_PATTERN.test(plain)) return Number.NaN
  return Number(plain.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, ''))
}

const form = reactive({
  title: '',
  categorySlug: '',
  price: '',
  condition: 'yeni-gibi',
  city: '',
  district: '',
  description: '',
})
const freeShipping = ref(true)
const safePayment = ref(true)
const publishedTitle = ref('')
const savedLocally = ref(true)

const { errors, touch, validateAll, resetErrors } = useFormValidation(form, {
  title: [required('İlan başlığı gerekli.'), minLength(5, 'Başlık en az 5 karakter olmalı.')],
  categorySlug: [required('Lütfen bir kategori seçin.')],
  price: [
    required('Fiyat gerekli.'),
    (value) => {
      const n = parsePriceInput(value)
      if (Number.isNaN(n)) return 'Fiyatı 12500 ya da 12.500 gibi pozitif bir sayı olarak yaz.'
      return n >= 50 ? '' : 'Fiyat en az 50 TL olmalı.'
    },
  ],
  city: [required('Şehir seçin.')],
  district: [required('İlçe adı gerekli.'), minLength(2)],
  description: [required('İlan açıklaması gerekli.'), minLength(15, 'En az 15 karakter yazın.')],
})

const selectedCategory = computed(() =>
  catalog.categories.find((c) => c.slug === form.categorySlug),
)

const previewProduct = computed<Product>(() => {
  const parsed = parsePriceInput(form.price)
  const numericPrice = Number.isNaN(parsed) ? 0 : parsed
  const condition = isCondition(form.condition) ? (form.condition as ProductCondition) : 'yeni-gibi'
  // seed.ts ile aynı kurallar: 90.000 TL ve üstünde ödeme siteden alınmaz; taksit 1.000–4.999 arası 3, üstü 6
  const payment = safePayment.value && numericPrice < 90000 ? 'guvenli' : null
  const installments = !payment || numericPrice < 1000 ? 0 : numericPrice < 5000 ? 3 : 6
  return {
    id: 9999,
    slug: 'onizleme-9999',
    title: form.title.trim() || 'Örnek ilan başlığı',
    description: form.description.trim() || 'İlan açıklaması burada görünür.',
    categorySlug: form.categorySlug || 'telefon',
    subcategory: {
      slug: 'genel',
      name: selectedCategory.value?.name ?? 'İkinci El',
    },
    brandSlug: 'diger',
    brandName: 'Diğer',
    price: numericPrice,
    oldPrice: null,
    stock: condition === 'sifir' ? 5 : 1,
    condition,
    city: form.city || 'İstanbul',
    district: form.district.trim() || 'Kadıköy',
    images: [selectedCategory.value?.image ?? '/images/urunler/iphone-16-pro-max.webp'],
    variants: [],
    seller: { id: 's1', name: 'Senin hesabın', kind: 'bireysel', rating: 5 },
    freeShipping: freeShipping.value,
    payment,
    installments,
    featured: false,
    createdAt: new Date().toISOString(),
  }
})

function submit() {
  if (!validateAll()) return
  let ok = false
  try {
    const existing: unknown = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '[]')
    const list = Array.isArray(existing) ? existing : []
    localStorage.setItem(DRAFT_KEY, JSON.stringify([previewProduct.value, ...list].slice(0, 10)))
    ok = true
  } catch {
    ok = false
  }
  savedLocally.value = ok
  publishedTitle.value = form.title.trim()
  toast.show(
    ok
      ? 'İlan taslağın oluşturuldu (simülasyon)'
      : 'Taslak hazırlandı ama tarayıcı depolamasına yazılamadı',
    ok ? 'success' : 'info',
  )
}

function startNew() {
  form.title = ''
  form.categorySlug = ''
  form.price = ''
  form.condition = 'yeni-gibi'
  form.city = ''
  form.district = ''
  form.description = ''
  freeShipping.value = true
  safePayment.value = true
  publishedTitle.value = ''
  savedLocally.value = true
  resetErrors()
}
</script>

<template>
  <div class="sell-page">
    <BreadcrumbNav :links="[{ label: 'Ana sayfa', to: '/' }]" current="İlan Ver" />

    <header class="head">
      <SectionTitle :level="1">Hemen sat</SectionTitle>
      <p>İlan bilgilerini doldur, sağdaki canlı kartta nasıl göründüğünü anında incele.</p>
    </header>

    <StatusMessage
      v-if="publishedTitle"
      :icon="savedLocally ? 'check' : 'alert'"
      title="İlanın yayına hazır (simülasyon)"
      :text="
        savedLocally
          ? `&quot;${publishedTitle}&quot; taslağı tarayıcına kaydedildi. Eğitim projesi olduğundan herkese açık kataloğa eklenmez.`
          : `&quot;${publishedTitle}&quot; hazırlandı ancak tarayıcı depolamasına kaydedilemedi. Eğitim projesi olduğundan herkese açık kataloğa eklenmez.`
      "
    >
      <div class="done-actions">
        <BaseButton @click="startNew">Yeni ilan hazırla</BaseButton>
        <BaseButton to="/ara" variant="outline">İlanlara dön</BaseButton>
      </div>
    </StatusMessage>

    <div v-else class="grid">
      <form class="box form" novalidate @submit.prevent="submit">
        <div class="sim-note">
          <BaseIcon name="alert" :size="16" />
          <span>Bu sayfa ilan verme akışının simülasyonudur; gerçek yayın yapılmaz.</span>
        </div>

        <FormField label="İlan başlığı" for-id="sell-title" :error="errors.title" required>
          <BaseInput
            id="sell-title"
            v-model="form.title"
            label="İlan başlığı"
            placeholder="Örn. Temiz iPhone 14 Pro 256 GB"
            @blur="touch('title')"
          />
        </FormField>

        <div class="row">
          <FormField label="Kategori" for-id="sell-cat" :error="errors.categorySlug" required>
            <BaseSelect
              id="sell-cat"
              v-model="form.categorySlug"
              label="Kategori"
              :options="categoryOptions"
              class="full-select"
              @blur="touch('categorySlug')"
            />
          </FormField>

          <FormField label="Fiyat (TL)" for-id="sell-price" :error="errors.price" required>
            <BaseInput
              id="sell-price"
              v-model="form.price"
              inputmode="numeric"
              label="Fiyat"
              placeholder="12500"
              @blur="touch('price')"
            />
          </FormField>
        </div>

        <FormField label="Ürün durumu" for-id="sell-cond">
          <BaseSelect
            id="sell-cond"
            v-model="form.condition"
            label="Ürün durumu"
            :options="CONDITION_OPTIONS"
            class="full-select"
          />
        </FormField>

        <div class="row">
          <FormField label="Şehir" for-id="sell-city" :error="errors.city" required>
            <BaseSelect
              id="sell-city"
              v-model="form.city"
              label="Şehir"
              :options="cityOptions"
              class="full-select"
              @blur="touch('city')"
            />
          </FormField>

          <FormField label="İlçe" for-id="sell-district" :error="errors.district" required>
            <BaseInput
              id="sell-district"
              v-model="form.district"
              label="İlçe"
              placeholder="Beşiktaş"
              @blur="touch('district')"
            />
          </FormField>
        </div>

        <div class="toggles">
          <BaseToggle v-model="safePayment" label="Güvenli ödeme ile satılsın" />
          <BaseToggle v-model="freeShipping" label="Ücretsiz kargo sun" />
        </div>

        <FormField label="Açıklama" for-id="sell-desc" :error="errors.description" required>
          <textarea
            id="sell-desc"
            v-model="form.description"
            class="textarea"
            rows="4"
            placeholder="Ürünün durumunu, aksesuarlarını ve varsa kusurlarını dürüstçe yaz..."
            @blur="touch('description')"
          />
        </FormField>

        <BaseButton type="submit" block>İlanı yayınla (simülasyon)</BaseButton>
      </form>

      <aside class="preview-col">
        <div class="box">
          <SectionTitle :level="2">Canlı kart önizlemesi</SectionTitle>
          <p class="preview-hint">İlanın vitrinde alıcılara bu şekilde görünür:</p>
          <div class="preview-card" inert>
            <ProductCard :product="previewProduct" :favorite="false" />
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.sell-page {
  display: grid;
  gap: 20px;
}

.head {
  display: grid;
  gap: 6px;
}

.head p {
  color: var(--muted);
}

.done-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(280px, 340px);
  align-items: start;
  gap: 24px;
}

.box {
  display: grid;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.sim-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-small);
  background: var(--info-soft);
  color: var(--info);
  font-size: 13px;
}

.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form .full-select {
  width: 100%;
  border-radius: var(--radius-small);
}

.toggles {
  display: grid;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-small);
  background: var(--field);
}

.textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-small);
  background: var(--field);
  font: inherit;
  font-size: 14px;
  resize: vertical;
}

.textarea:focus {
  border-color: var(--primary);
  background: var(--surface);
  outline: none;
}

.preview-col {
  position: sticky;
  top: 90px;
}

.preview-hint {
  color: var(--muted);
  font-size: 13px;
}

.preview-card {
  pointer-events: none;
}

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: minmax(0, 1.3fr) minmax(260px, 300px);
    gap: 18px;
  }
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .preview-col {
    position: static;
  }
}

@media (max-width: 600px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
