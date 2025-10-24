<template>
  <div class="catalog__sort">
    <label :for="id" class="sr-only">Сортировка</label>
    <select
      :id="id"
      class="catalog__select"
      :value="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="opt in options" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
export type SortOption = { value: string; label: string }
withDefaults(
  defineProps<{
    modelValue: string
    options: SortOption[]
    id?: string
  }>(),
  { id: 'sort' },
)
defineEmits<{ 'update:modelValue': [string] }>()
</script>

<style scoped lang="postcss">
.catalog__sort {
  @apply flex items-center gap-2;
}
.catalog__select {
  @apply rounded-md px-3 py-2 focus:outline-none;
  border: 1px solid var(--bg-card-border);
  background-color: var(--bg-card);
}
.catalog__select:focus-visible {
  box-shadow: 0 0 0 2px var(--accent);
}
</style>
