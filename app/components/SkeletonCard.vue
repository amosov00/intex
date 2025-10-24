<template>
  <article class="media-card">
    <div class="skeleton skeleton-rounded" style="height: 176px"></div>
    <div class="p-4 sm:p-5 space-y-3">
      <div class="skeleton skeleton-text w-2/3"></div>
      <div class="skeleton skeleton-text w-1/2 opacity-80"></div>
      <div class="pt-2 flex items-center justify-between gap-3">
        <div class="skeleton skeleton-text w-20"></div>
        <div class="skeleton skeleton-chip w-16"></div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
// без логики
</script>

<style scoped lang="postcss">
.media-card {
  @apply rounded-lg overflow-hidden;
  background-color: var(--bg-card);
  border: 1px solid var(--bg-card-border);
  box-shadow: var(--shadow-card);
}
@media (min-width: 640px) {
  .media-card :is([style*='height:176px']) {
    height: 192px;
  }
}
</style>
