<template>
  <div class="catalog__chips" role="group" :aria-label="ariaLabel">
    <button
      v-for="tag in tags"
      :key="tag"
      type="button"
      class="chip"
      :class="{ 'chip--active': isActive(tag) }"
      role="switch"
      :aria-checked="isActive(tag)"
      @click="toggle(tag)"
      @keydown.enter.prevent="toggle(tag)"
      @keydown.space.prevent="toggle(tag)"
    >
      {{ tag }}
    </button>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    tags: string[]
    modelValue: string[] // выбранные тэги (и для single, и для multiple)
    ariaLabel?: string
    selection?: 'multiple' | 'single' // режим выбора
    clearableSingle?: boolean // можно ли снять единственный выбранный в single
  }>(),
  {
    ariaLabel: 'Фильтры по тэгам',
    selection: 'multiple',
    clearableSingle: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [string[]]
  toggle: [string]
}>()

const isActive = (tag: string) => props.modelValue.includes(tag)

function toggle(tag: string) {
  // MULTIPLE: обычный toggle
  if (props.selection === 'multiple') {
    const next = isActive(tag)
      ? props.modelValue.filter((t) => t !== tag)
      : [...props.modelValue, tag]
    emit('update:modelValue', next)
    emit('toggle', tag)
    return
  }

  // SINGLE: держим не больше одного
  if (props.selection === 'single') {
    const currentlyActive = props.modelValue[0]
    if (currentlyActive === tag) {
      // клик по активному
      const next = props.clearableSingle ? [] : [tag]
      emit('update:modelValue', next)
      emit('toggle', tag)
      return
    }
    // новый выбор заменяет старый
    emit('update:modelValue', [tag])
    emit('toggle', tag)
  }
}
</script>

<style scoped lang="postcss">
.catalog__chips {
  @apply flex flex-wrap gap-2;
}

.chip {
  @apply inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm border select-none;
  border-color: var(--bg-card-border);
  background: var(--bg-card);
  color: var(--text-primary);
  transition:
    background 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &:not(.chip--active):hover {
    background: var(--control-hover);
    color: var(--text-primary);
    border-color: color-mix(in oklab, var(--bg-card-border) 50%, var(--text-secondary));
  }
  &:not(.chip--active):focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px color-mix(in oklab, var(--accent) 35%, white);
  }
}
.chip--active {
  background: var(--accent);
  color: white;
  border-color: var(--accent);

  &:hover {
    background: color-mix(in oklab, var(--accent) 92%, black);
    border-color: color-mix(in oklab, var(--accent) 92%, black);
  }
  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px color-mix(in oklab, var(--accent) 50%, white);
  }
}
</style>
