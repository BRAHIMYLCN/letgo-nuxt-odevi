<script setup lang="ts">
/** Açılır kapanır soru-cevap satırı; yerel <details> ile statik HTML'de de çalışır. */
withDefaults(defineProps<{ question: string; answer: string; open?: boolean }>(), {
  open: false,
})
</script>

<template>
  <details class="faq" :open="open || undefined">
    <summary class="question">
      <span>{{ question }}</span>
      <BaseIcon name="chevron-down" :size="18" class="arrow" />
    </summary>
    <p class="answer">{{ answer }}</p>
  </details>
</template>

<style scoped>
.faq {
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  overflow: hidden;
}

.question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 18px;
  font-size: 15px;
  font-weight: 600;
  list-style: none;
  cursor: pointer;
}

.question::-webkit-details-marker {
  display: none;
}

.question:hover {
  color: var(--primary-dark);
}

.arrow {
  flex: none;
  color: var(--muted);
  transition: transform 0.2s;
}

.faq[open] .arrow {
  transform: rotate(180deg);
  color: var(--primary-dark);
}

.answer {
  padding: 0 18px 16px;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.65;
}
</style>
