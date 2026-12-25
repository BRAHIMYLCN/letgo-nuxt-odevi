<script setup lang="ts">
definePageMeta({ layout: 'checkout', middleware: 'cart-not-empty' })

const { store: cart, refresh: refreshCart } = useCart()
const checkout = useCheckoutStore()
const auth = useAuthStore()
const toast = useToast()
const { $firebase } = useNuxtApp()

usePageSeo({
  title: 'Ödeme bilgileri · Ödeme',
  description: 'Simüle kart bilgileriyle siparişini güvenle tamamla.',
})
useSeoMeta({ robots: 'noindex' })

onMounted(() => {
  checkout.hydrateFromStorage()
  if (!checkout.selectedAddress) {
    toast.show('Önce bir teslimat adresi seçmelisin', 'info')
    void navigateTo('/odeme/adres')
  }
})

const activeShipping = computed(() => checkout.selectedShippingFor(cart.shipping))

const form = reactive({
  cardHolder: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
})
const termsAccepted = ref(false)
const termsError = ref('')

const { errors, touch, validateAll } = useFormValidation(form, {
  cardHolder: [required('Kart üzerindeki ad soyad gerekli.'), fullNameRule()],
  cardNumber: [required('Kart numarası gerekli.'), cardNumberRule()],
  expiry: [required('Son kullanma tarihi gerekli.'), cardExpiryRule()],
  cvc: [required('Güvenlik kodu gerekli.'), cardCvcRule()],
})

watch(
  () => form.cardNumber,
  (value) => {
    const formatted = formatCardNumberInput(value)
    if (formatted !== value) form.cardNumber = formatted
  },
)

watch(
  () => form.expiry,
  (value) => {
    const formatted = formatCardExpiryInput(value)
    if (formatted !== value) form.expiry = formatted
  },
)

watch(
  () => form.cvc,
  (value) => {
    const digits = digitsOnly(value).slice(0, 4)
    if (digits !== value) form.cvc = digits
  },
)

watch(termsAccepted, (accepted) => {
  if (accepted) termsError.value = ''
})

const maskedPreview = computed(() => {
  const digits = digitsOnly(form.cardNumber)
  if (!digits.length) return '•••• •••• •••• ••••'
  const last4 = digits.length >= 4 ? digits.slice(-4) : digits.padEnd(4, '•')
  return `•••• •••• •••• ${last4}`
})

async function submitOrder() {
  if (checkout.submitting) return
  const validFields = validateAll()
  termsError.value = termsAccepted.value ? '' : 'Devam etmek için ön bilgilendirme koşulunu onayla.'
  if (!validFields || !termsAccepted.value) return

  if (!checkout.selectedAddress) {
    toast.show('Teslimat adresi bulunamadı', 'error')
    return navigateTo('/odeme/adres')
  }

  checkout.submitting = true
  try {
    // Sipariş öncesi güncel stok, fiyat ve sepet durumu doğrulanır
    const sync = await refreshCart({ force: true })
    if (!sync.ok || cart.syncError) {
      toast.show('Güncel stok ve fiyatlar doğrulanamadı. Lütfen tekrar dene.', 'error')
      return
    }
    if (cart.isEmpty) {
      toast.show('Sepetindeki ürünler artık satışta değil', 'info')
      return navigateTo('/sepet')
    }
    if (sync.removed > 0 || sync.updated > 0) {
      toast.show('Sepetteki fiyat veya stok güncellendi. Yeni tutarı kontrol edip tekrar onayla.', 'info')
      return
    }

    // Gerçek ödeme yapılmaz; kart numarası saklanmaz, yalnız son 4 hane siparişe yazılır
    const cardLast4 = digitsOnly(form.cardNumber).slice(-4)
    const userId = auth.user?.uid || undefined
    const order = checkout.createOrderDraft({
      items: cart.items,
      address: { ...checkout.selectedAddress, userId: userId ?? checkout.selectedAddress.userId },
      shippingOption: activeShipping.value,
      subtotal: cart.subtotal,
      cardLast4,
      cardHolder: form.cardHolder,
      userId,
    })

    // Gerçek Firebase modunda bulut kaydı doğrulanmadan sepet temizlenmez
    if (auth.configured && !auth.isDemo && userId && $firebase.db) {
      try {
        await saveUserOrder($firebase.db, {
          ...order,
          userId,
          address: { ...order.address, userId },
        })
        checkout.markOrderSynced(order.id)
      } catch {
        toast.show('Sipariş buluta kaydedilemedi. Bağlantını kontrol edip tekrar dene.', 'error')
        return
      }
    }

    checkout.recordOrder(order)

    // Hassas form alanları bellekten hemen temizlenir
    form.cardNumber = ''
    form.expiry = ''
    form.cvc = ''

    cart.clear()
    toast.show('Siparişin başarıyla oluşturuldu')
    await navigateTo(`/odeme/onay/${order.id}`, { replace: true })
  } finally {
    checkout.submitting = false
  }
}
</script>

<template>
  <form class="checkout-page" novalidate @submit.prevent="submitOrder">
    <div class="main-col">
      <SectionTitle :level="1">Ödeme bilgileri</SectionTitle>

      <div class="sim-notice" role="note">
        <BaseIcon name="shield" :size="18" />
        <p>
          <strong>Ödeme simülasyonu:</strong> Gerçek kart bilgisi girmeyin. Kart verisi hiçbir
          sunucuya gönderilmez; siparişe yalnızca son 4 hane kaydedilir.
        </p>
      </div>

      <div class="card-preview" aria-hidden="true">
        <div class="preview-top">
          <span>{{ SITE_NAME }} Güvenli Ödeme</span>
          <BaseIcon name="card" :size="22" />
        </div>
        <p class="preview-number">{{ maskedPreview }}</p>
        <div class="preview-bottom">
          <span>{{ form.cardHolder.trim() || 'AD SOYAD' }}</span>
          <span>{{ form.expiry || 'AA/YY' }}</span>
        </div>
      </div>

      <div class="card-box">
        <FormField
          label="Kart üzerindeki ad soyad"
          for-id="pay-holder"
          :error="errors.cardHolder"
          required
        >
          <BaseInput
            id="pay-holder"
            v-model="form.cardHolder"
            label="Kart üzerindeki ad soyad"
            placeholder="Örn. Ayşe Yılmaz"
            @blur="touch('cardHolder')"
          />
        </FormField>

        <FormField
          label="Kart numarası"
          for-id="pay-number"
          :error="errors.cardNumber"
          hint="Test için herhangi 16 haneli numara girebilirsin (ör. 4543 1234 5678 9012)"
          required
        >
          <BaseInput
            id="pay-number"
            v-model="form.cardNumber"
            inputmode="numeric"
            label="Kart numarası"
            placeholder="4543 1234 5678 9012"
            maxlength="19"
            @blur="touch('cardNumber')"
          />
        </FormField>

        <div class="row">
          <FormField
            label="Son kullanma (AA/YY)"
            for-id="pay-expiry"
            :error="errors.expiry"
            required
          >
            <BaseInput
              id="pay-expiry"
              v-model="form.expiry"
              inputmode="numeric"
              label="Son kullanma tarihi"
              placeholder="12/28"
              maxlength="5"
              @blur="touch('expiry')"
            />
          </FormField>

          <FormField label="Güvenlik kodu (CVC)" for-id="pay-cvc" :error="errors.cvc" required>
            <BaseInput
              id="pay-cvc"
              v-model="form.cvc"
              inputmode="numeric"
              label="Güvenlik kodu"
              placeholder="123"
              maxlength="4"
              @blur="touch('cvc')"
            />
          </FormField>
        </div>

        <div class="terms">
          <BaseCheckbox
            v-model="termsAccepted"
            label="Ön bilgilendirme formunu ve simüle sipariş koşullarını onaylıyorum."
          />
          <p v-if="termsError" class="terms-error" role="alert">
            <BaseIcon name="alert" :size="14" /> {{ termsError }}
          </p>
        </div>
      </div>
    </div>

    <div class="side-col">
      <CheckoutSummary show-items :shipping-override="activeShipping.price">
        <BaseButton type="submit" block :disabled="checkout.submitting">
          <BaseSpinner v-if="checkout.submitting" size="sm" label="Sipariş oluşturuluyor" />
          <span v-else>Siparişi tamamla ({{ formatPrice(cart.subtotal + activeShipping.price) }})</span>
        </BaseButton>
        <BaseButton to="/odeme/kargo" variant="outline" block>Kargo adımına dön</BaseButton>
      </CheckoutSummary>
    </div>
  </form>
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

.sim-notice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-small);
  background: var(--info-soft);
  color: var(--info);
  font-size: 13px;
}

.sim-notice svg {
  flex: none;
  margin-top: 2px;
}

.card-preview {
  display: grid;
  gap: 18px;
  max-width: 380px;
  padding: 18px 20px;
  border-radius: var(--radius);
  background: linear-gradient(125deg, var(--plus-text), var(--primary));
  color: #fff;
}

.preview-top,
.preview-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}

.preview-number {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
  font-variant-numeric: tabular-nums;
}

.preview-bottom {
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.card-box {
  display: grid;
  gap: 14px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.terms {
  display: grid;
  gap: 6px;
  padding-top: 4px;
}

.terms-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--primary-dark);
  font-size: 13px;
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

@media (max-width: 600px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
