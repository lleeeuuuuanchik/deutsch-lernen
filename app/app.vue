<script setup lang="ts">
// Игра сама рисует содержимое #app и живёт на localStorage, поэтому грузится только в браузере
onMounted(() => import('~/game/main.js').catch((e) => {
  console.error(e)
  const boot = document.querySelector('.boot')
  if (!boot) return
  boot.classList.add('off')
  boot.querySelector('p')!.textContent = 'Не загрузилось. Проверь интернет.'
  boot.querySelector('button')!.onclick = () => location.reload()
}))
</script>

<template>
  <div id="app" v-once class="wrap">
    <!-- колода с логотипа: der синяя, die красная, das зелёная -->
    <div class="boot" role="status">
      <div class="bdeck" aria-hidden="true"><i /><i /><i>W</i></div>
      <p>Загружаю слова</p>
      <button class="btn co">Обновить</button>
    </div>
  </div>
</template>
