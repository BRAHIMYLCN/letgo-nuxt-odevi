<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'featured' | 'discount' | 'success' }>(), { tone: 'featured' })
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

.success {
  background: #e2f6ea;
  color: var(--success);
}
</style>
