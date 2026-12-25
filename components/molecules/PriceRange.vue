<script setup lang="ts">
const props = defineProps<{ min?: number; max?: number }>()
const emit = defineEmits<{ apply: [range: { min?: number; max?: number }] }>()

const minText = ref('')
const maxText = ref('')
const error = ref('')

// Filtre dışarıdan değişince (temizle, geri tuşu) kutular da değişsin
watch(
  () => [props.min, props.max],
  ([min, max]) => {
    minText.value = min?.toString() ?? ''
    maxText.value = max?.toString() ?? ''
    error.value = ''
  },
  { immediate: true },
)

/** "10.000 TL" → 10000, "999,99" → 999 (kuruş atılır), boş kutu → undefined, "-5" ya da "1a2" → NaN */
function toNumber(text: string) {
  const plain = text.replace(/\s|TL|₺/gi, '')
  if (!plain) return undefined
  if (!/^\d[\d.,]*$/.test(plain)) return Number.NaN
  return Number(plain.replace(/[.,]\d{0,2}$/, '').replace(/\D/g, ''))
}

function apply() {
  const min = toNumber(minText.value)
  const max = toNumber(maxText.value)
  if (Number.isNaN(min) || Number.isNaN(max)) {
    error.value = 'Fiyatı yalnız rakamla yaz.'
    return
  }
  if (min !== undefined && max !== undefined && min > max) {
    error.value = 'En düşük fiyat, en yüksekten büyük olamaz.'
    return
  }
  error.value = ''
  emit('apply', { min, max })
}
</script>

<template>
  <form class="range" @submit.prevent="apply">
    <h3>Fiyat (TL)</h3>
    <div class="fields">
      <BaseInput v-model="minText" label="En düşük fiyat" placeholder="En az" inputmode="numeric" />
      <BaseInput v-model="maxText" label="En yüksek fiyat" placeholder="En çok" inputmode="numeric" />
    </div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <BaseButton type="submit" variant="soft" block>Fiyatı uygula</BaseButton>
  </form>
</template>

<style scoped>
.range {
  display: grid;
  gap: 8px;
}

h3 {
  font-size: inherit;
  font-weight: 600;
}

.fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.error {
  color: var(--primary-dark);
  font-size: 13px;
}
</style>
