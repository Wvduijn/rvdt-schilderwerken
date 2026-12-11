import tailwindcss from '@tailwindcss/vite'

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
  },

  runtimeConfig: {
    // Set via NUXT_MAIL_* env vars on the host
    mailApiKey: '',
    mailFrom: 'website@rtschilderwerken.nl',
    mailTo: 'info@rtschilderwerken.nl',
    public: {
      siteUrl: 'https://rtschilderwerken.nl',
    },
  },

  typescript: {
    strict: true,
  },
})
