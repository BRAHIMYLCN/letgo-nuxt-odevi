<script setup lang="ts">
/** Kenardan açılan pencere. <dialog> odağı içeride tutar, Esc ile kapanır. */
withDefaults(defineProps<{ title: string; side?: 'left' | 'right' }>(), { side: 'left' })
const open = defineModel<boolean>({ required: true })
const dialog = useTemplateRef('dialog')

watch(open, (value) => (value ? dialog.value?.showModal() : dialog.value?.close()))
</script>

<template>
  <dialog
    ref="dialog"
    class="drawer"
    :class="side"
    :aria-label="title"
    @close="open = false"
    @click.self="open = false"
  >
    <div v-if="open" class="panel">
      <header>
        <SectionTitle>{{ title }}</SectionTitle>
        <IconButton label="Kapat" @click="open = false"><BaseIcon name="close" /></IconButton>
      </header>
      <div class="content"><slot /></div>
      <footer v-if="$slots.footer"><slot name="footer" /></footer>
    </div>
  </dialog>
</template>

<style scoped>
.drawer {
  width: min(340px, 88vw);
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: var(--surface);
  color: inherit;
}

.right {
  margin-left: auto;
}

.drawer[open] {
  animation: slide-in 0.2s ease-out;
}

.drawer::backdrop {
  background: rgb(0 0 0 / 45%);
}

.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 10px 10px 18px;
  border-bottom: 1px solid var(--line);
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
}

footer {
  padding: 12px 18px;
  border-top: 1px solid var(--line);
}

@keyframes slide-in {
  from {
    transform: translateX(-100%);
  }
}

.right[open] {
  animation-name: slide-in-right;
}

@keyframes slide-in-right {
  from {
    transform: translateX(100%);
  }
}
</style>
