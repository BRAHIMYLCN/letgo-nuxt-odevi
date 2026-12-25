<script setup lang="ts">
const props = defineProps<{ images: string[]; title: string }>()
const active = ref(0)

const step = (by: number) => {
  active.value = (active.value + by + props.images.length) % props.images.length
}
</script>

<template>
  <div class="gallery">
    <div class="main">
      <ProductImage
        :key="active"
        :src="images[active] ?? ''"
        :alt="images.length > 1 ? `${title}, ${active + 1}. fotoğraf` : title"
        fit="contain"
        eager
      />
      <template v-if="images.length > 1">
        <IconButton class="arrow previous" label="Önceki fotoğraf" @click="step(-1)">
          <BaseIcon name="chevron-left" />
        </IconButton>
        <IconButton class="arrow next" label="Sonraki fotoğraf" @click="step(1)">
          <BaseIcon name="chevron-right" />
        </IconButton>
        <span class="counter" aria-hidden="true">{{ active + 1 }} / {{ images.length }}</span>
      </template>
    </div>

    <ul v-if="images.length > 1" class="thumbs">
      <li v-for="(image, index) in images" :key="image">
        <button
          type="button"
          :class="{ active: index === active }"
          :aria-label="`${index + 1}. fotoğrafı göster`"
          :aria-pressed="index === active"
          @click="active = index"
        >
          <ProductImage :src="image" alt="" eager />
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.gallery {
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

/* Gerçek letgo galerisi: koyu gri zemin, 390px yükseklik, fotoğrafın tamamı görünür */
.main {
  position: relative;
  height: 390px;
  overflow: hidden;
  border-radius: var(--radius-small);
  background: var(--gallery-bg);
}

.main .arrow {
  position: absolute;
  top: calc(50% - 20px);
  box-shadow: 0 2px 10px rgb(0 0 0 / 28%);
}

.previous {
  left: 14px;
}

.next {
  right: 14px;
}

.counter {
  position: absolute;
  right: 12px;
  bottom: 10px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgb(0 0 0 / 60%);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.thumbs {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  overflow-x: auto;
  scrollbar-width: none;
}

.thumbs li {
  flex: 0 0 68px;
}

.thumbs button {
  width: 68px;
  height: 68px;
  overflow: hidden;
  padding: 0;
  border: 2px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--field);
}

.thumbs button:hover,
.thumbs .active {
  border-color: var(--primary);
}

@media (max-width: 900px) {
  .main {
    height: 320px;
  }
}

@media (max-width: 600px) {
  .gallery {
    padding: 10px;
  }

  .main {
    height: 250px;
  }

  .thumbs li {
    flex-basis: 56px;
  }

  .thumbs button {
    width: 56px;
    height: 56px;
  }
}
</style>
