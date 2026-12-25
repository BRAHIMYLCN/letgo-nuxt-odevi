<script setup lang="ts">
withDefaults(defineProps<{ suggestions?: string[] }>(), { suggestions: () => [] })
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ search: [text: string] }>()

const open = ref(false)

function submit(text: string) {
  open.value = false
  if (text.trim()) emit('search', text.trim())
}

/** Odak arama kutusunun tamamen dışına çıkınca öneriler kapanır. */
function onFocusOut(event: FocusEvent) {
  const box = event.currentTarget as HTMLElement
  if (!box.contains(event.relatedTarget as Node | null)) open.value = false
}
</script>

<template>
  <form
    class="search"
    role="search"
    @submit.prevent="submit(model)"
    @input="open = true"
    @focusout="onFocusOut"
    @keydown.esc="open = false"
  >
    <BaseInput v-model="model" type="search" label="İlan ara" placeholder="Ne aramıştın?" />
    <IconButton type="submit" class="submit" label="Ara"><BaseIcon name="search" /></IconButton>

    <ul v-if="open && suggestions.length" class="suggestions" aria-label="Öneriler">
      <li v-for="text in suggestions" :key="text">
        <button type="button" @click="submit(text)">{{ text }}</button>
      </li>
    </ul>
  </form>
</template>

<style scoped>
.search {
  position: relative;
  width: 100%;
}

.search :deep(.input) {
  padding-right: 48px;
}

/* Tarayıcının kendi silme çarpısı arama düğmesinin altında kalmasın */
.search :deep(.input::-webkit-search-cancel-button) {
  display: none;
}

.search .submit {
  position: absolute;
  top: 0;
  right: 2px;
  background: transparent;
  color: var(--muted);
}

.suggestions {
  position: absolute;
  top: calc(100% + 6px);
  z-index: 20;
  width: 100%;
  padding: 6px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.suggestions button {
  width: 100%;
  padding: 9px 12px;
  border: 0;
  border-radius: var(--radius-small);
  background: none;
  font-size: 14px;
  text-align: left;
}

.suggestions button:hover,
.suggestions button:focus-visible {
  background: var(--primary-soft);
}
</style>
