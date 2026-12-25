<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const { auth, register } = useAuth()

usePageSeo({
  title: 'Kayıt Ol',
  description: 'Yeni hesap oluştur, siparişlerini ve favorilerini her yerden takip et.',
})
useSeoMeta({ robots: 'noindex' })

const showPassword = ref(false)
const accepted = ref(false)
const termsError = ref('')
const submitError = ref('')

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const { errors, touch, validateAll } = useFormValidation(form, {
  fullName: [required('Ad ve soyad gerekli.'), fullNameRule()],
  email: [required('E-posta adresi gerekli.'), emailRule()],
  password: [required('Şifre gerekli.'), minLength(6, 'Şifre en az 6 karakter olmalı.')],
  confirmPassword: [
    required('Şifre tekrarı gerekli.'),
    matchesRule(() => form.password, 'Şifreler birbiriyle eşleşmiyor.'),
  ],
})

watch(accepted, (value) => {
  if (value) termsError.value = ''
})

async function submit() {
  submitError.value = ''
  const valid = validateAll()
  termsError.value = accepted.value ? '' : 'Devam etmek için kullanım koşullarını onaylamalısın.'
  if (!valid || !accepted.value) return

  const result = await register(form.fullName, form.email, form.password)
  if (!result.ok) {
    submitError.value = result.error ?? 'Kayıt tamamlanamadı.'
    return
  }
  return navigateTo('/hesabim')
}
</script>

<template>
  <div class="auth-page">
    <header class="head">
      <SectionTitle :level="1">Kayıt Ol</SectionTitle>
      <p>Bir dakikada hesabını aç ve alışverişe başla.</p>
    </header>

    <div v-if="!auth.configured" class="env-note" role="note">
      <BaseIcon name="alert" :size="18" />
      <p>
        Firebase ayarları (<code>.env</code>) boş olduğu için yeni bulut kaydı kapalı. İnceleme için
        <NuxtLink to="/giris">giriş sayfasındaki demo test kullanıcısını</NuxtLink> kullanabilirsin.
      </p>
    </div>

    <form class="form" novalidate @submit.prevent="submit">
      <p v-if="submitError" class="submit-error" role="alert">
        <BaseIcon name="alert" :size="15" /> {{ submitError }}
      </p>

      <FormField label="Ad soyad" for-id="reg-name" :error="errors.fullName" required>
        <BaseInput
          id="reg-name"
          v-model="form.fullName"
          label="Ad soyad"
          placeholder="Adın ve soyadın"
          @blur="touch('fullName')"
        />
      </FormField>

      <FormField label="E-posta" for-id="reg-email" :error="errors.email" required>
        <BaseInput
          id="reg-email"
          v-model="form.email"
          type="email"
          inputmode="email"
          label="E-posta"
          placeholder="ornek@eposta.com"
          @blur="touch('email')"
        />
      </FormField>

      <FormField label="Şifre" for-id="reg-pass" :error="errors.password" required>
        <div class="pass-wrap">
          <BaseInput
            id="reg-pass"
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            label="Şifre"
            placeholder="En az 6 karakter"
            @blur="touch('password')"
          />
          <button
            type="button"
            class="toggle-pass"
            :aria-label="showPassword ? 'Parola görünürlüğünü gizle' : 'Parola görünürlüğünü aç'"
            @click="showPassword = !showPassword"
          >
            <BaseIcon name="eye" :size="18" />
          </button>
        </div>
      </FormField>

      <FormField
        label="Şifre tekrarı"
        for-id="reg-confirm"
        :error="errors.confirmPassword"
        required
      >
        <BaseInput
          id="reg-confirm"
          v-model="form.confirmPassword"
          :type="showPassword ? 'text' : 'password'"
          label="Şifre tekrarı"
          placeholder="Şifreni tekrar yaz"
          @blur="touch('confirmPassword')"
        />
      </FormField>

      <div class="terms">
        <BaseCheckbox
          v-model="accepted"
          label="Kullanım koşullarını ve gizlilik politikasını kabul ediyorum."
        />
        <p v-if="termsError" class="terms-error" role="alert">
          <BaseIcon name="alert" :size="14" /> {{ termsError }}
        </p>
      </div>

      <BaseButton type="submit" block :disabled="auth.loading">
        <BaseSpinner v-if="auth.loading" size="sm" label="Hesap oluşturuluyor" />
        <span v-else>Kayıt Ol</span>
      </BaseButton>
      <BaseButton to="/giris" variant="outline" block>Zaten hesabın var mı? Giriş Yap</BaseButton>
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
  line-height: 1.45;
}

.env-note svg {
  flex: none;
  margin-top: 2px;
}

.env-note a {
  font-weight: 700;
  text-decoration: underline;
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

.pass-wrap {
  position: relative;
}

.pass-wrap :deep(input) {
  padding-right: 42px;
}

.toggle-pass {
  position: absolute;
  top: 4px;
  right: 4px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
}

.terms {
  display: grid;
  gap: 6px;
}

.terms-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--primary-dark);
  font-size: 13px;
}
</style>
