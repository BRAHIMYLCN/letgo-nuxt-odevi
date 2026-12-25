<script setup lang="ts">
definePageMeta({ layout: 'checkout', middleware: 'cart-not-empty' })

const cart = useCartStore()
const checkout = useCheckoutStore()
const toast = useToast()

usePageSeo({
  title: 'Kargo seçimi · Ödeme',
  description: 'Siparişin için teslimat yöntemini seç.',
})
useSeoMeta({ robots: 'noindex' })

onMounted(() => {
  checkout.hydrateFromStorage()
  if (!checkout.selectedAddress) {
    toast.show('Önce bir teslimat adresi seçmelisin', 'info')
    void navigateTo('/odeme/adres')
  }
})

const shippingOptions = computed(() => checkout.shippingOptionsFor(cart.shipping))
const activeShipping = computed(() => checkout.selectedShippingFor(cart.shipping))
</script>

<template>
  <div class="checkout-page">
    <div class="main-col">
      <SectionTitle :level="1">Kargo ve teslimat</SectionTitle>

      <section v-if="checkout.selectedAddress" class="selected-address">
        <div class="addr-info">
          <p class="addr-title">
            <BaseIcon name="pin" :size="16" />
            <span>{{ checkout.selectedAddress.title }} · {{ checkout.selectedAddress.fullName }}</span>
          </p>
          <p class="addr-line">
            {{ checkout.selectedAddress.detail }} — {{ checkout.selectedAddress.district }} /
            {{ checkout.selectedAddress.city }}
          </p>
        </div>
        <NuxtLink to="/odeme/adres" class="change-link">Değiştir</NuxtLink>
      </section>

      <fieldset class="options">
        <legend class="sr-only">Teslimat yöntemi</legend>
        <BaseRadio
          v-for="option in shippingOptions"
          :key="option.id"
          v-model="checkout.selectedShippingId"
          name="kargo-secimi"
          :value="option.id"
          :label="option.title"
          :description="`${option.description} · ${option.eta}`"
          :extra="option.price === 0 ? 'Ücretsiz' : formatPrice(option.price)"
        />
      </fieldset>
    </div>

    <div class="side-col">
      <CheckoutSummary show-items :shipping-override="activeShipping.price">
        <BaseButton to="/odeme/kart" block>Ödeme bilgilerine geç</BaseButton>
        <BaseButton to="/odeme/adres" variant="outline" block>Adres adımına dön</BaseButton>
      </CheckoutSummary>
    </div>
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

.selected-address {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--field);
}

.addr-info {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.addr-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
}

.addr-line {
  color: var(--muted);
  font-size: 13px;
}

.change-link {
  flex: none;
  color: var(--primary-dark);
  font-size: 13px;
  font-weight: 700;
  text-decoration: underline;
}

.options {
  display: grid;
  gap: 12px;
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
