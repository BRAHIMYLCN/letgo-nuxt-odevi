<script setup lang="ts">
import type { Address } from '~/types'

/** Ödeme ve /hesabim/adresler arasında ortak kullanılan adres ekle/düzenle penceresi. */
const props = withDefaults(defineProps<{ address?: Address | null }>(), { address: null })
const emit = defineEmits<{ saved: [address: Address] }>()
const open = defineModel<boolean>({ required: true })

const catalog = useCatalogStore()
const checkout = useCheckoutStore()
const auth = useAuthStore()
const toast = useToast()
const route = useRoute()

const dialog = useTemplateRef('dialog')

const FALLBACK_CITIES = [
  'Adana', 'Ankara', 'Antalya', 'Bursa', 'Denizli', 'Eskişehir', 'Gaziantep',
  'İstanbul', 'İzmir', 'Kayseri', 'Kocaeli', 'Konya', 'Mersin', 'Muğla', 'Samsun', 'Trabzon', 'Yalova',
]

const cityOptions = computed(() => {
  const list = catalog.cities.length ? catalog.cities : FALLBACK_CITIES
  return [{ value: '', label: 'Şehir seçin' }, ...list.map((name) => ({ value: name, label: name }))]
})

const form = reactive({
  title: '',
  fullName: '',
  phone: '',
  city: '',
  district: '',
  postalCode: '',
  detail: '',
})
const isDefault = ref(true)

const { errors, touch, validateAll, resetErrors } = useFormValidation(form, {
  title: [required('Adres başlığı gerekli (ör. Ev, İş).'), minLength(2)],
  fullName: [required('Ad ve soyad gerekli.'), fullNameRule()],
  phone: [required('Telefon numarası gerekli.'), phoneRule()],
  city: [required('Şehir seçin.')],
  district: [required('İlçe adı gerekli.'), minLength(2)],
  postalCode: [postalCodeRule()],
  detail: [required('Açık adres gerekli.'), minLength(10, 'En az 10 karakter açık adres girin.')],
})

function fillForm() {
  resetErrors()
  if (props.address) {
    form.title = props.address.title
    form.fullName = props.address.fullName
    form.phone = props.address.phone
    form.city = props.address.city
    form.district = props.address.district
    form.postalCode = props.address.postalCode
    form.detail = props.address.detail
    isDefault.value = props.address.isDefault
  } else {
    form.title = ''
    form.fullName = ''
    form.phone = ''
    form.city = ''
    form.district = ''
    form.postalCode = ''
    form.detail = ''
    isDefault.value = checkout.addresses.length === 0
  }
}

watch(open, (value) => {
  if (value) {
    fillForm()
    dialog.value?.showModal()
  } else {
    dialog.value?.close()
  }
})

watch(
  () => route.fullPath,
  () => (open.value = false),
)

function submit() {
  if (!validateAll()) return
  const saved = checkout.saveAddress(
    {
      title: form.title,
      fullName: form.fullName,
      phone: form.phone,
      city: form.city,
      district: form.district,
      postalCode: form.postalCode,
      detail: form.detail,
      isDefault: isDefault.value,
    },
    props.address?.id,
    auth.user?.uid || props.address?.userId,
  )
  toast.show(props.address ? 'Adres güncellendi' : 'Yeni adres eklendi')
  emit('saved', saved)
  open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    class="modal"
    :aria-label="address ? 'Adresi düzenle' : 'Yeni adres ekle'"
    @close="open = false"
    @click.self="open = false"
  >
    <div v-if="open" class="panel">
      <header class="head">
        <SectionTitle>{{ address ? 'Adresi düzenle' : 'Yeni adres ekle' }}</SectionTitle>
        <IconButton label="Kapat" @click="open = false">
          <BaseIcon name="close" />
        </IconButton>
      </header>

      <form class="form" novalidate @submit.prevent="submit">
        <div class="grid">
          <FormField label="Adres başlığı" for-id="adr-title" :error="errors.title" required>
            <BaseInput
              id="adr-title"
              v-model="form.title"
              label="Adres başlığı"
              placeholder="Ev, İş, Aile evi..."
              @blur="touch('title')"
            />
          </FormField>

          <FormField label="Ad soyad" for-id="adr-name" :error="errors.fullName" required>
            <BaseInput
              id="adr-name"
              v-model="form.fullName"
              label="Ad soyad"
              placeholder="Teslim alacak kişi"
              @blur="touch('fullName')"
            />
          </FormField>
        </div>

        <div class="grid">
          <FormField label="Telefon" for-id="adr-phone" :error="errors.phone" required>
            <BaseInput
              id="adr-phone"
              v-model="form.phone"
              type="tel"
              inputmode="tel"
              label="Telefon"
              placeholder="05XX XXX XX XX"
              @blur="touch('phone')"
            />
          </FormField>

          <FormField label="Posta kodu" for-id="adr-postal" :error="errors.postalCode" hint="İsteğe bağlı (5 rakam)">
            <BaseInput
              id="adr-postal"
              v-model="form.postalCode"
              inputmode="numeric"
              label="Posta kodu"
              placeholder="34710"
              maxlength="5"
              @blur="touch('postalCode')"
            />
          </FormField>
        </div>

        <div class="grid">
          <FormField label="Şehir" for-id="adr-city" :error="errors.city" required>
            <BaseSelect
              id="adr-city"
              v-model="form.city"
              label="Şehir"
              :options="cityOptions"
              class="city-select"
              @blur="touch('city')"
            />
          </FormField>

          <FormField label="İlçe" for-id="adr-district" :error="errors.district" required>
            <BaseInput
              id="adr-district"
              v-model="form.district"
              label="İlçe"
              placeholder="Kadıköy"
              @blur="touch('district')"
            />
          </FormField>
        </div>

        <FormField label="Açık adres" for-id="adr-detail" :error="errors.detail" required>
          <textarea
            id="adr-detail"
            v-model="form.detail"
            class="textarea"
            rows="3"
            placeholder="Mahalle, cadde/sokak, bina ve daire numarası"
            @blur="touch('detail')"
          />
        </FormField>

        <BaseCheckbox v-model="isDefault" label="Varsayılan teslimat adresi olarak kaydet" />

        <div class="actions">
          <BaseButton variant="outline" @click="open = false">Vazgeç</BaseButton>
          <BaseButton type="submit">
            {{ address ? 'Değişiklikleri kaydet' : 'Adresi kaydet' }}
          </BaseButton>
        </div>
      </form>
    </div>
  </dialog>
</template>

<style scoped>
.modal {
  width: min(560px, calc(100vw - 24px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 0;
  border-radius: var(--radius);
  background: var(--surface);
  color: inherit;
  box-shadow: var(--shadow);
  overflow: hidden;
}

.modal::backdrop {
  background: rgb(0 0 0 / 50%);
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
  padding: 12px 12px 12px 20px;
  border-bottom: 1px solid var(--line);
}

.form {
  display: grid;
  gap: 14px;
  padding: 18px 20px 20px;
  overflow-y: auto;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form .city-select {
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

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 6px;
}

@media (max-width: 600px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .actions {
    flex-direction: column-reverse;
  }

  .actions > * {
    width: 100%;
  }
}
</style>
