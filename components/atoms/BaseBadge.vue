<script setup lang="ts">
withDefaults(
  defineProps<{ tone?: 'featured' | 'discount' | 'success' | 'plus' | 'info' | 'plain' | 'new' }>(),
  { tone: 'featured' },
)
</script>

<template>
  <span class="badge" :class="tone"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

/* Gerçek letgo Öne Çıkan rozeti: beyaz hap + sarı şimşek simgesi */
.featured {
  background: rgb(255 255 255 / 96%);
  color: var(--text);
  box-shadow: 0 1px 4px rgb(0 0 0 / 14%);
}

.featured :deep(svg) {
  color: #f59e0b;
}

.discount {
  background: var(--primary-btn);
  color: #fff;
}

/* Gerçek letgo Plus / Kurumsal Satıcı rozeti: pastel gökyüzü-lila-pembe geçiş */
.plus {
  background: linear-gradient(90deg, #dcf1ff 0%, #e7dfff 52%, #ffdbe9 100%);
  color: var(--plus-text);
  box-shadow: 0 1px 4px rgb(39 49 143 / 12%);
}

.info {
  background: var(--info-soft);
  color: var(--info);
}

.new {
  padding: 2px 8px;
  background: var(--plus-btn);
  color: #fff;
  font-size: 10.5px;
}

.plain {
  background: var(--field);
  color: var(--muted);
  font-weight: 500;
}

.success {
  background: var(--success-soft);
  color: var(--success);
}
</style>
