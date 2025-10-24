<template>
  <article
    class="media-card relative overflow-hidden rounded-lg border"
    :aria-labelledby="ids.title"
    :aria-describedby="ids.meta"
  >
    <!-- ССЫЛКА: покрывает всю карточку, но НЕ содержит кнопок -->
    <NuxtLink
      v-if="to"
      :to="to"
      class="absolute inset-0 z-10 block focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      :aria-label="ariaLabel"
      prefetch
    />
    <!-- Если перехода нет — ставим role=group, чтобы озвучка была похожа -->
    <div v-else class="absolute inset-0 z-10 block" role="group" :aria-label="ariaLabelNoLink" />

    <!-- Контент (под ссылкой) -->
    <figure class="media-card__image">
      <img :src="image" :alt="imageAlt" loading="lazy" decoding="async" />
    </figure>

    <div class="media-card__body">
      <h3 :id="ids.title" class="media-card__title">{{ title }}</h3>
      <p v-if="subtitle" class="media-card__subtitle">{{ subtitle }}</p>

      <div class="media-card__meta" :id="ids.meta">
        <data class="media-card__price" :value="price">{{ priceFormatted }}</data>
        <span v-if="tag" class="media-card__tag">{{ tag }}</span>
      </div>
    </div>

    <!-- ДЕЙСТВИЯ: поверх ссылки, но не мешают ей -->
    <div class="media-card__actions pointer-events-none absolute inset-0 z-20">
      <button
        class="pointer-events-auto absolute right-3 top-3 rounded-md p-2 focus:outline-none focus-visible:ring-2"
        type="button"
        :aria-pressed="isFav"
        :aria-label="isFav ? 'Убрать из избранного' : 'В избранное'"
        @click.stop="toggleFav()"
      >
        <span aria-hidden="true">{{ isFav ? '♥' : '♡' }}</span>
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  to?: string | { name: string; params?: any; query?: any }
  image: string
  imageAlt?: string
  title: string
  subtitle?: string
  price: number
  tag?: string
  isFav?: boolean
}>()

const emit = defineEmits<{ 'toggle-fav': [] }>()

// Стабильные id для связки aria-labelledby / aria-describedby
const ids = {
  title: `mc-title-${crypto.randomUUID()}`,
  meta: `mc-meta-${crypto.randomUUID()}`,
}

const priceFormatted = computed(() =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(props.price),
)

const ariaLabel = computed(
  () =>
    `Открыть: ${props.title}${props.tag ? `, ${props.tag}` : ''}${props.subtitle ? ` — ${props.subtitle}` : ''}`,
)

const ariaLabelNoLink = computed(
  () =>
    `${props.title}${props.tag ? `, ${props.tag}` : ''}${props.subtitle ? ` — ${props.subtitle}` : ''}`,
)

const isFav = computed(() => !!props.isFav)

function toggleFav() {
  emit('toggle-fav')
}
</script>

<style scoped>
.media-card {
  background-color: var(--bg-card);
  border-color: var(--bg-card-border);
  box-shadow: var(--shadow-card);
  transition: box-shadow 0.3s var(--ease, cubic-bezier(0.4, 0, 0.2, 1));

  &:hover {
    box-shadow: var(--shadow-card-hover);
  }
}

/* Ссылка не ломает курсор и не подчёркивает текст */
:deep(a.absolute.inset-0) {
  cursor: pointer;
}

.media-card__image {
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--bg-card-border);
}
.media-card__image img {
  display: block;
  width: 100%;
  height: 176px;
  object-fit: cover;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
@media (min-width: 640px) {
  .media-card__image img {
    height: 192px;
  }
}
.media-card:hover .media-card__image img {
  transform: scale(1.02);
}

.media-card__body {
  padding: 1rem;
}
@media (min-width: 640px) {
  .media-card__body {
    padding: 1.25rem;
  }
}
.media-card__title {
  font: 600 1.125rem/1.75rem var(--font-sans);
  color: var(--text-primary);
}
.media-card__subtitle {
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: var(--text-tertiary);
}
.media-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.5rem;
}
.media-card__price {
  font-weight: 600;
  color: var(--text-primary);
}
.media-card__tag {
  font-size: 0.75rem;
  line-height: 1rem;
  color: var(--text-tertiary);
}

/* Действия поверх, но кликабельны только сами кнопки */
.media-card__actions {
  pointer-events: none;
}
.media-card__actions > * {
  pointer-events: auto;
}
</style>
