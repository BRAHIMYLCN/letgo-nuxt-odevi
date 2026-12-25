<script setup lang="ts">
import type { UserReview } from '~/types'

definePageMeta({ layout: 'account', middleware: 'auth' })

const auth = useAuthStore()
const reviews = useReviewsStore()
const toast = useToast()

usePageSeo({
  title: 'Yorumlarım · Hesabım',
  description: 'Ürünlere yazdığın değerlendirmeleri görüntüle veya sil.',
})
useSeoMeta({ robots: 'noindex' })

onMounted(() => {
  if (auth.user) void reviews.loadForUser(auth.user.uid)
})

async function handleDelete(review: UserReview) {
  try {
    await reviews.removeReview(review)
    toast.show('Yorumun silindi', 'info')
  } catch {
    toast.show('Yorum silinemedi. Lütfen tekrar dene.', 'error')
  }
}

function retryLoad() {
  if (auth.user) void reviews.loadForUser(auth.user.uid)
}
</script>

<template>
  <div class="reviews-page">
    <header class="head">
      <SectionTitle :level="1">Yorumlarım</SectionTitle>
      <p>İlanlara yazdığın tüm değerlendirmeler burada listelenir.</p>
    </header>

    <div v-if="reviews.loadingUser" class="loading">
      <BaseSpinner size="lg" label="Yorumlar yükleniyor" />
    </div>

    <StatusMessage
      v-else-if="reviews.userError"
      icon="alert"
      title="Yorumlar yüklenemedi"
      :text="reviews.userError"
    >
      <BaseButton variant="soft" @click="retryLoad">Tekrar dene</BaseButton>
    </StatusMessage>

    <StatusMessage
      v-else-if="!reviews.userReviews.length"
      icon="edit"
      title="Henüz yorum yazmadın"
      text="İncelediğin bir ürünün sayfasından puan ve yorum bırakabilirsin."
    >
      <BaseButton to="/ara">İlanlara göz at</BaseButton>
    </StatusMessage>

    <ul v-else class="list">
      <li v-for="review in reviews.userReviews" :key="review.id" class="card">
        <div class="top">
          <NuxtLink :to="`/urun/${review.productSlug}#yorumlar`" class="product-link">
            {{ review.productTitle }}
          </NuxtLink>
          <span class="date">{{ formatDate(review.createdAt) }}</span>
        </div>
        <StarRating :value="review.rating" />
        <p class="comment">{{ review.comment }}</p>
        <div class="actions">
          <button type="button" class="delete-btn" @click="handleDelete(review)">
            <BaseIcon name="trash" :size="15" /> Yorumu sil
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.reviews-page {
  display: grid;
  gap: 18px;
}

.head {
  display: grid;
  gap: 4px;
}

.head p {
  color: var(--muted);
  font-size: 14px;
}

.loading {
  display: grid;
  place-items: center;
  padding: 48px 0;
}

.list {
  display: grid;
  gap: 12px;
}

.card {
  display: grid;
  gap: 8px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.product-link {
  color: var(--primary-dark);
  font-size: 15px;
  font-weight: 700;
}

.product-link:hover {
  text-decoration: underline;
}

.date {
  color: var(--muted);
  font-size: 13px;
}

.comment {
  font-size: 14px;
  line-height: 1.55;
}

.actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
}

.delete-btn:hover {
  color: var(--primary-dark);
}
</style>
