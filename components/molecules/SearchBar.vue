<script setup lang="ts">
withDefaults(defineProps<{ suggestions?: string[] }>(), { suggestions: () => [] })
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ search: [text: string] }>()

const open = ref(false)

function submit(text: string) {
  open.value = false
  emit('search', text.trim())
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
    @input="open = model.trim().length >= 2"
    @focusout="onFocusOut"
    @keydown.esc.prevent="open = false"
  >
    <IconButton type="submit" class="submit" label="Ara"><BaseIcon name="search" /></IconButton>
    <BaseInput
      v-model="model"
      type="search"
      label="İlan ara"
      placeholder="İlan, marka, kategori, satıcı ara"
    />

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
  height: 44px;
  padding-left: 46px;
  border: 1px solid rgb(255 255 255 / 92%);
  border-radius: 999px;
  background: var(--surface);
  box-shadow: 0 2px 10px rgb(30 64 120 / 7%);
}

.search .submit {
  position: absolute;
  top: 2px;
  left: 4px;
  background: transparent;
  color: var(--primary);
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
