import { CATALOG, INDEX, packUrl } from './app/game/pages.js'
import { SCREENS } from './app/game/paths.js'

// Яндекс.Метрика. Только по https (свой компьютер и проверки в статистику не попадают) и пока человек её не отключил: ключ пишет setCook() из main.js
const METRIKA = `window.metrika=function(){if(location.protocol!=='https:'||window.ym||location.pathname==='/reset')return;(function(m,e,t,r,i,k,a){
m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115857224', 'ym');
var u=location.href.replace(/([?&])s=[^&#]*/,'$1').replace(/([?&]set=)(?!(?:all|hard)(?:&|$))(?:sh-[^&#]*|[a-z0-9]+(?=&|#|$))/,'$1own');
ym(115857224, 'init', {defer:true, ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: u, accurateTrackBounce:true, trackLinks:true});
ym(115857224, 'hit', u, {title: document.title, referer: document.referrer});};
var off;try{off=localStorage['wortschatz-cookies']==='0'}catch(e){}if(!off)metrika();`
// Первый просмотр отправляем сами и сразу: позже в заголовке вкладки будет название своего набора. Из адреса убраны ссылки на чужие наборы и id своих.
// Дальше просмотры и цели отправляет app/composables/useAnalytics.ts
// показывать сайт в рамке может только сама Метрика: без этого не откроются записи вебвизора и карта кликов
const FRAMES = "frame-ancestors 'self' https://webvisor.com https://*.webvisor.com https://metrika.yandex.ru https://metrika.yandex.com https://metrica.yandex.com"

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: [
    '@fontsource-variable/onest/index.css',
    '~/assets/main.css',
  ],
  // каждый экран и каждая тема становятся своей страницей, которую сразу читает поисковик
  // общий с сайтом код из shared: без этого режим разработки ищет его не в той папке
  nitro: { externals: { inline: [/\/shared\//] }, prerender: { routes: [...SCREENS, ...CATALOG.map(packUrl), ...INDEX, '/sitemap.xml'] }, routeRules: { '/catalog/leute': { redirect: { to: '/catalog/a1-leute', statusCode: 301 } }, '/catalog/beruf': { redirect: { to: '/catalog/a1-beruf', statusCode: 301 } }, '/**': { headers: { 'x-content-type-options': 'nosniff', 'content-security-policy': FRAMES, 'referrer-policy': 'strict-origin-when-cross-origin' } }, '/img/**': { headers: { 'cache-control': 'public, max-age=604800' } }, '/voice/**': { headers: { 'cache-control': 'public, max-age=2592000' } }, '/sw.js': { headers: { 'cache-control': 'no-cache' } } } },
  // голос для своих слов работает в отдельном потоке; движок сам подгружает свои файлы, поэтому Vite его не пересобирает
  vite: { worker: { format: 'es' }, optimizeDeps: { exclude: ['onnxruntime-web'], include: ['@diffusionstudio/piper-wasm/build/piper_phonemize.js'] } },
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Umlautik — немецкие слова',
      viewport: 'width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content',
      meta: [
        { name: 'theme-color', content: '#f3f5f7' },
      ],
      // выбранная тема ставится до первой отрисовки, чтобы страница не мигала
      script: [{ innerHTML: "try{document.documentElement.dataset.theme=JSON.parse(localStorage['wortschatz-v2']).prefs.theme||'light'}catch(e){}" }, { innerHTML: METRIKA }],
      noscript: [{ innerHTML: '<style>.boot{display:none}</style>' }, { tagPosition: 'bodyClose', innerHTML: '<div><img src="https://mc.yandex.ru/watch/115857224" style="position:absolute; left:-9999px;" alt="" /></div>' }],
      link: [{ rel: 'manifest', href: '/manifest.webmanifest' }, { rel: 'icon', type: 'image/png', href: '/favicon.png' }, { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    },
  },
})
