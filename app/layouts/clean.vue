<template>
  <div class="clean-layout">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 px-3 py-2 rounded-md"
      style="background: var(--accent); color: var(--text-inverted)"
    >
      Перейти к содержимому
    </a>

    <main id="main-content" class="clean-layout__main section-container" tabindex="-1">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped lang="postcss">
.clean-layout {
  @apply min-h-screen flex flex-col;
  background-color: var(--bg-base);
  color: var(--text-primary);
}

.clean-layout__main {
  @apply flex-1;
  padding: clamp(1rem, 2vw, 2rem) 0;
}
</style>
