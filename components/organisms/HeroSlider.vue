<script setup lang="ts">
const catalog = useCatalogStore()
const active = ref(0)
const paused = ref(false)
const count = computed(() => catalog.campaigns.length)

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
        v-for="(campaign, index) in catalog.campaigns"
        :key="campaign.slug"
        class="slide"
        :campaign="campaign"
        :eager="index === 0"
        :inert="index !== active"
      />
    </div>
    <div class="dots">
      <button
        v-for="(campaign, index) in catalog.campaigns"
        :key="campaign.slug"
        type="button"
        :class="{ active: index === active }"
        :aria-label="`${index + 1}. kampanyayı göster`"
        :aria-current="index === active"
        @click="active = index"
      />
    </div>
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
  transition: transform 0.45s ease;
}

.track .slide {
  flex: 0 0 100%;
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
</style>
