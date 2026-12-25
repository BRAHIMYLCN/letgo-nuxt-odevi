<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })

const route = useRoute()
const { auth, login, loginAsDemoUser } = useAuth()

usePageSeo({
  title: 'Giriş Yap',
  description: 'Favorilerine, sepetine, adreslerine ve siparişlerine ulaşmak için giriş yap.',
})
useSeoMeta({ robots: 'noindex' })

const showPassword = ref(false)
const submitError = ref('')

const form = reactive({
  email: '',
  password: '',
})

const { errors, touch, validateAll } = useFormValidation(form, {
  email: [required('E-posta adresi gerekli.'), emailRule()],
  password: [required('Şifre gerekli.'), minLength(6, 'Şifre en az 6 karakter olmalı.')],
})

/** Dış URL'ye açık yönlendirme açığı olmasın; yalnız site içi göreli yola izin verilir. */
function safeRedirect(): string {
  const raw = route.query.yonlendir
  const target = typeof raw === 'string' ? raw : ''
  if (target.startsWith('/') && !target.startsWith('//')) return target
  return '/hesabim'
}

async function submit() {
  submitError.value = ''
  if (!validateAll()) return
  const result = await login(form.email, form.password)
  if (!result.ok) {
    submitError.value = result.error ?? 'Giriş yapılamadı.'
    return
  }
  return navigateTo(safeRedirect())
}

async function handleDemo() {
  await loginAsDemoUser()
  return navigateTo(safeRedirect())
}
</script>

<template>
  <div class="auth-page">
    <header class="head">
      <SectionTitle :level="1">Giriş Yap</SectionTitle>
      <p>Hesabına eriş, siparişlerini ve favorilerini yönet.</p>
    </header>

    <div v-if="!auth.configured" class="env-note" role="note">
      <BaseIcon name="alert" :size="18" />
      <div>
        <strong>Firebase ayarı (.env) henüz tanımlanmadı</strong>
        <p>
          Gerçek e-posta/şifre girişi için <code>.env.example</code> dosyasını <code>.env</code>
          olarak kopyalayıp kendi Firebase değerlerini gir. Şimdilik demo test kullanıcısıyla tüm
          akışları deneyebilirsin.
        </p>
      </div>
    </div>

    <form class="form" novalidate @submit.prevent="submit">
      <p v-if="submitError" class="submit-error" role="alert">
        <BaseIcon name="alert" :size="15" /> {{ submitError }}
      </p>

      <FormField label="E-posta" for-id="login-email" :error="errors.email" required>
        <BaseInput
          id="login-email"
          v-model="form.email"
          type="email"
          inputmode="email"
          label="E-posta"
          placeholder="ornek@eposta.com"
          @blur="touch('email')"
        />
      </FormField>

      <FormField label="Şifre" for-id="login-pass" :error="errors.password" required>
        <div class="pass-wrap">
          <BaseInput
            id="login-pass"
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

      <NuxtLink to="/sifre-sifirla" class="forgot">Şifremi unuttum</NuxtLink>

      <BaseButton type="submit" block :disabled="auth.loading">
        <BaseSpinner v-if="auth.loading" size="sm" label="Giriş yapılıyor" />
        <span v-else>Giriş Yap</span>
      </BaseButton>
      <BaseButton to="/kayit" variant="outline" block>Hesabın yok mu? Kayıt Ol</BaseButton>
    </form>

    <div v-if="!auth.configured" class="demo-box">
      <p class="demo-title">Hızlı inceleme (örnek test hesabı)</p>
      <p class="demo-info"><code>test@letgo-odevi.local</code> · 1 örnek adres ve 1 örnek sipariş içerir.</p>
      <BaseButton variant="soft" block @click="handleDemo">
        <BaseIcon name="user" :size="17" /> Demo test kullanıcısıyla devam et
      </BaseButton>
    </div>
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

.env-note p {
  margin-top: 3px;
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

.forgot {
  justify-self: end;
  color: var(--primary-dark);
  font-size: 13px;
  font-weight: 600;
}

.forgot:hover {
  text-decoration: underline;
}

.demo-box {
  display: grid;
  gap: 8px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
}

.demo-title {
  font-size: 13px;
  font-weight: 700;
}

.demo-info {
  color: var(--muted);
  font-size: 12.5px;
}
</style>
