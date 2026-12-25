import type { ValidationRule } from '~/types'

/**
 * Giriş, kayıt, adres ve ödeme formları için ortak doğrulama composable'ı.
 * Alan ilk dokunuşta veya gönderimde denetlenir; kullanıcı düzeltirken hata anında kalkar.
 */
export function useFormValidation<T extends Record<string, string>>(
  values: T,
  rules: Partial<{ [K in keyof T]: ValidationRule<string>[] }>,
) {
  const keys = Object.keys(rules) as (keyof T & string)[]
  const errors = reactive<Record<string, string>>(
    Object.fromEntries(keys.map((key) => [key, ''])),
  )
  const touched = reactive<Record<string, boolean>>(
    Object.fromEntries(keys.map((key) => [key, false])),
  )

  function validateField(field: keyof T & string): boolean {
    const fieldRules = rules[field] ?? []
    const value = values[field] ?? ''
    for (const rule of fieldRules) {
      const message = rule(value)
      if (message) {
        errors[field] = message
        return false
      }
    }
    errors[field] = ''
    return true
  }

  function touch(field: keyof T & string) {
    touched[field] = true
    validateField(field)
  }

  function validateAll(): boolean {
    let valid = true
    for (const key of keys) {
      touched[key] = true
      if (!validateField(key)) valid = false
    }
    return valid
  }

  function resetErrors() {
    for (const key of keys) {
      errors[key] = ''
      touched[key] = false
    }
  }

  // Dokunulmuş alanlarda kullanıcı düzeltme yaparken hata mesajı anında yenilenir
  for (const key of keys) {
    watch(
      () => values[key],
      () => {
        if (touched[key]) validateField(key)
      },
    )
  }

  const isValid = computed(() => keys.every((key) => !errors[key]))

  return { errors, touched, isValid, validateField, touch, validateAll, resetErrors }
}
