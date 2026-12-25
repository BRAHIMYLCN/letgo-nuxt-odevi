<script setup lang="ts">
const ui = useUiStore()
const { dismiss } = useToast()
</script>

<template>
  <!-- Kutu hep sayfada durur; ekran okuyucu yalnız içine sonradan ekleneni okur -->
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in ui.toasts" :key="toast.id" class="toast" :class="toast.kind">
        <span>{{ toast.message }}</span>
        <button type="button" aria-label="Bildirimi kapat" @click="dismiss(toast.id)">
          <BaseIcon name="close" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  bottom: 24px;
  left: 50%;
  z-index: 40;
  display: grid;
  justify-items: center;
  gap: 8px;
  width: max-content;
  max-width: calc(100vw - 32px);
  transform: translateX(-50%);
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px 10px 18px;
  border-radius: 999px;
  background: var(--text);
  color: #fff;
  font-size: 14px;
  box-shadow: var(--shadow);
  pointer-events: auto;
}

.error {
  background: var(--primary-dark);
}

.toast button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgb(255 255 255 / 15%);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
