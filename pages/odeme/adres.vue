<script setup lang="ts">
import type { Address } from '~/types'

definePageMeta({ layout: 'checkout', middleware: 'cart-not-empty' })

const { auth, retrySync } = useAuth()
const checkout = useCheckoutStore()
const toast = useToast()
const syncBlocked = computed(() => auth.hydrating || Boolean(auth.syncError))

usePageSeo({
  title: 'Teslimat adresi · Ödeme',
  description: 'Siparişinin gönderileceği teslimat adresini seç veya yeni adres ekle.',
})
useSeoMeta({ robots: 'noindex' })

const modalOpen = ref(false)
const editing = ref<Address | null>(null)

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

function removeAddress(address: Address) {
  if (syncBlocked.value) return
  checkout.deleteAddress(address.id)
  toast.show(`"${address.title}" adresi silindi`, 'info')
}

function goNext() {
  if (syncBlocked.value) return
  if (!checkout.selectedAddress) {
    toast.show('Devam etmek için bir teslimat adresi eklemelisin', 'info')
    return
  }
  return navigateTo('/odeme/kargo')
}
</script>

<template>
  <div class="checkout-page">
    <div class="main-col">
      <div class="head">
        <SectionTitle :level="1">Teslimat adresi</SectionTitle>
        <BaseButton variant="soft" :disabled="syncBlocked" @click="openCreate">
          <BaseIcon name="plus" :size="16" /> Yeni adres ekle
        </BaseButton>
      </div>

      <div v-if="auth.hydrating" class="loading">
        <BaseSpinner size="lg" label="Adresler yükleniyor" />
      </div>

      <StatusMessage
        v-else-if="auth.syncError"
        icon="alert"
        title="Kayıtlı adresler yüklenemedi"
        :text="auth.syncError"
      >
        <BaseButton variant="soft" @click="retrySync()">Tekrar dene</BaseButton>
      </StatusMessage>

      <StatusMessage
        v-else-if="!checkout.addresses.length"
        icon="pin"
        title="Henüz kayıtlı adresin yok"
        text="Teslimat için bir adres ekleyerek ödeme adımlarına devam edebilirsin."
      >
        <BaseButton @click="openCreate">
          <BaseIcon name="plus" :size="16" /> İlk adresini ekle
        </BaseButton>
      </StatusMessage>

      <ul v-else class="address-list">
        <li v-for="address in checkout.addresses" :key="address.id" class="address-card-wrap">
          <div
            class="address-card"
            :class="{ selected: checkout.selectedAddress?.id === address.id }"
          >
            <BaseRadio
              v-model="checkout.selectedAddressId"
              name="teslimat-adresi"
              :value="address.id"
              :label="address.title"
              :description="`${address.fullName} · ${address.phone}`"
              :extra="address.isDefault ? 'Varsayılan' : ''"
              class="radio-reset"
            />
            <p class="address-detail">
              {{ address.detail }} — {{ address.district }} / {{ address.city }}
              <template v-if="address.postalCode"> ({{ address.postalCode }})</template>
            </p>
            <div class="card-actions">
              <button type="button" class="text-btn" @click="openEdit(address)">
                <BaseIcon name="edit" :size="15" /> Düzenle
              </button>
              <button type="button" class="text-btn danger" @click="removeAddress(address)">
                <BaseIcon name="trash" :size="15" /> Sil
              </button>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <div class="side-col">
      <CheckoutSummary show-items>
        <BaseButton block :disabled="syncBlocked || !checkout.selectedAddress" @click="goNext">
          Kargo seçimine geç
        </BaseButton>
        <BaseButton to="/sepet" variant="outline" block>Sepete dön</BaseButton>
      </CheckoutSummary>
    </div>

    <AddressModal v-model="modalOpen" :address="editing" />
  </div>
</template>

<style scoped>
.checkout-page {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(290px, 1fr);
  align-items: start;
  gap: 24px;
}

.main-col {
  display: grid;
  gap: 16px;
  min-width: 0;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.loading {
  display: grid;
  place-items: center;
  padding: 48px 0;
}

.address-list {
  display: grid;
  gap: 12px;
}

.address-card {
  display: grid;
  gap: 8px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.address-card.selected {
  border-color: var(--primary);
  background: var(--primary-soft);
}

.address-card .radio-reset {
  padding: 0;
  border: 0;
  background: transparent;
}

.address-detail {
  padding-left: 30px;
  color: var(--text);
  font-size: 14px;
}

.card-actions {
  display: flex;
  gap: 14px;
  padding-left: 30px;
}

.text-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
}

.text-btn:hover {
  color: var(--text);
}

.text-btn.danger:hover {
  color: var(--primary-dark);
}

.side-col {
  position: sticky;
  top: 90px;
}

@media (max-width: 1200px) {
  .checkout-page {
    grid-template-columns: minmax(0, 1.35fr) minmax(260px, 1fr);
    gap: 18px;
  }
}

@media (max-width: 900px) {
  .checkout-page {
    grid-template-columns: minmax(0, 1fr);
  }

  .side-col {
    position: static;
  }
}
</style>
