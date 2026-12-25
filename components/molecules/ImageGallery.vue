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
        eager
      />
      <template v-if="images.length > 1">
        <IconButton class="arrow previous" label="Önceki fotoğraf" @click="step(-1)">
          <BaseIcon name="chevron-left" />
        </IconButton>
        <IconButton class="arrow next" label="Sonraki fotoğraf" @click="step(1)">
          <BaseIcon name="chevron-right" />
        </IconButton>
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
.main {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  min-height: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.main .arrow {
  position: absolute;
  top: calc(50% - 20px);
  box-shadow: 0 2px 8px rgb(0 0 0 / 18%);
}

.previous {
  left: 12px;
}

.next {
  right: 12px;
}

.thumbs {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.thumbs li {
  flex: 0 1 80px;
  min-width: 0;
}

.thumbs button {
  width: 100%;
  height: 64px;
  overflow: hidden;
  padding: 0;
  border: 2px solid var(--line);
  border-radius: var(--radius-small);
  background: var(--surface);
}

.thumbs button:hover,
.thumbs .active {
  border-color: var(--primary);
}
</style>
