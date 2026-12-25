<script setup lang="ts">
/** Yatay kayan sıra: başlık, oklar ve slot'tan gelen <li>'ler. */
defineProps<{ title: string }>()
const track = useTemplateRef('track')

const slide = (direction: 1 | -1) => {
  const el = track.value
  el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
}
</script>

<template>
  <section>
    <div class="head">
      <SectionTitle>{{ title }}</SectionTitle>
      <div class="arrows">
        <IconButton label="Geri kaydır" @click="slide(-1)"><BaseIcon name="chevron-left" /></IconButton>
        <IconButton label="İleri kaydır" @click="slide(1)"><BaseIcon name="chevron-right" /></IconButton>
      </div>
    </div>
    <ul ref="track" class="track"><slot /></ul>
  </section>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
}

.arrows {
  display: flex;
  gap: 8px;
}

.arrows > * {
  border: 1px solid var(--line);
}

/* Üst ve alt boşluk, kart üzerine gelince çıkan gölge kesilmesin diye */
.track {
  display: flex;
  gap: 14px;
  margin-inline: -4px;
  padding: 10px 4px 20px;
  overflow-x: auto;
  scroll-padding-inline: 4px;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

.track > :slotted(li) {
  flex: 0 0 var(--item-width);
  min-width: 0;
  scroll-snap-align: start;
}

@media (max-width: 600px) {
  .arrows {
    display: none;
  }
}
</style>
