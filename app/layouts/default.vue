<template>
  <div class="layout">
    <SiteHeader />
    <Breadcrumbs include-home />

    <main id="main-content" class="layout__main section-container section" tabindex="-1">
      <slot />
    </main>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import Breadcrumbs from '@/components/Breadcrumbs.vue'
</script>

<style scoped lang="postcss">
.layout {
  @apply min-h-screen flex flex-col;
  background-color: var(--bg-base);
  color: var(--text-primary);
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.layout__main {
  @apply flex-1;
}
</style>
