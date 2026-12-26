export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: [
    '@fontsource-variable/onest/index.css',
    '~/assets/main.css',
  ],
  // адреса экранов из app/game/main.js: каждый становится своей страницей и открывается напрямую
  nitro: { prerender: { routes: ['/games', '/words', '/awards', '/set', '/edit', '/import', '/play', '/cards', '/learn', '/test', '/match', '/write', '/catalog', '/shared', '/login', '/signup', '/profile'] }, routeRules: { '/**': { headers: { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin' } }, '/sw.js': { headers: { 'cache-control': 'no-cache' } } } },
  // голос для своих слов работает в отдельном потоке; движок сам подгружает свои файлы, поэтому Vite его не пересобирает
  vite: { worker: { format: 'es' }, optimizeDeps: { exclude: ['onnxruntime-web'], include: ['@diffusionstudio/piper-wasm/build/piper_phonemize.js'] } },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Umlautik — немецкие слова',
      viewport: 'width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content',
      meta: [
        { name: 'theme-color', content: '#f3f5f7', media: '(prefers-color-scheme:light)' }, { name: 'theme-color', content: '#05151b', media: '(prefers-color-scheme:dark)' },
        { name: 'description', content: 'Немецкие слова с переводом на русский: тренировка с интервальным повторением, игры на артикли, слух и порядок слов, карточки и тесты.' },
      ],
      // выбранная тема ставится до первой отрисовки, чтобы страница не мигала
      script: [{ innerHTML: "try{document.documentElement.dataset.theme=JSON.parse(localStorage['wortschatz-v2']).prefs.theme||''}catch(e){}" }],
      link: [{ rel: 'manifest', href: '/manifest.webmanifest' }, { rel: 'icon', type: 'image/png', href: '/favicon.png' }, { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    },
  },
})
