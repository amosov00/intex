<template>
  <button
    type="button"
    role="switch"
    :aria-checked="theme.isDark"
    :aria-label="theme.isDark ? 'Включить светлую тему' : 'Включить тёмную тему'"
    title="Переключить тему"
    class="theme-toggle"
    @click="theme.toggle()"
  >
    <Icon
      :name="theme.isDark ? 'lucide:moon' : 'lucide:sun'"
      size="22"
      class="theme-toggle__icon"
      aria-hidden="true"
    />
    <span class="sr-only">
      {{ theme.isDark ? 'Тёмная тема включена' : 'Светлая тема включена' }}
    </span>
  </button>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useThemeStore } from '~/stores/theme'
const theme = useThemeStore()

onMounted(() => {
  if (!theme.initialized) theme.init()
})
</script>

<style scoped lang="postcss">
.theme-toggle {
  @apply inline-flex items-center justify-center rounded-md w-11 h-11 focus:outline-none;
  border: 1px solid var(--bg-card-border);
  background-color: var(--bg-card);
  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease;

  &:focus-visible {
    box-shadow: 0 0 0 2px var(--accent);
  }
  &:hover {
    background-color: color-mix(in oklab, var(--bg-card), #0000 10%);
  }
}

.theme-toggle__icon {
  @apply opacity-90;
  color: var(--text-primary);
}
</style>
