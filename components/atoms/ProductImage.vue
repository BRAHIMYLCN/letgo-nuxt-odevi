<script setup lang="ts">
withDefaults(
  defineProps<{
    src: string
    alt: string
    /** Sayfanın üstündeki büyük resimler hemen yüklensin */
    eager?: boolean
    /** Galeri gibi alanlarda fotoğrafın tamamı görünsün diye contain seçilebilir */
    fit?: 'cover' | 'contain'
  }>(),
  { eager: false, fit: 'cover' },
)
</script>

<template>
  <img
    class="image"
    :class="fit"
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

.contain {
  object-fit: contain;
}
</style>
