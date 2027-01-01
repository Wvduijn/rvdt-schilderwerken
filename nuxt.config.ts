import tailwindcss from '@tailwindcss/vite'

// Search engines may only index the site when NUXT_PUBLIC_INDEXABLE=true is set at build time.
// Leave it unset on test URLs; set it on the production site at launch.
const indexable = process.env.NUXT_PUBLIC_INDEXABLE === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  devtools: { enabled: false },
  modules: ['@nuxt/image', '@nuxt/fonts'],
  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'nl' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#000000' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },

  fonts: {
    families: [
      { name: 'Switzer', provider: 'fontshare', weights: ['400 600'] },
    ],
    defaults: { fallbacks: { 'sans-serif': ['Helvetica Neue', 'system-ui'] } },
  },

  image: {
    format: ['avif', 'webp'],
    quality: 78,
    screens: { sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1536, '2xl': 2400 },
  },

  routeRules: {
    '/': { prerender: true },
    ...(indexable ? {} : { '/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } } }),
  },

  runtimeConfig: {
    // Set via NUXT_MAIL_* env vars on the host
    mailApiKey: '',
    mailFrom: 'website@rvdtuijn-schilderwerken.nl',
    mailTo: 'contact@rvdtuijn-schilderwerken.nl',
    public: {
      siteUrl: 'https://rvdtuijn-schilderwerken.nl',
      indexable,
    },
  },

  typescript: {
    strict: true,
  },
})
