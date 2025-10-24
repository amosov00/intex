<template>
  <!-- Если типов несколько — показываем выбор -->
  <CatalogSwitcher v-if="!isSingle" />
</template>

<script setup lang="ts">
import { useHead, navigateTo } from '#imports'
import CatalogSwitcher from '@/components/catalog/CatalogSwitcher.vue'
import { useCatalogRegistry } from '@/composables/useCatalogRegistry'

const { isSingle, first } = useCatalogRegistry()

// Прозрачный редирект на единственный каталог (SSR-friendly)
if (isSingle.value && first.value) {
  const target = `/catalog/${first.value.type}`
  throw await navigateTo(target, { replace: true })
}

useHead({ title: 'Каталоги' })
</script>
