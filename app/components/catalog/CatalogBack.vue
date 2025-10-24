<template>
  <nav class="backbar" aria-label="Навигация назад">
    <button v-if="canSmartGoBack()" class="backbar__btn" type="button" @click="goBackSmart()">
      ‹ Назад к списку
    </button>

    <NuxtLink v-else class="backbar__btn" :to="backTarget()"> ‹ Назад к списку </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
import { useReturnTo } from '@/composables/useReturnTo'

const props = withDefaults(
  defineProps<{
    type?: string // 'cars' | 'books' | ...
  }>(),
  {},
)

const { goBackSmart, backTarget, canSmartGoBack } = useReturnTo(props.type)
</script>

<style scoped lang="postcss">
.backbar {
  @apply mb-4 flex items-center;
}
.backbar__btn {
  @apply inline-flex items-center gap-2 px-3 py-1 rounded border text-sm;
  border-color: var(--bg-card-border);
  background: var(--bg-card);
  color: var(--text-primary);
  text-decoration: none;
}
.backbar__btn:focus-visible {
  box-shadow: 0 0 0 2px var(--accent);
}
</style>
