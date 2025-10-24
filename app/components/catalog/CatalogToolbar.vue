<template>
  <form class="catalog__toolbar" @submit.prevent>
    <SearchInput v-model="qProxy" :aria-describedBy="ariaDescribedby" />
    <SortSelect v-model="sortProxy" :options="sortOptions" />
    <slot name="right" />
  </form>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SearchInput from './SearchInput.vue'
import SortSelect, { type SortOption } from './SortSelect.vue'

const props = defineProps<{
  q: string
  sort: string
  sortOptions: SortOption[]
  ariaDescribedby?: string
}>()
const emit = defineEmits<{
  'update:q': [string]
  'update:sort': [string]
}>()

const qProxy = computed({
  get: () => props.q,
  set: (v) => emit('update:q', v),
})
const sortProxy = computed({
  get: () => props.sort,
  set: (v) => emit('update:sort', v),
})
</script>

<style scoped lang="postcss">
.catalog__toolbar {
  @apply flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between;
}
</style>
