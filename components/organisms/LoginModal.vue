<script setup lang="ts">
/** Üst çubuktan ve yorum alanından açılan gerçek letgo ("Hadi Başlayalım") tarzı giriş penceresi. */
const ui = useUiStore()
const { auth, login, loginAsDemoUser } = useAuth()
const route = useRoute()

const dialog = useTemplateRef('dialog')
const showPassword = ref(false)
const submitError = ref('')

const form = reactive({
  email: '',
  password: '',
})

const { errors, touch, validateAll, resetErrors } = useFormValidation(form, {
  email: [required('E-posta adresi gerekli.'), emailRule()],
  password: [required('Şifre gerekli.'), minLength(6, 'Şifre en az 6 karakter olmalı.')],
})

function resetModalState() {
  form.password = ''
  showPassword.value = false
  submitError.value = ''
  resetErrors()
}

watch(
  () => ui.loginOpen,
  (open) => {
    resetModalState()
    if (open) {
      dialog.value?.showModal()
    } else {
      dialog.value?.close()
    }
  },
  // İçerik v-if="ui.loginOpen" ile yerleştikten sonra açılır; ilk odak doğru seçilir
  { flush: 'post' },
)

watch(
  () => route.path,
  () => close(),
)

function close() {
  resetModalState()
  ui.loginOpen = false
}

async function submit() {
  submitError.value = ''
  if (!validateAll()) return
  const result = await login(form.email, form.password)
  if (!result.ok) {
    submitError.value = result.error ?? 'Giriş yapılamadı.'
    return
  }
  form.password = ''
  close()
}

async function handleDemo() {
  await loginAsDemoUser()
  close()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="modal"
    aria-label="Hadi Başlayalım"
    @close="close"
    @click.self="close"
  >
    <div v-if="ui.loginOpen" class="panel">
      <header class="head">
        <SectionTitle :level="2">Hadi Başlayalım</SectionTitle>
        <IconButton label="Kapat" @click="close">
          <BaseIcon name="close" />
        </IconButton>
      </header>

      <div class="body">
        <div class="hero-intro">
          <!-- Özgün sıcak karşılama rozeti -->
          <svg class="welcome-art" viewBox="0 0 120 76" fill="none" aria-hidden="true">
            <circle cx="60" cy="40" r="32" fill="#ffe8cc" />
            <circle cx="26" cy="24" r="7" fill="#ff3f55" />
            <circle cx="96" cy="22" r="6" fill="#38bdf8" />
            <circle cx="94" cy="54" r="5" fill="#22c55e" />
            <rect x="43" y="13" width="34" height="52" rx="7" fill="#d6243b" transform="rotate(-6 60 39)" />
            <rect x="47" y="19" width="26" height="38" rx="4" fill="#fff" transform="rotate(-6 60 38)" />
            <circle cx="60" cy="36" r="8" fill="#ffecee" />
            <path d="M56 36l3 3 6-6" stroke="#d6243b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <p class="welcome-title">Aradığın ne varsa {{ SITE_NAME }}'da!</p>
          <p class="subtitle">
            Hesaplı alışveriş, favorilerin, sepetin ve siparişlerin tek yerde seni bekliyor.
          </p>
        </div>

        <div v-if="!auth.configured" class="env-note" role="note">
          <BaseIcon name="alert" :size="18" />
          <div>
            <strong>Firebase ayarı (.env) henüz boş</strong>
            <p>
              Gerçek giriş için <code>.env.example</code> dosyasını kopyalayıp kendi Firebase
              bilgilerini gir. Şimdilik demo test kullanıcısıyla tüm hesap akışını deneyebilirsin.
            </p>
          </div>
        </div>

        <form class="form" novalidate @submit.prevent="submit">
          <p v-if="submitError" class="submit-error" role="alert">
            <BaseIcon name="alert" :size="15" /> {{ submitError }}
          </p>

          <FormField label="E-posta" for-id="lm-email" :error="errors.email" required>
            <BaseInput
              id="lm-email"
              v-model="form.email"
              type="email"
              inputmode="email"
              label="E-posta"
              placeholder="ornek@eposta.com"
              @blur="touch('email')"
            />
          </FormField>

          <FormField label="Şifre" for-id="lm-pass" :error="errors.password" required>
            <div class="pass-wrap">
              <BaseInput
                id="lm-pass"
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

          <NuxtLink to="/sifre-sifirla" class="forgot" @click="close">Şifremi unuttum</NuxtLink>

          <BaseButton type="submit" block :disabled="auth.loading">
            <BaseSpinner v-if="auth.loading" size="sm" label="Giriş yapılıyor" />
            <span v-else>Giriş Yap</span>
          </BaseButton>
          <BaseButton to="/kayit" variant="outline" block class="register-btn" @click="close">
            Kayıt Ol
          </BaseButton>
        </form>

        <BaseButton v-if="!auth.configured" variant="soft" block @click="handleDemo">
          <BaseIcon name="user" :size="17" />
          <span>Demo test kullanıcısıyla devam et</span>
        </BaseButton>

        <p class="legal">
          Devam ederek
          <NuxtLink to="/kullanim-kosullari" @click="close">Kullanım Koşulları</NuxtLink> ve
          <NuxtLink to="/gizlilik" @click="close">Gizlilik Politikası</NuxtLink>'nı kabul etmiş
          olursun.
        </p>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.modal {
  width: min(468px, calc(100vw - 24px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: var(--surface);
  color: inherit;
  box-shadow: var(--shadow);
  overflow: hidden;
}

.modal::backdrop {
  background: rgb(12 18 28 / 52%);
}

.panel {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 32px);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 14px 12px 22px;
  border-bottom: 1px solid var(--line);
}

.body {
  display: grid;
  gap: 14px;
  padding: 18px 24px 22px;
  overflow-y: auto;
}

.hero-intro {
  display: grid;
  justify-items: center;
  gap: 6px;
  text-align: center;
}

.welcome-art {
  width: 112px;
  height: 70px;
}

.welcome-title {
  font-size: 18px;
  font-weight: 800;
  color: var(--text);
}

.subtitle {
  max-width: 38ch;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.45;
}

.env-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-small);
  background: var(--info-soft);
  color: var(--info);
  font-size: 12.5px;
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
  gap: 11px;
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

.toggle-pass:hover {
  color: var(--primary-dark);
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

.form .register-btn {
  border-color: var(--primary-btn);
  color: var(--primary-dark);
}

.legal {
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.45;
  text-align: center;
}

.legal a {
  color: var(--text);
  font-weight: 600;
  text-decoration: underline;
}
</style>
