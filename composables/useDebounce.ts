import type { Ref } from 'vue'

/** Değer durulunca güncellenen kopya: her tuşta değil, yazma bitince istek atılır. */
export function useDebounce<T>(source: Ref<T>, delay = 250): Readonly<Ref<T>> {
  const debounced = shallowRef(source.value)
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => (debounced.value = value), delay)
  })
  onScopeDispose(() => clearTimeout(timer))

  return debounced
}
