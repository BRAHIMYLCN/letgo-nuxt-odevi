<script setup lang="ts">
/** Sağdan açılan mini sepet çekmecesi; sayfa değişince kendiliğinden kapanır. */
const { store: cart, setQuantity, remove, refresh, closeMiniCart } = useCart()
const ui = useUiStore()
const route = useRoute()

watch(
  () => route.fullPath,
  () => (ui.cartOpen = false),
)

const drawerTitle = computed(() =>
  cart.totalItems ? `Sepetim (${cart.totalItems})` : 'Sepetim',
)
</script>

<template>
  <SideDrawer v-model="ui.cartOpen" :title="drawerTitle" side="right">
    <div v-if="!cart.loaded" class="skeletons" aria-label="Sepet yükleniyor">
      <div v-for="n in 2" :key="n" class="skeleton-row">
        <SkeletonBox width="68px" height="68px" />
        <div class="skeleton-lines">
          <SkeletonBox height="16px" />
          <SkeletonBox width="60%" height="14px" />
          <SkeletonBox width="45%" height="26px" />
        </div>
      </div>
    </div>

    <StatusMessage
      v-else-if="cart.isEmpty"
      icon="cart"
      title="Sepetin boş"
      text="Güvenli ödemeli ilanları sepetine ekleyip tek seferde alabilirsin."
    >
      <BaseButton to="/ara" @click="closeMiniCart">İlanlara bak</BaseButton>
    </StatusMessage>

    <div v-else class="content">
      <div v-if="cart.syncError" class="sync-alert" role="alert">
        <span>Güncel fiyat ve stok denetlenemedi.</span>
        <button type="button" class="retry" @click="refresh({ force: true })">Tekrar dene</button>
      </div>

      <ul class="list">
        <li v-for="item in cart.items" :key="item.key">
          <CartItem :item="item" compact @remove="remove(item.key)">
            <template #quantity>
              <QuantitySelector
                :model-value="item.quantity"
                :max="item.stock"
                compact
                :label="item.title"
                @update:model-value="setQuantity(item.key, $event)"
              />
            </template>
          </CartItem>
        </li>
      </ul>
    </div>

    <template v-if="cart.loaded && !cart.isEmpty" #footer>
      <div class="footer">
        <div class="line">
          <span>Ara toplam</span>
          <strong>{{ formatPrice(cart.subtotal) }}</strong>
        </div>
        <div class="line shipping">
          <span>Kargo</span>
          <span :class="{ free: cart.shipping === 0 }">
            {{ cart.shipping === 0 ? 'Ücretsiz' : formatPrice(cart.shipping) }}
          </span>
        </div>
        <BaseButton to="/odeme/adres" block @click="closeMiniCart">Ödemeye geç</BaseButton>
        <BaseButton to="/sepet" variant="soft" block @click="closeMiniCart">Sepete git</BaseButton>
      </div>
    </template>
  </SideDrawer>
</template>

<style scoped>
.skeletons,
.content,
.list {
  display: grid;
  gap: 12px;
}

.skeleton-row {
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.skeleton-lines {
  display: grid;
  gap: 8px;
}

.sync-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-small);
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: 13px;
}

.retry {
  border: 0;
  background: transparent;
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
}

.footer {
  display: grid;
  gap: 8px;
}

.line {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 15px;
}

.line strong {
  color: var(--primary-dark);
  font-size: 17px;
}

.shipping {
  color: var(--muted);
  font-size: 13px;
}

.free {
  color: var(--success);
  font-weight: 600;
}
</style>
