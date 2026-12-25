<script setup lang="ts">
usePageSeo({
  title: 'İletişim',
  description: 'Soru, öneri ve destek taleplerin için iletişim formu ve yardım kanalları.',
})

const toast = useToast()
const links = [{ label: 'Ana sayfa', to: '/' }]

const SUBJECTS = [
  { value: '', label: 'Konu seçin' },
  { value: 'siparis', label: 'Sipariş ve kargo desteği' },
  { value: 'ilan', label: 'İlan veya satıcı bildirimi' },
  { value: 'hesap', label: 'Hesap ve giriş sorunları' },
  { value: 'oneri', label: 'Görüş ve öneri' },
]

const form = reactive({
  fullName: '',
  email: '',
  subject: '',
  message: '',
})
const sent = ref(false)

const { errors, touch, validateAll, resetErrors } = useFormValidation(form, {
  fullName: [required('Ad ve soyad gerekli.'), fullNameRule()],
  email: [required('E-posta adresi gerekli.'), emailRule()],
  subject: [required('Lütfen bir konu seçin.')],
  message: [required('Mesaj alanı boş bırakılamaz.'), minLength(15, 'En az 15 karakter yazın.')],
})

function submit() {
  if (!validateAll()) return
  sent.value = true
  toast.show('Mesajın alındı (simülasyon)')
}

function resetForm() {
  form.fullName = ''
  form.email = ''
  form.subject = ''
  form.message = ''
  resetErrors()
  sent.value = false
}
</script>

<template>
  <div class="contact-page">
    <BreadcrumbNav :links="links" current="İletişim" />

    <header class="head">
      <SectionTitle :level="1">İletişim</SectionTitle>
      <p>Sipariş, ilan veya hesap desteğine ihtiyacın varsa bize yazabilirsin.</p>
    </header>

    <div class="grid">
      <section class="box">
        <StatusMessage
          v-if="sent"
          icon="check"
          title="Mesajın bize ulaştı"
          text="Bu form eğitim projesi kapsamında simüle edilmektedir; geri bildirimin için teşekkürler."
        >
          <BaseButton variant="soft" @click="resetForm">Yeni mesaj yaz</BaseButton>
        </StatusMessage>

        <form v-else class="form" novalidate @submit.prevent="submit">
          <SectionTitle>Bize yaz</SectionTitle>

          <div class="row">
            <FormField label="Ad soyad" for-id="c-name" :error="errors.fullName" required>
              <BaseInput
                id="c-name"
                v-model="form.fullName"
                label="Ad soyad"
                placeholder="Adın ve soyadın"
                @blur="touch('fullName')"
              />
            </FormField>

            <FormField label="E-posta" for-id="c-email" :error="errors.email" required>
              <BaseInput
                id="c-email"
                v-model="form.email"
                type="email"
                inputmode="email"
                label="E-posta"
                placeholder="ornek@eposta.com"
                @blur="touch('email')"
              />
            </FormField>
          </div>

          <FormField label="Konu" for-id="c-subject" :error="errors.subject" required>
            <BaseSelect
              id="c-subject"
              v-model="form.subject"
              label="Konu"
              :options="SUBJECTS"
              class="subject-select"
              @blur="touch('subject')"
            />
          </FormField>

          <FormField label="Mesajın" for-id="c-msg" :error="errors.message" required>
            <textarea
              id="c-msg"
              v-model="form.message"
              class="textarea"
              rows="5"
              placeholder="Sorunu veya önerini kısaca anlat..."
              @blur="touch('message')"
            />
          </FormField>

          <BaseButton type="submit">Mesajı gönder</BaseButton>
        </form>
      </section>

      <aside class="side">
        <div class="box">
          <SectionTitle :level="3">Destek bilgileri</SectionTitle>
          <dl class="channels">
            <div>
              <dt>Çalışma saatleri</dt>
              <dd>Hafta içi 09:00 – 18:00</dd>
            </div>
            <div>
              <dt>Destek e-postası</dt>
              <dd>destek@ornek-letgo-odevi.local</dd>
            </div>
            <div>
              <dt>Hızlı yanıt</dt>
              <dd>
                Sık sorulan konular için
                <NuxtLink to="/sss">SSS sayfasına</NuxtLink> bakabilirsin.
              </dd>
            </div>
          </dl>
        </div>

        <div class="box">
          <SectionTitle :level="3">İlgili sayfalar</SectionTitle>
          <ul class="quick-links">
            <li><NuxtLink to="/iade">İade ve değişim koşulları</NuxtLink></li>
            <li><NuxtLink to="/gizlilik">Gizlilik politikası</NuxtLink></li>
            <li><NuxtLink to="/kullanim-kosullari">Kullanım koşulları</NuxtLink></li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.contact-page {
  display: grid;
  gap: 20px;
}

.head {
  display: grid;
  gap: 6px;
}

.head p {
  color: var(--muted);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(260px, 1fr);
  align-items: start;
  gap: 20px;
}

.side {
  display: grid;
  gap: 16px;
}

.box {
  display: grid;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.form {
  display: grid;
  gap: 14px;
}

.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form .subject-select {
  width: 100%;
  border-radius: var(--radius-small);
}

.textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-small);
  background: var(--field);
  font: inherit;
  font-size: 14px;
  resize: vertical;
}

.textarea:focus {
  border-color: var(--primary);
  background: var(--surface);
  outline: none;
}

.channels {
  display: grid;
  gap: 10px;
  font-size: 14px;
}

.channels dt {
  color: var(--muted);
  font-size: 13px;
}

.channels dd {
  font-weight: 500;
}

.channels a,
.quick-links a {
  color: var(--primary-dark);
  text-decoration: underline;
}

.quick-links {
  display: grid;
  gap: 8px;
  font-size: 14px;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 600px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
