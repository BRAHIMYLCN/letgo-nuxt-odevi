import type { PageSeo } from '~/types'

/** Sayfa başlığı, açıklaması ve paylaşım (OG) etiketleri. */
export function usePageSeo({ title, description, image }: PageSeo) {
  const { origin } = useRequestURL()
  useSeoMeta({
    title,
    description,
    ogTitle: title ?? `${SITE_NAME} · ${SITE_SLOGAN}`,
    ogDescription: description,
    // Paylaşım görseli tam adres ister
    ogImage: image && new URL(image, origin).href,
  })
}
