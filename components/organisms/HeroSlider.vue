<script setup lang="ts">
const catalog = useCatalogStore()
const active = ref(0)
const paused = ref(false)
const count = computed(() => catalog.banners.length)

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  // Hareketi azalt ayarı açık olan kullanıcıda kendiliğinden dönmez
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    if (!paused.value && !document.hidden && count.value > 1) {
      active.value = (active.value + 1) % count.value
    }
  }, 6000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section
    v-if="count"
    class="slider"
    aria-roledescription="slayt gösterisi"
    aria-label="Kampanyalar"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div class="track" :style="{ transform: `translateX(-${active * 100}%)` }">
      <CampaignSlide
        v-for="(banner, index) in catalog.banners"
        :key="banner.id"
        class="slide"
        :banner="banner"
        eager
        :inert="index !== active"
      />
    </div>
    <div class="dots">
      <button
        v-for="(banner, index) in catalog.banners"
        :key="banner.id"
        type="button"
        :class="{ active: index === active }"
        :aria-label="`${index + 1}. bannerı göster`"
        :aria-current="index === active"
        @click="active = index"
      />
    </div>
    <span v-if="count > 1" class="slide-count" aria-hidden="true">{{ active + 1 }}/{{ count }}</span>
  </section>
</template>

<style scoped>
.slider {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius);
}

.track {
  display: flex;
  width: 100%;
  transition: transform 0.45s ease;
}

.track > * {
  flex: 0 0 100%;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.dots {
  position: absolute;
  bottom: 6px;
  left: 50%;
  display: flex;
  transform: translateX(-50%);
}

/* Nokta küçük görünür ama basma alanı 24px */
.dots button {
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: none;
}

.dots button::before {
  content: '';
  display: block;
  width: 8px;
  height: 8px;
  margin: auto;
  border-radius: 999px;
  background: rgb(255 255 255 / 65%);
  transition: width 0.2s;
}

.dots .active::before {
  width: 20px;
  background: #fff;
}

.slide-count {
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 3;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgb(12 27 46 / 74%);
  color: #fff;
  font-size: 11.5px;
  font-weight: 700;
}
</style>
