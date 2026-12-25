<script setup lang="ts">
const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 48 })

const initials = computed(() =>
  props.name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join(''),
)
</script>

<template>
  <span class="avatar" aria-hidden="true" :style="{ '--size': `${size}px` }">{{ initials }}</span>
</template>

<style scoped>
.avatar {
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  flex: none;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: calc(var(--size) / 3);
  font-weight: 700;
}
</style>
