<script setup lang="ts">
/** Üst çubuğun altındaki satır: "Tüm Kategoriler" menüsü ve kategori linkleri. */
const catalog = useCatalogStore()
const route = useRoute()

const open = ref(false)
const openButton = useTemplateRef('openButton')

/** Menünün solunda üzerine gelinen kategori; sağda onun alt kategorileri görünür. */
const shownSlug = ref('')
const shown = computed(() => catalog.findCategory(shownSlug.value) ?? catalog.categories[0])

function toggle() {
  shownSlug.value = String(route.params.slug ?? '')
  open.value = !open.value
}

function closeWithEsc() {
  if (!open.value) return
  open.value = false
  openButton.value?.focus()
}

/** Odak menünün tamamen dışına çıkınca (dışarı tıklama, Tab) kapanır. */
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
  <nav v-if="catalog.categories.length" class="container bar" aria-label="Kategoriler">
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
          <li v-for="category in catalog.categories" :key="category.slug">
            <NuxtLink
              :to="`/kategori/${category.slug}`"
              :class="{ shown: category.slug === shown?.slug }"
              @mouseenter="shownSlug = category.slug"
              @focus="shownSlug = category.slug"
              @click="open = false"
            >
              {{ category.name }}
              <BaseIcon name="chevron-right" :size="14" />
            </NuxtLink>
          </li>
        </ul>
        <div v-if="shown" class="subs">
          <SectionTitle :level="3">{{ shown.name }}</SectionTitle>
          <ul>
            <li v-for="sub in shown.subcategories" :key="sub.slug">
              <NuxtLink
                :to="{ path: `/kategori/${shown.slug}`, query: { altKategori: sub.slug } }"
                aria-current-value="false"
                @click="open = false"
              >
                {{ sub.name }} <small>{{ sub.productCount }}</small>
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
</template>

<style scoped>
.bar {
  position: relative;
  z-index: 9;
  display: flex;
  align-items: center;
  gap: 8px;
  padding-block: 10px;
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
  border: 0;
  border-radius: 999px;
  background: var(--field);
  font-size: 14px;
  font-weight: 500;
}

.all-button svg {
  color: var(--primary-dark);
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
  grid-template-columns: 240px 320px;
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

.mains a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: var(--radius-small);
  font-size: 14px;
}

.mains .shown {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.subs {
  padding: 18px 20px;
}

.subs ul {
  margin-top: 8px;
}

.subs a {
  display: block;
  padding: 7px 0;
  font-size: 14px;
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
  padding: 7px 12px;
  border-radius: 999px;
  font-size: 14px;
}

.links a:hover {
  color: var(--primary-dark);
}

.links .router-link-active {
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 500;
}

/* Dar ekranda kategoriler yan menüdedir */
@media (max-width: 900px) {
  .bar {
    display: none;
  }
}
</style>
