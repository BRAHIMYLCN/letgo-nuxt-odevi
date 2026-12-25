<script setup lang="ts">
const props = defineProps<{ name: string }>()

const initials = computed(() =>
  props.name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join(''),
)
</script>

<template>
  <span class="avatar" aria-hidden="true">{{ initials }}</span>
</template>

<style scoped>
.avatar {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 700;
}
</style>
