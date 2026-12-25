import type { MaybeRefOrGetter } from 'vue'

interface PageSeo {
  /** Arama sayfasında başlık kelimeyle değişir, o yüzden ref de olabilir */
  title: MaybeRefOrGetter<string>
  description: string
  /** Sitedeki yol: /images/... */
  image?: string
}

/** Sayfa başlığı, açıklaması ve paylaşım (OG) etiketleri. */
export function usePageSeo({ title, description, image }: PageSeo) {
  const { origin } = useRequestURL()
  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    // Paylaşım görseli tam adres ister
    ogImage: image && new URL(image, origin).href,
  })
}
