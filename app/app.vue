<script setup lang="ts">
// Игра сама рисует содержимое #app и живёт на localStorage, поэтому грузится только в браузере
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
  <div id="app" v-once class="wrap">
    <!-- буква с логотипа: der синяя, die красная точка, das зелёная -->
    <div class="boot" role="status">
      <svg class="mark" viewBox="0 0 96 120" aria-hidden="true"><circle cx="18" cy="15" r="15"/><circle cx="78" cy="15" r="15"/><path d="M18 52v20a30 30 0 0 0 60 0V52"/></svg>
      <p>Загружаю слова</p>
      <button class="btn co">Обновить</button>
    </div>
  </div>
</template>
