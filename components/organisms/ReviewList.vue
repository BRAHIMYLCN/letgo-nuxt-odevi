<script setup lang="ts">
import type { Review } from '~/types'

const props = defineProps<{
  reviews: Review[]
  rating: number
  productId: number
  productSlug: string
  productTitle: string
}>()

const auth = useAuthStore()
const reviewsStore = useReviewsStore()
const ui = useUiStore()
const toast = useToast()

const FIRST = 3
const showAll = ref(false)
const starRating = ref(5)
const form = reactive({ comment: '' })

const { errors, touch, validateAll, resetErrors } = useFormValidation(form, {
  comment: [required('Yorum metni gerekli.'), minLength(10, 'En az 10 karakter yazın.')],
})

const isLoading = computed(() => reviewsStore.isLoadingProduct(props.productId))
const loadError = computed(() => reviewsStore.errorForProduct(props.productId))

onMounted(() => {
  void reviewsStore.loadForProduct(props.productId)
})

const mergedReviews = computed<Review[]>(() => {
  const userEntries: Review[] = reviewsStore.forProduct(props.productId).map((item, idx) => ({
    id: 100_000 + idx,
    productId: item.productId,
    author: item.author,
    rating: item.rating,
    comment: item.comment,
    createdAt: item.createdAt,
  }))
  return [...userEntries, ...props.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})

const averageRating = computed(() => {
  if (!mergedReviews.value.length) return props.rating
  const total = mergedReviews.value.reduce((sum, r) => sum + r.rating, 0)
  return Math.round((total / mergedReviews.value.length) * 10) / 10
})

const visible = computed(() =>
  showAll.value ? mergedReviews.value : mergedReviews.value.slice(0, FIRST),
)

async function submitReview() {
  if (!validateAll()) return
  try {
    const created = await reviewsStore.addReview({
      productId: props.productId,
      productSlug: props.productSlug,
      productTitle: props.productTitle,
      rating: starRating.value,
      comment: form.comment,
    })
    if (created) {
      form.comment = ''
      starRating.value = 5
      resetErrors()
      toast.show('Yorumun yayınlandı')
    } else {
      toast.show('Yorum yazmak için giriş yapmalısın', 'info')
    }
  } catch {
    toast.show('Yorum kaydedilemedi. Lütfen tekrar dene.', 'error')
  }
}
</script>

<template>
  <section id="yorumlar">
    <div class="head">
      <SectionTitle>Yorumlar ({{ mergedReviews.length }})</SectionTitle>
      <span v-if="mergedReviews.length">
        <StarRating :value="averageRating" /> {{ formatNumber(averageRating) }}
      </span>
    </div>

    <div v-if="auth.isAuthenticated" class="write-box">
      <SectionTitle :level="3">Değerlendirme yaz</SectionTitle>
      <form class="write-form" novalidate @submit.prevent="submitReview">
        <fieldset class="stars-picker">
          <legend class="picker-label">Puan:</legend>
          <label
            v-for="n in 5"
            :key="n"
            class="star-btn"
            :class="{ active: n <= starRating }"
          >
            <input
              v-model.number="starRating"
              type="radio"
              name="review-rating"
              :value="n"
              class="sr-only"
              :aria-label="`${n} yıldız`"
            />
            <span aria-hidden="true">★</span>
          </label>
          <span class="score">{{ starRating }}/5</span>
        </fieldset>

        <FormField label="Yorumun" for-id="rev-comment" :error="errors.comment" required>
          <textarea
            id="rev-comment"
            v-model="form.comment"
            class="textarea"
            rows="3"
            placeholder="Ürün ve satıcıyla ilgili deneyimini paylaş..."
            @blur="touch('comment')"
          />
        </FormField>

        <BaseButton type="submit" :disabled="reviewsStore.saving">
          <BaseSpinner v-if="reviewsStore.saving" size="sm" label="Kaydediliyor" />
          <span v-else>Yorumu gönder</span>
        </BaseButton>
      </form>
    </div>

    <div v-else class="guest-prompt">
      <span>Bu ilan hakkında deneyimini paylaşmak için giriş yap.</span>
      <BaseButton variant="soft" @click="ui.loginOpen = true">Yorum yazmak için giriş yap</BaseButton>
    </div>

    <div v-if="isLoading" class="loading-reviews">
      <BaseSpinner size="sm" label="Kullanıcı yorumları kontrol ediliyor" />
      <span>Kullanıcı yorumları yükleniyor...</span>
    </div>

    <div v-else-if="loadError" class="review-error" role="alert">
      <span>{{ loadError }}</span>
      <BaseButton variant="soft" @click="reviewsStore.loadForProduct(productId)">
        Tekrar dene
      </BaseButton>
    </div>

    <ReviewItem v-for="review in visible" :key="`${review.id}-${review.createdAt}`" :review="review" />
    <p v-if="!mergedReviews.length && !isLoading && !loadError" class="empty">
      Bu ilana henüz yorum yazılmamış.
    </p>
    <BaseButton v-if="mergedReviews.length > FIRST && !showAll" variant="soft" @click="showAll = true">
      Bütün yorumları göster
    </BaseButton>
  </section>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.write-box {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
  padding: 16px;
  border-radius: var(--radius-small);
  background: var(--field);
}

.write-form {
  display: grid;
  justify-items: start;
  gap: 10px;
}

.write-form :deep(.field) {
  width: 100%;
}

.stars-picker {
  display: flex;
  align-items: center;
  gap: 4px;
}

.picker-label {
  float: left;
  margin-right: 6px;
  font-size: 14px;
  font-weight: 600;
}

.star-btn {
  display: inline-grid;
  place-items: center;
  padding: 0 2px;
  border-radius: 4px;
  color: #ccc;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}

.star-btn:has(input:focus-visible) {
  outline: 2px solid var(--primary-dark);
  outline-offset: 2px;
}

.star-btn.active {
  color: #e6a800;
}

.score {
  margin-left: 6px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
}

.textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-small);
  background: var(--surface);
  font: inherit;
  font-size: 14px;
  resize: vertical;
}

.textarea:focus {
  border-color: var(--primary);
  outline: none;
}

.guest-prompt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-small);
  background: var(--field);
  color: var(--muted);
  font-size: 14px;
}

.loading-reviews,
.review-error {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-small);
  font-size: 13px;
}

.loading-reviews {
  justify-content: flex-start;
  background: var(--field);
  color: var(--muted);
}

.review-error {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.empty {
  color: var(--muted);
}

/* Sabit header başlığın üstünü kapatmasın */
#yorumlar {
  scroll-margin-top: 130px;
}
</style>
