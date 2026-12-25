<script setup lang="ts">
/** Ödeme düzeninin sade üst çubuğu ve 4 adımlı ilerleme göstergesi. */
const route = useRoute()

const STEPS = [
  { id: 'adres', label: 'Adres', path: '/odeme/adres' },
  { id: 'kargo', label: 'Kargo', path: '/odeme/kargo' },
  { id: 'kart', label: 'Ödeme', path: '/odeme/kart' },
  { id: 'onay', label: 'Onay', path: '/odeme/onay' },
] as const

const activeIndex = computed(() => {
  const index = STEPS.findIndex((step) => route.path.startsWith(step.path))
  return index === -1 ? 0 : index
})
</script>

<template>
  <header class="checkout-header">
    <div class="container inner">
      <AppLogo />

      <nav class="steps" aria-label="Ödeme adımları">
        <ol>
          <li
            v-for="(step, index) in STEPS"
            :key="step.id"
            :class="{ done: index < activeIndex, active: index === activeIndex }"
            :aria-current="index === activeIndex ? 'step' : undefined"
          >
            <span class="badge">
              <BaseIcon v-if="index < activeIndex" name="check" :size="14" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span class="label">{{ step.label }}</span>
          </li>
        </ol>
      </nav>

      <NuxtLink v-if="activeIndex < 3" to="/sepet" class="back">
        <BaseIcon name="chevron-left" :size="16" />
        <span>Sepete dön</span>
      </NuxtLink>
    </div>
  </header>
</template>

<style scoped>
.checkout-header {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 68px;
  padding-block: 10px;
}

.steps ol {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.steps li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
}

.badge {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--field);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
}

.active {
  color: var(--text);
  font-weight: 700;
}

.active .badge {
  background: var(--primary);
  color: #fff;
}

.done {
  color: var(--success);
}

.done .badge {
  background: var(--success-soft);
  color: var(--success);
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.back:hover {
  color: var(--primary-dark);
}

@media (max-width: 900px) {
  .inner {
    flex-wrap: wrap;
    row-gap: 10px;
  }

  .steps {
    order: 3;
    flex-basis: 100%;
    padding-top: 8px;
    border-top: 1px solid var(--line);
  }

  .steps ol {
    justify-content: space-between;
    gap: 8px;
  }
}

@media (max-width: 600px) {
  .steps li {
    gap: 5px;
    font-size: 12px;
  }

  .badge {
    width: 22px;
    height: 22px;
    font-size: 11px;
  }
}
</style>
