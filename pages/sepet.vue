<script setup lang="ts">
const { store: cart, setQuantity, remove, clear, refresh } = useCart()

usePageSeo({
  title: 'Sepetim',
  description: 'Sepetindeki ilanları incele, adetleri düzenle ve siparişe hazırlan.',
})
useSeoMeta({ robots: 'noindex' })

const links = [{ label: 'Ana sayfa', to: '/' }]

// Sepet sayfasına gelinince kayıtlı ilanların güncel fiyat ve stoku kontrol edilir
watch(
  () => cart.loaded,
  (loaded) => {
    if (loaded && !cart.isEmpty) void refresh()
  },
  { immediate: true },
)
</script>

<template>
  <div class="page">
    <BreadcrumbNav :links="links" current="Sepetim" />

    <div v-if="cart.notice" class="notice" role="status">
      <BaseIcon name="alert" :size="18" />
      <span>{{ cart.notice }}</span>
      <IconButton class="close-btn" label="Uyarıyı kapat" @click="cart.notice = ''">
        <BaseIcon name="close" :size="16" />
      </IconButton>
    </div>

    <div v-if="!cart.loaded" class="layout" aria-label="Sepet yükleniyor">
      <div class="skeletons">
        <div v-for="n in 2" :key="n" class="skeleton-card">
          <SkeletonBox width="92px" height="92px" />
          <div class="skeleton-lines">
            <SkeletonBox width="70%" height="18px" />
            <SkeletonBox width="45%" height="14px" />
            <SkeletonBox width="35%" height="30px" />
          </div>
        </div>
      </div>
      <div class="skeleton-summary">
        <SkeletonBox width="50%" height="20px" />
        <SkeletonBox height="16px" />
        <SkeletonBox height="16px" />
        <SkeletonBox height="42px" />
      </div>
    </div>

    <StatusMessage
      v-else-if="cart.isEmpty"
      icon="cart"
      :level="1"
      title="Sepetin şu an boş"
      text="Güvenli ödemeli ilanları sepetine ekleyerek tek seferde alabilirsin."
    >
      <BaseButton to="/ara">İlanlara göz at</BaseButton>
    </StatusMessage>

    <template v-else>
      <div class="head">
        <SectionTitle :level="1">Sepetim ({{ cart.totalItems }} ürün)</SectionTitle>
        <BaseButton variant="outline" class="clear-btn" @click="clear">
          <BaseIcon name="trash" :size="16" /> Sepeti temizle
        </BaseButton>
      </div>

      <StatusMessage
        v-if="cart.syncError"
        icon="alert"
        title="Güncel fiyat ve stok kontrol edilemedi"
        text="Kayıtlı sepetin gösteriliyor. Bağlantını kontrol edip tekrar deneyebilirsin."
      >
        <BaseButton variant="soft" @click="refresh({ force: true })">Tekrar dene</BaseButton>
      </StatusMessage>

      <div class="layout">
        <ul class="list">
          <li v-for="item in cart.items" :key="item.key">
            <CartItem :item="item" @remove="remove(item.key)">
              <template #quantity>
                <QuantitySelector
                  :model-value="item.quantity"
                  :max="item.stock"
                  :label="item.title"
                  @update:model-value="setQuantity(item.key, $event)"
                />
              </template>
            </CartItem>
          </li>
        </ul>

        <div class="aside">
          <CheckoutSummary>
            <BaseButton to="/ara" variant="soft" block>Alışverişe devam et</BaseButton>
            <p class="checkout-note">
              Ödeme adımları (adres, kargo, kart) bir sonraki aşamada bağlanacak.
            </p>
          </CheckoutSummary>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 18px;
}

.page > * {
  min-width: 0;
}

.notice {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--radius-small);
  background: var(--info-soft);
  color: var(--info);
  font-size: 14px;
}

.notice span {
  flex: 1;
}

.notice .close-btn {
  width: 32px;
  height: 32px;
  background: transparent;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.head .clear-btn {
  height: 36px;
  padding: 0 14px;
  font-size: 14px;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(280px, 1fr);
  align-items: start;
  gap: 20px;
}

.list,
.skeletons {
  display: grid;
  gap: 12px;
  min-width: 0;
}

.aside {
  position: sticky;
  top: 90px;
}

.checkout-note {
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}

.skeleton-card {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.skeleton-lines,
.skeleton-summary {
  display: grid;
  gap: 10px;
}

.skeleton-summary {
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .aside {
    position: static;
  }
}
</style>
