<script setup lang="ts">
/** Üst çubuğun altındaki beyaz kategori satırı (güncel letgo düzeni). */
const catalog = useCatalogStore()
const route = useRoute()

const open = ref(false)
const openButton = useTemplateRef('openButton')

/** Menünün solunda seçili kategori; sağda onun alt kategorileri görünür. */
const shownSlug = ref('')
const shown = computed(() => catalog.findCategory(shownSlug.value) ?? catalog.categories[0])

function toggle() {
  shownSlug.value = String(route.params.slug ?? catalog.categories[0]?.slug ?? '')
  open.value = !open.value
}

function closeWithEsc() {
  if (!open.value) return
  open.value = false
  openButton.value?.focus()
}

function onFocusOut(event: FocusEvent) {
  const box = event.currentTarget as HTMLElement
  if (!box.contains(event.relatedTarget as Node | null)) open.value = false
}

// Geri tuşuyla sayfa değişince menü açık kalmasın
watch(
  () => route.fullPath,
  () => (open.value = false),
)
</script>

<template>
  <div v-if="catalog.categories.length" class="bar-wrap">
    <nav class="container bar" aria-label="Kategoriler">
      <div class="all" @focusout="onFocusOut" @keydown.esc="closeWithEsc">
        <button
          ref="openButton"
          type="button"
          class="all-button"
          :aria-expanded="open"
          aria-controls="kategori-menusu"
          @click="toggle"
        >
          <BaseIcon name="grid" :size="16" />
          Tüm Kategoriler
          <BaseIcon name="chevron-down" :size="14" class="arrow" />
        </button>

        <div v-show="open" id="kategori-menusu" class="menu" tabindex="-1">
          <ul class="mains">
            <li v-for="category in catalog.categories" :key="category.slug" class="main-row">
              <NuxtLink
                :to="`/kategori/${category.slug}`"
                class="main-link"
                :class="{ shown: category.slug === shown?.slug }"
                @mouseenter="shownSlug = category.slug"
                @click="open = false"
              >
                {{ category.name }}
              </NuxtLink>
              <button
                type="button"
                class="expand-btn"
                :class="{ shown: category.slug === shown?.slug }"
                :aria-label="`${category.name} alt kategorilerini göster`"
                :aria-pressed="category.slug === shown?.slug"
                @click="shownSlug = category.slug"
              >
                <BaseIcon name="chevron-right" :size="14" />
              </button>
            </li>
          </ul>
          <div v-if="shown" class="subs">
            <SectionTitle :level="3">{{ shown.name }}</SectionTitle>
            <ul>
              <li v-for="sub in shown.subcategories" :key="sub.slug">
                <NuxtLink
                  :to="{ path: `/kategori/${shown.slug}`, query: { altKategori: sub.slug } }"
                  @click="open = false"
                >
                  {{ sub.name }} <small>({{ sub.productCount }})</small>
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <ul class="links">
        <li v-for="category in catalog.categories" :key="category.slug">
          <NuxtLink :to="`/kategori/${category.slug}`">{{ category.name }}</NuxtLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<style scoped>
.bar-wrap {
  border-bottom: 1px solid var(--line);
  background: var(--snow-pattern), var(--winter-sub);
}

.bar {
  position: relative;
  z-index: 9;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 46px;
}

.all {
  position: relative;
  flex: none;
}

.all-button {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid rgb(220 232 248 / 90%);
  border-radius: 999px;
  background: var(--surface);
  box-shadow: 0 1px 6px rgb(30 64 120 / 6%);
  font-size: 13.5px;
  font-weight: 600;
}

.all-button svg {
  color: var(--text);
}

.arrow {
  transition: transform 0.15s;
}

.all-button[aria-expanded='true'] .arrow {
  transform: rotate(180deg);
}

.menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  display: grid;
  grid-template-columns: 244px 320px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
  outline: none;
}

.mains {
  padding: 8px;
  border-right: 1px solid var(--line);
}

.main-row {
  display: flex;
  align-items: center;
  gap: 2px;
}

.main-link {
  flex: 1;
  padding: 8px 10px;
  border-radius: var(--radius-small);
  font-size: 13.5px;
}

.expand-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--muted);
}

.main-link.shown,
.main-link:hover,
.expand-btn.shown,
.expand-btn:hover {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.subs {
  padding: 16px 20px;
}

.subs ul {
  margin-top: 8px;
}

.subs a {
  display: block;
  padding: 6px 0;
  font-size: 13.5px;
}

.subs a:hover {
  color: var(--primary-dark);
}

.subs small {
  margin-left: 4px;
  color: var(--muted);
}

.links {
  display: flex;
  gap: 2px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.links li {
  flex: none;
}

.links a {
  display: block;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 500;
}

.links a:hover {
  color: var(--primary-dark);
}

.links .router-link-active {
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 600;
}

/* Dar ekranda kategoriler yan menüdedir */
@media (max-width: 900px) {
  .bar-wrap {
    display: none;
  }
}
</style>
