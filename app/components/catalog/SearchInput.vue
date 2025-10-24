<template>
  <div class="catalog__search" role="search">
    <label :for="id" class="sr-only">Поиск</label>
    <div class="catalog__search-field">
      <input
        :id="id"
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        type="search"
        inputmode="search"
        autocomplete="off"
        :placeholder="placeholder"
        class="catalog__search-input"
        :aria-describedby="ariaDescribedby"
      />
      <span class="catalog__search-icon"><Icon name="lucide:search" size="18" /></span>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    ariaDescribedby?: string
    id?: string
  }>(),
  {
    placeholder: 'Найти…',
    ariaDescribedby: undefined,
    id: 'q',
  },
)
defineEmits<{ 'update:modelValue': [string] }>()
</script>

<style scoped lang="postcss">
.catalog__search {
  @apply flex-1;
}
.catalog__search-field {
  @apply relative;
}
.catalog__search-input {
  @apply w-full rounded-md px-3 py-2 pr-9 focus:outline-none;
  border: 1px solid var(--bg-card-border);
  background-color: var(--bg-card);
}
.catalog__search-input:focus-visible {
  box-shadow: 0 0 0 2px var(--accent);
}
.catalog__search-icon {
  @apply pointer-events-none absolute inset-y-0 right-2 flex items-center;
  color: var(--text-tertiary);
}
</style>
