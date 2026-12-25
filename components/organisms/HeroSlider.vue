<script setup lang="ts">
const catalog = useCatalogStore()
const active = ref(0)
const paused = ref(false)
const count = computed(() => catalog.campaigns.length)

const step = (by: number) => {
  active.value = (active.value + by + count.value) % count.value
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  // Hareketi azalt ayarı açık olan kullanıcıda kendiliğinden dönmez
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    if (!paused.value && !document.hidden && count.value > 1) step(1)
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
    <IconButton class="arrow previous" label="Önceki kampanya" @click="step(-1)">
      <BaseIcon name="chevron-left" />
    </IconButton>
    <IconButton class="arrow next" label="Sonraki kampanya" @click="step(1)">
      <BaseIcon name="chevron-right" />
    </IconButton>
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
  border-radius: 16px;
}

.track {
  display: flex;
  transition: transform 0.45s ease;
}

.track .slide {
  flex: 0 0 100%;
}

.slider .arrow {
  position: absolute;
  top: calc(50% - 20px);
  background: rgb(0 0 0 / 35%);
  color: #fff;
}

.slider .arrow:hover {
  background: rgb(0 0 0 / 55%);
}

.previous {
  left: 14px;
}

.next {
  right: 14px;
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
  background: radial-gradient(circle, rgb(255 255 255 / 60%) 4px, transparent 4.5px);
}

.dots .active {
  background: radial-gradient(circle, #fff 5.5px, transparent 6px);
}

@media (max-width: 600px) {
  .slider .arrow {
    display: none;
  }
}
</style>
