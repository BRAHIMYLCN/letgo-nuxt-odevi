<script setup lang="ts">
import type { Address } from '~/types'

definePageMeta({ layout: 'account', middleware: 'auth' })

const { auth, retrySync } = useAuth()
const checkout = useCheckoutStore()
const toast = useToast()
const syncBlocked = computed(() => auth.hydrating || Boolean(auth.syncError))

usePageSeo({
  title: 'Adreslerim · Hesabım',
  description: 'Kayıtlı teslimat adreslerini yönet, düzenle veya yeni adres ekle.',
})
useSeoMeta({ robots: 'noindex' })

const modalOpen = ref(false)
const editing = ref<Address | null>(null)

onMounted(() => {
  checkout.hydrateFromStorage()
})

function openCreate() {
  if (syncBlocked.value) return
  editing.value = null
  modalOpen.value = true
}

function openEdit(address: Address) {
  if (syncBlocked.value) return
  editing.value = address
  modalOpen.value = true
}

function makeDefault(address: Address) {
  if (syncBlocked.value) return
  checkout.setDefaultAddress(address.id)
  toast.show(`"${address.title}" varsayılan adres yapıldı`)
}

function removeAddress(address: Address) {
  if (syncBlocked.value) return
  checkout.deleteAddress(address.id)
  toast.show(`"${address.title}" adresi silindi`, 'info')
}
</script>

<template>
  <div class="addresses-page">
    <header class="head">
      <div>
        <SectionTitle :level="1">Adreslerim</SectionTitle>
        <p>Ödeme adımlarında hızlı seçim yapmak için adreslerini yönet.</p>
      </div>
      <BaseButton :disabled="syncBlocked" @click="openCreate">
        <BaseIcon name="plus" :size="16" /> Yeni adres ekle
      </BaseButton>
    </header>

    <div v-if="auth.hydrating" class="loading">
      <BaseSpinner size="lg" label="Adresler yükleniyor" />
    </div>

    <StatusMessage
      v-else-if="auth.syncError"
      icon="alert"
      title="Adresler yüklenemedi"
      :text="auth.syncError"
    >
      <BaseButton variant="soft" @click="retrySync()">Tekrar dene</BaseButton>
    </StatusMessage>

    <StatusMessage
      v-else-if="!checkout.addresses.length"
      icon="pin"
      title="Kayıtlı adresin yok"
      text="Hızlı alışveriş için teslimat adresini şimdi ekleyebilirsin."
    >
      <BaseButton @click="openCreate">
        <BaseIcon name="plus" :size="16" /> İlk adresini ekle
      </BaseButton>
    </StatusMessage>

    <ul v-else class="grid">
      <li v-for="address in checkout.addresses" :key="address.id" class="card">
        <div class="top">
          <SectionTitle :level="3">{{ address.title }}</SectionTitle>
          <BaseBadge v-if="address.isDefault" tone="success">Varsayılan</BaseBadge>
        </div>
        <p class="name">{{ address.fullName }} · {{ address.phone }}</p>
        <p class="detail">
          {{ address.detail }} — {{ address.district }} / {{ address.city }}
          <template v-if="address.postalCode"> ({{ address.postalCode }})</template>
        </p>

        <div class="actions">
          <button
            v-if="!address.isDefault"
            type="button"
            class="text-btn primary"
            @click="makeDefault(address)"
          >
            Varsayılan yap
          </button>
          <button type="button" class="text-btn" @click="openEdit(address)">
            <BaseIcon name="edit" :size="15" /> Düzenle
          </button>
          <button type="button" class="text-btn danger" @click="removeAddress(address)">
            <BaseIcon name="trash" :size="15" /> Sil
          </button>
        </div>
      </li>
    </ul>

    <AddressModal v-model="modalOpen" :address="editing" />
  </div>
</template>

<style scoped>
.addresses-page {
  display: grid;
  gap: 18px;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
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

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.card {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.name {
  font-size: 14px;
  font-weight: 600;
}

.detail {
  color: var(--muted);
  font-size: 14px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.text-btn {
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

.text-btn.primary {
  color: var(--primary-dark);
}

.text-btn.danger:hover {
  color: var(--primary-dark);
}

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
