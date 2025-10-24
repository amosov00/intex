<template>
  <section class="section-container section space-y-6">
    <header class="space-y-1">
      <h1 class="text-2xl sm:text-3xl font-semibold" style="color: var(--text-primary)">
        Что посмотреть?
      </h1>
      <p class="text-sm" style="color: var(--text-tertiary)">Выберите нужный каталог</p>
    </header>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <NuxtLink
        v-for="c in catalogs"
        :key="c.type"
        :to="link(c)"
        class="switcher__card"
        aria-label="Открыть каталог"
      >
        <div class="flex items-center gap-3">
          <Icon
            v-if="c.icon"
            :name="c.icon"
            size="22"
            aria-hidden="true"
            style="color: var(--brand)"
          />
          <div class="space-y-0.5">
            <div class="text-base font-medium" style="color: var(--text-primary)">
              {{ c.title }}
            </div>
            <div v-if="c.description" class="text-xs" style="color: var(--text-tertiary)">
              {{ c.description }}
            </div>
          </div>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { catalogList, catalogLink, type CatalogDef } from '@/registry/catalogs'

const catalogs = computed(() => catalogList)
const link = (c: CatalogDef) => catalogLink(c)
</script>

<style scoped lang="postcss">
.switcher__card {
  @apply rounded-xl p-4 border transition;
  border-color: var(--bg-card-border);
  background: var(--bg-card);
}
.switcher__card:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.04);
}
.switcher__card:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--accent);
}
</style>
