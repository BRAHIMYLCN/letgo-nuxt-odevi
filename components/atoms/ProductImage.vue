<script setup lang="ts">
withDefaults(
  defineProps<{
    src: string
    alt: string
    /** Sayfanın üstündeki büyük resimler hemen yüklensin */
    eager?: boolean
  }>(),
  { eager: false },
)
</script>

<template>
  <img
    class="image"
    :src="src"
    :alt="alt"
    width="400"
    height="300"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
  />
</template>

<style scoped>
.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
