<script setup lang="ts">
// Игра сама рисует содержимое #app и живёт на localStorage, поэтому грузится только в браузере.
// Сервер кладёт под заставку текст страницы: его читают поисковики, пока сайт не запустился
let html: string | undefined
if (import.meta.server) {
  const { metaOf, serverHtml, ldOf, packBy, SITE } = await import('~/game/pages.js')
  const { SCREENS } = await import('~/game/paths.js')
  const path = useRequestURL().pathname.replace(/\/+$/, '') || '/'
  const m = metaOf(path), url = SITE + path
  if (!m && !SCREENS.includes(path) && !packBy(path.replace('/catalog/', ''))) setResponseStatus(useRequestEvent()!, 404)
  html = serverHtml(path)
  useHead(m
    ? {
        title: m.title,
        meta: [
          { name: 'description', content: m.desc }, { name: 'robots', content: 'index,follow,max-image-preview:large' },
          { property: 'og:type', content: 'website' }, { property: 'og:site_name', content: 'Umlautik' }, { property: 'og:locale', content: 'ru_RU' },
          { property: 'og:title', content: m.title }, { property: 'og:description', content: m.desc }, { property: 'og:url', content: url },
          { property: 'og:image', content: SITE + '/og.png' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' },
          { name: 'twitter:card', content: 'summary_large_image' },
        ],
        link: [{ rel: 'canonical', href: url }],
        script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(ldOf(path)).replace(/</g, '\\u003c') }],
      }
    : { meta: [{ name: 'robots', content: 'noindex,follow' }] })
}
else html = document.querySelector('#ssr')?.innerHTML

onMounted(() => import('~/game/main.js').catch((e) => {
  console.error(e)
  const boot = document.querySelector('.boot')
  if (!boot) return
  boot.classList.add('off')
  boot.querySelector('p')!.textContent = 'Не загрузилось. Обнови страницу.'
  boot.querySelector('button')!.onclick = () => location.reload()
}))
</script>

<template>
  <div id="app" v-once class="wrap ym-disable-keys">
    <!-- ym-disable-keys: Вебвизор не записывает, что человек вводит в поля -->
    <!-- буква с логотипа: der синяя, die красная точка, das зелёная -->
    <div class="boot" role="status">
      <svg class="mark" viewBox="0 0 96 120" aria-hidden="true"><circle cx="18" cy="15" r="15"/><circle cx="78" cy="15" r="15"/><path d="M18 52v20a30 30 0 0 0 60 0V52"/></svg>
      <p>Загружаю слова</p>
      <button class="btn co">Обновить</button>
    </div>
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div id="ssr" v-html="html" />
  </div>
</template>
