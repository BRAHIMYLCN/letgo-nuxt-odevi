<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    type?: 'text' | 'search' | 'email' | 'password' | 'tel'
    placeholder?: string
    inputmode?: 'text' | 'numeric' | 'email' | 'tel'
  }>(),
  { type: 'text', placeholder: '', inputmode: undefined },
)
const model = defineModel<string>({ required: true })
</script>

<template>
  <input
    v-model="model"
    class="input"
    :type="type"
    :placeholder="placeholder"
    :inputmode="inputmode"
    :aria-label="label"
    autocomplete="off"
  />
</template>

<style scoped>
.input {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-small);
  background: var(--field);
  font-size: 14px;
}

.input::placeholder {
  color: var(--muted);
}

.input:focus {
  border-color: var(--primary);
  background: var(--surface);
  outline: none;
}
</style>
