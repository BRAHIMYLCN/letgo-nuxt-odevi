export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  telemetry: false,

  modules: ['@pinia/nuxt'],
  css: [
    '@fontsource-variable/rubik',
    '@fontsource/lobster-two/700-italic.css',
    '~/assets/css/main.css',
  ],

  // Dosya adı neyse bileşen adı odur: molecules/ProductCard.vue → <ProductCard>
  components: [{ path: '~/components', pathPrefix: false }],

  typescript: { strict: true },

  runtimeConfig: {
    public: {
      // NUXT_PUBLIC_API_BASE ile değiştirilebilir
      apiBase: 'http://localhost:3001/api',
      // Firebase Web ayarları (.env içinden NUXT_PUBLIC_FIREBASE_* ile doldurulur)
      // Boş bırakılırsa site yine açılır ve demo test modu kullanılabilir
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
    },
  },

  routeRules: {
    // Katalog ve ilan sayfaları SEO + hızlı ilk boyama için sunucuda çizilir (SSR)
    '/': { ssr: true },
    '/ara': { ssr: true },
    '/kategori/**': { ssr: true },
    '/marka/**': { ssr: true },
    '/kampanya/**': { ssr: true },
    '/urun/**': { ssr: true },
    '/satici/**': { ssr: true },
    // Bilgi sayfaları seyrek değişir; build sırasında statik HTML üretilir (SSG)
    '/hakkimizda': { prerender: true },
    '/sss': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik': { prerender: true },
    '/iade': { prerender: true },
    '/kullanim-kosullari': { prerender: true },
    // Kullanıcıya özel sepet, ödeme, kimlik, hesap, ilan verme ve favori sayfaları yalnız tarayıcıda çalışır (CSR)
    '/favoriler': { ssr: false },
    '/sepet': { ssr: false },
    '/odeme/**': { ssr: false },
    '/ilan-ver': { ssr: false },
    '/giris': { ssr: false },
    '/kayit': { ssr: false },
    '/sifre-sifirla': { ssr: false },
    '/hesabim': { ssr: false },
    '/hesabim/**': { ssr: false },
  },

  nitro: {
    prerender: {
      // "?sayfa=2" gibi adresler ayrı dosya olamaz. Hepsi aynı önbellek dosyasına
      // yazmaya çalıştığı için Windows'ta generate EPERM hatası veriyordu.
      ignore: [(path: string) => path.includes('?')],
    },
  },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'tr' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#ff3f55' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
