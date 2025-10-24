<template>
  <nav class="pagination" aria-label="Пагинация">
    <button class="pagination__btn" :disabled="page <= 1" @click="$emit('update:page', page - 1)">
      ‹
    </button>
    <span class="pagination__info">{{ page }} / {{ totalPages }}</span>
    <button
      class="pagination__btn"
      :disabled="page >= totalPages"
      @click="$emit('update:page', page + 1)"
    >
      ›
    </button>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ page: number; total: number; pageSize: number }>()
defineEmits<{ 'update:page': [number] }>() // v-model:page

const totalPages = computed(() =>
  Math.max(1, Math.ceil((Number(props.total) || 0) / (Number(props.pageSize) || 1))),
)
const page = computed(() => Number(props.page) || 1)
</script>

<style scoped lang="postcss">
.pagination {
  @apply flex items-center gap-2;
}
.pagination__btn {
  @apply px-3 py-1 rounded border;
  border-color: var(--bg-card-border);
  background: var(--bg-card);
  color: var(--text-primary);
}
.pagination__btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.pagination__info {
  @apply text-sm;
  color: var(--text-secondary);
}
</style>
