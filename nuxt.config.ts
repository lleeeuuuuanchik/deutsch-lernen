// Яндекс.Метрика. Только по https: свой компьютер и проверки в статистику не попадают
const METRIKA = `if(location.protocol==='https:'){(function(m,e,t,r,i,k,a){
m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115857224', 'ym');
ym(115857224, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});}`
// показывать сайт в рамке может только сама Метрика: без этого не откроются записи вебвизора и карта кликов
const FRAMES = "frame-ancestors 'self' https://webvisor.com https://*.webvisor.com https://metrika.yandex.ru https://metrika.yandex.com https://metrica.yandex.com"

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: [
    '@fontsource-variable/onest/index.css',
    '~/assets/main.css',
  ],
  // адреса экранов из app/game/main.js: каждый становится своей страницей и открывается напрямую
  nitro: { prerender: { routes: ['/games', '/words', '/awards', '/set', '/edit', '/import', '/play', '/cards', '/learn', '/test', '/match', '/write', '/catalog', '/shared', '/login', '/signup', '/profile'] }, routeRules: { '/**': { headers: { 'x-content-type-options': 'nosniff', 'content-security-policy': FRAMES, 'referrer-policy': 'strict-origin-when-cross-origin' } }, '/sw.js': { headers: { 'cache-control': 'no-cache' } } } },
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
      script: [{ innerHTML: "try{document.documentElement.dataset.theme=JSON.parse(localStorage['wortschatz-v2']).prefs.theme||''}catch(e){}" }, { innerHTML: METRIKA }],
      noscript: [{ tagPosition: 'bodyClose', innerHTML: '<div><img src="https://mc.yandex.ru/watch/115857224" style="position:absolute; left:-9999px;" alt="" /></div>' }],
      link: [{ rel: 'manifest', href: '/manifest.webmanifest' }, { rel: 'icon', type: 'image/png', href: '/favicon.png' }, { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    },
  },
})
