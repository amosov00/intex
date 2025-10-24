<template>
  <section class="section-container section space-y-6">
    <header class="space-y-1">
      <h1 class="text-2xl sm:text-3xl font-semibold" style="color: var(--text-primary)">
        О проекте
      </h1>
      <p class="text-sm" style="color: var(--text-tertiary)">Демо каталога на Nuxt 4.</p>
    </header>

    <article class="prose prose-sm sm:prose-base max-w-none">
      <p>Каталоги, поиск, сортировка, теги, пагинация. Роутинг с SSR, Pinia для стейта.</p>
      <ul>
        <li>Реестр типов каталогов</li>
        <li>Возврат в список с сохранением контекста</li>
        <li>Серверная пагинация + опциональная клиентская агрегация</li>
      </ul>
    </article>

    <NuxtLink to="/" class="link">На главную</NuxtLink>
  </section>
</template>

<script setup lang="ts">
import { useHead, definePageMeta } from '#imports'
useHead({ title: 'О проекте' })
definePageMeta({ layout: 'default' }) // опционально, если есть кастомные layout'ы
</script>

<style scoped lang="postcss">
.prose :where(a):not(:where([class~='not-prose'] *)) {
  color: var(--accent);
  text-decoration: underline;
}
.link {
  @apply underline;
  color: var(--accent);
}
</style>
