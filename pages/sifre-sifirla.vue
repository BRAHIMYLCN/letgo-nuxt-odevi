<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { auth, resetPassword } = useAuth()

usePageSeo({
  title: 'Şifre Sıfırlama',
  description: 'Kayıtlı e-posta adresine şifre sıfırlama bağlantısı gönder.',
})
useSeoMeta({ robots: 'noindex' })

const form = reactive({ email: '' })
const sent = ref(false)
const submitError = ref('')

const { errors, touch, validateAll } = useFormValidation(form, {
  email: [required('E-posta adresi gerekli.'), emailRule()],
})

async function submit() {
  submitError.value = ''
  if (!validateAll()) return
  const result = await resetPassword(form.email)
  if (!result.ok) {
    submitError.value = result.error ?? 'İstek gönderilemedi.'
    return
  }
  sent.value = true
}
</script>

<template>
  <div class="auth-page">
    <header class="head">
      <SectionTitle :level="1">Şifremi unuttum</SectionTitle>
      <p>Kayıtlı e-posta adresini yaz, sıfırlama bağlantısını gönderelim.</p>
    </header>

    <StatusMessage
      v-if="sent"
      icon="check"
      title="Bağlantı gönderildi"
      :text="`${form.email} adresine şifre sıfırlama bağlantısı yollandı. Gelen kutunu ve spam klasörünü kontrol et.`"
    >
      <BaseButton to="/giris" block>Giriş sayfasına dön</BaseButton>
    </StatusMessage>

    <form v-else class="form" novalidate @submit.prevent="submit">
      <div v-if="!auth.configured" class="env-note" role="note">
        <BaseIcon name="alert" :size="18" />
        <p>Firebase ayarları (<code>.env</code>) henüz girilmediği için gerçek e-posta gönderilemez.</p>
      </div>

      <p v-if="submitError" class="submit-error" role="alert">
        <BaseIcon name="alert" :size="15" /> {{ submitError }}
      </p>

      <FormField label="E-posta" for-id="reset-email" :error="errors.email" required>
        <BaseInput
          id="reset-email"
          v-model="form.email"
          type="email"
          inputmode="email"
          label="E-posta"
          placeholder="ornek@eposta.com"
          @blur="touch('email')"
        />
      </FormField>

      <BaseButton type="submit" block :disabled="auth.loading">
        <BaseSpinner v-if="auth.loading" size="sm" label="Gönderiliyor" />
        <span v-else>Sıfırlama bağlantısı gönder</span>
      </BaseButton>
      <BaseButton to="/giris" variant="outline" block>Giriş sayfasına dön</BaseButton>
    </form>
  </div>
</template>

<style scoped>
.auth-page {
  display: grid;
  gap: 16px;
}

.head {
  display: grid;
  gap: 4px;
}

.head p {
  color: var(--muted);
  font-size: 14px;
}

.env-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-small);
  background: var(--info-soft);
  color: var(--info);
  font-size: 13px;
}

.env-note svg {
  flex: none;
  margin-top: 2px;
}

.form {
  display: grid;
  gap: 12px;
}

.submit-error {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  border-radius: var(--radius-small);
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-size: 13px;
}
</style>
