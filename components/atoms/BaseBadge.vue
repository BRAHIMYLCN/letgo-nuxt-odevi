<script setup lang="ts">
withDefaults(
  defineProps<{ tone?: 'featured' | 'discount' | 'success' | 'plus' | 'info' | 'plain' }>(),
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
  font-weight: 600;
  white-space: nowrap;
}

.featured {
  background: var(--accent);
  color: #222;
}

.discount {
  background: var(--primary-dark);
  color: #fff;
}

.plus {
  background: var(--plus);
  color: var(--plus-text);
}

.info {
  background: var(--info-soft);
  color: var(--info);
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
