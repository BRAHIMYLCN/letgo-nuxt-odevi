<script setup lang="ts">
definePageMeta({ layout: 'account', middleware: 'auth' })

const { auth, updateProfile, retrySync } = useAuth()
const checkout = useCheckoutStore()
const favorites = useFavoritesStore()
const reviews = useReviewsStore()
const catalog = useCatalogStore()

usePageSeo({
  title: 'Profilim · Hesabım',
  description: 'Profil bilgilerini ve hesap özetini görüntüle veya güncelle.',
})
useSeoMeta({ robots: 'noindex' })

const FALLBACK_CITIES = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Eskişehir', 'Konya']
const cityOptions = computed(() => {
  const list = catalog.cities.length ? catalog.cities : FALLBACK_CITIES
  return [{ value: '', label: 'Şehir seçin' }, ...list.map((name) => ({ value: name, label: name }))]
})

const form = reactive({
  displayName: '',
  phone: '',
  city: '',
})

watch(
  () => auth.user,
  (user) => {
    if (!user) {
      form.displayName = ''
      form.phone = ''
      form.city = ''
      return
    }
    form.displayName = user.displayName
    form.phone = user.phone
    form.city = user.city
  },
  { immediate: true },
)

const { errors, touch, validateAll } = useFormValidation(form, {
  displayName: [required('Ad ve soyad gerekli.'), fullNameRule()],
  phone: [
    (value) => (!value.trim() ? '' : phoneRule()(value)),
  ],
})

const stats = computed(() => [
  { label: 'Siparişlerim', value: checkout.orders.length, to: '/hesabim/siparisler' },
  { label: 'Adreslerim', value: checkout.addresses.length, to: '/hesabim/adresler' },
  { label: 'Favorilerim', value: favorites.ids.length, to: '/favoriler' },
  { label: 'Yorumlarım', value: reviews.userReviews.length, to: '/hesabim/yorumlar' },
])

onMounted(() => {
  checkout.hydrateFromStorage()
  if (auth.user) void reviews.loadForUser(auth.user.uid)
})

async function submit() {
  if (!validateAll()) return
  await updateProfile({
    displayName: form.displayName,
    phone: form.phone,
    city: form.city,
  })
}
</script>

<template>
  <div class="account-page">
    <header class="head">
      <SectionTitle :level="1">Profilim</SectionTitle>
      <p>Hesap özetini gör ve iletişim bilgilerini güncel tut.</p>
    </header>

    <div v-if="auth.hydrating" class="loading">
      <BaseSpinner size="lg" label="Hesap bilgileri yükleniyor" />
    </div>

    <StatusMessage
      v-else-if="auth.syncError"
      icon="alert"
      title="Hesap bilgileri yüklenemedi"
      :text="auth.syncError"
    >
      <BaseButton variant="soft" @click="retrySync()">Tekrar dene</BaseButton>
    </StatusMessage>

    <template v-else>
      <div class="stats">
        <NuxtLink v-for="stat in stats" :key="stat.to" :to="stat.to" class="stat-card">
          <strong>{{ stat.value }}</strong>
          <span>{{ stat.label }}</span>
        </NuxtLink>
      </div>

      <section class="box">
        <SectionTitle :level="2">Kişisel bilgiler</SectionTitle>

        <form class="form" novalidate @submit.prevent="submit">
          <div class="row">
            <FormField label="Ad soyad" for-id="pf-name" :error="errors.displayName" required>
              <BaseInput
                id="pf-name"
                v-model="form.displayName"
                label="Ad soyad"
                placeholder="Adın ve soyadın"
                @blur="touch('displayName')"
              />
            </FormField>

            <FormField label="E-posta" for-id="pf-email" hint="E-posta adresi değiştirilemez">
              <input
                id="pf-email"
                type="email"
                class="readonly-input"
                :value="auth.user?.email ?? ''"
                disabled
              />
            </FormField>
          </div>

          <div class="row">
            <FormField label="Telefon" for-id="pf-phone" :error="errors.phone">
              <BaseInput
                id="pf-phone"
                v-model="form.phone"
                type="tel"
                inputmode="tel"
                label="Telefon"
                placeholder="05XX XXX XX XX"
                @blur="touch('phone')"
              />
            </FormField>

            <FormField label="Şehir" for-id="pf-city">
              <BaseSelect
                id="pf-city"
                v-model="form.city"
                label="Şehir"
                :options="cityOptions"
                class="full-select"
              />
            </FormField>
          </div>

          <div class="actions">
            <BaseButton type="submit" :disabled="auth.loading">
              <BaseSpinner v-if="auth.loading" size="sm" label="Kaydediliyor" />
              <span v-else>Değişiklikleri kaydet</span>
            </BaseButton>
          </div>
        </form>
      </section>
    </template>
  </div>
</template>

<style scoped>
.account-page {
  display: grid;
  gap: 20px;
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

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.stat-card {
  display: grid;
  gap: 4px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  transition: border-color 0.15s, box-shadow 0.15s;
}

.stat-card:hover {
  border-color: var(--primary);
  box-shadow: var(--shadow);
}

.stat-card strong {
  color: var(--primary-dark);
  font-size: 26px;
  line-height: 1.1;
}

.stat-card span {
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
}

.box {
  display: grid;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.form {
  display: grid;
  gap: 14px;
}

.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.readonly-input {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--field);
  color: var(--muted);
  font-size: 14px;
}

.form .full-select {
  width: 100%;
  border-radius: var(--radius-small);
}

.actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 1200px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
