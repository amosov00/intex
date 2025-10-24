<template>
  <nav v-if="items.length" class="breadcrumbs" aria-label="Хлебные крошки">
    <ol class="breadcrumbs__list">
      <li
        v-for="(bc, i) in items"
        :key="i"
        class="breadcrumbs__item"
        :aria-current="!bc.to ? 'page' : undefined"
      >
        <NuxtLink v-if="bc.to" :to="bc.to" class="breadcrumbs__link">
          {{ bc.label }}
        </NuxtLink>
        <span v-else class="breadcrumbs__link breadcrumbs__link--current">
          {{ bc.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { useBreadcrumbs } from '@/composables/useBreadcrumbs'
const { items } = useBreadcrumbs()
</script>

<style scoped lang="postcss">
.breadcrumbs {
  @apply border-b;
  border-color: var(--bg-card-border);
  background: var(--bg-base);
  position: relative;
  z-index: 1;
}
.breadcrumbs__list {
  @apply section-container flex flex-wrap gap-2 py-2 text-sm;
  color: var(--text-secondary);
}
.breadcrumbs__item {
  display: inline-flex;
  align-items: center;
  position: relative;
}
.breadcrumbs__item + .breadcrumbs__item::before {
  content: '›';
  margin: 0 0.5rem;
  opacity: 0.6;
  pointer-events: none; /* разделитель не перехватывает клики */
}
.breadcrumbs__link {
  @apply underline cursor-pointer;
  color: var(--text-secondary);
}
.breadcrumbs__link:hover {
  color: var(--text-primary);
}
.breadcrumbs__link--current {
  @apply no-underline cursor-default;
}
</style>
